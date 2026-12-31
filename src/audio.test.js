import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createContext, SourceTextModule, SyntheticModule } from "node:vm";

// Load the real audio module with browser/audio doubles and MP3 URL imports.
async function setup({ deferredDecode = false } = {}) {
  const document = Object.assign(new EventTarget(), {
    hidden: false,
    focused: true,
    hasFocus() { return this.focused; },
  });
  const window = new EventTarget();
  const contexts = [];
  const fetches = [];
  const decodes = [];
  let wallTime = 0;
  const advanceWall = ms => { wallTime += ms; };
  class AudioContext {
    state = "suspended";
    currentTime = 0;
    destination = {};
    sources = [];
    constructor() { contexts.push(this); }
    resume() { this.state = "running"; return Promise.resolve(); }
    suspend() { this.state = "suspended"; return Promise.resolve(); }
    decodeAudioData() {
      return deferredDecode ? new Promise(resolve => decodes.push(resolve)) : Promise.resolve({ duration: 2 });
    }
    createGain() {
      return {
        gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} },
        connect() {}, disconnect() {},
      };
    }
    createBufferSource() {
      const source = { connect() {}, start(...args) { source.started = true; source.startArgs = args; }, stop() { source.stopped = true; }, end() { source.onended?.(); } };
      this.sources.push(source);
      return source;
    }
    advance(seconds) { if (this.state === "running") this.currentTime += seconds; }
  }
  const context = createContext({ document, window, AudioContext, setTimeout,
    performance: { now: () => wallTime },
    fetch: async src => { fetches.push(src);return { arrayBuffer: async () => new ArrayBuffer(8) }; },
  });
  const module = new SourceTextModule(await readFile(new URL("./audio.js", import.meta.url), "utf8"), { context });
  await module.link(src => new SyntheticModule(["default"], function () {
    this.setExport("default", src);
  }, { context }));
  await module.evaluate();
  return { audio: module.namespace, document, window, contexts, decodes, advanceWall, fetches };
}

test("switching windows pauses the audio clock and resumes the same background source", async () => {
  const { audio, window, contexts } = await setup();
  await audio.startBg();
  const ctx = contexts[0];
  ctx.advance(12);
  window.dispatchEvent(new Event("blur"));
  assert.equal(ctx.state, "suspended");
  ctx.advance(30);
  assert.equal(ctx.currentTime, 12);
  window.dispatchEvent(new Event("focus"));
  assert.equal(ctx.state, "running");
  assert.equal(ctx.sources.length, 1);
  ctx.advance(1);
  assert.equal(ctx.currentTime, 13);
});

test("both visibility and window focus must be restored before audio resumes", async () => {
  const { audio, document, window, contexts } = await setup();
  await audio.startBg();
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(contexts[0].state, "suspended");
  window.dispatchEvent(new Event("focus"));
  assert.equal(contexts[0].state, "suspended");
  window.dispatchEvent(new Event("blur"));
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(contexts[0].state, "suspended");
  window.dispatchEvent(new Event("focus"));
  assert.equal(contexts[0].state, "running");
});

test("background decoding that finishes after blur cannot make the page audible", async () => {
  const { audio, window, contexts, decodes } = await setup({ deferredDecode: true });
  const loading = audio.startBg();
  await new Promise(setImmediate);
  window.dispatchEvent(new Event("blur"));
  decodes.shift()({});
  await loading;
  assert.equal(contexts[0].state, "suspended");
  window.dispatchEvent(new Event("focus"));
  assert.equal(contexts[0].state, "running");
  assert.equal(contexts[0].sources.length, 1);
});

test("effects requested or decoded while unfocused do not play or wake audio", async () => {
  const { audio, window, contexts, decodes } = await setup({ deferredDecode: true });
  const effect = audio.playOnce(audio.hoverSrc);
  await new Promise(setImmediate);
  window.dispatchEvent(new Event("blur"));
  decodes.shift()({});
  await effect;
  await audio.playOnce(audio.hoverSrc);
  assert.equal(contexts[0].state, "suspended");
  assert.equal(contexts[0].sources.length, 0);
});

test("stopping a pending background start cancels it and allows a fresh start", async () => {
  const { audio, contexts, decodes } = await setup({ deferredDecode: true });
  const oldStart = audio.startBg();
  await new Promise(setImmediate);
  audio.stopAllAudio();
  const newStart = audio.startBg();
  await new Promise(setImmediate);
  decodes[0]({});
  await oldStart;
  assert.equal(contexts[0].sources.length, 0);
  decodes[1]({});
  await newStart;
  assert.equal(contexts[0].sources.length, 1);
  await audio.startBg();
  assert.equal(contexts[0].sources.length, 1);
});

test("a click whoosh finishes while hidden without advancing or waking the background clock", async () => {
  const { audio, document, window, contexts } = await setup();
  await audio.startBg();
  const bg = contexts[0];
  bg.advance(12);
  await audio.playProjectLinkWoosh(0.75);
  const click = contexts[1];
  assert.equal(click.sources.length, 1);
  assert.deepEqual(click.sources[0].startArgs, [0, 0.4]);
  assert.equal(click.sources[0].loop, false);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("blur"));
  assert.equal(bg.state, "suspended");
  assert.equal(click.state, "running");
  bg.advance(5);
  click.advance(5);
  assert.equal(bg.currentTime, 12);
  assert.equal(click.currentTime, 5);
  await audio.playProjectLinkWoosh(0.75); // a new hidden-page request is not accepted
  assert.equal(click.sources.length, 1);
  click.sources[0].end();
  assert.equal(click.state, "suspended");
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("focus"));
  assert.equal(bg.state, "running");
  assert.equal(bg.sources.length, 1);
  assert.equal(click.state, "suspended");
  assert.equal(click.sources.length, 1);
});

test("an accepted click may finish decoding after blur; unrelated audio never starts", async () => {
  const { audio, window, contexts, decodes } = await setup({ deferredDecode: true });
  const clickRequest = audio.playProjectLinkWoosh();
  await new Promise(setImmediate);
  window.dispatchEvent(new Event("blur"));
  decodes.shift()({});
  await clickRequest;
  assert.equal(contexts.length, 1);
  assert.equal(contexts[0].sources.length, 1);
  await audio.playOnce(audio.hoverSrc);
  assert.equal(contexts.length, 1);
  contexts[0].sources[0].end();
  assert.equal(contexts[0].state, "suspended");
});

test("overlapping click sounds keep the separate clock alive only until both end", async () => {
  const { audio, window, contexts } = await setup();
  await audio.playProjectLinkWoosh();
  await audio.playProjectLinkWoosh();
  const click = contexts[0];
  window.dispatchEvent(new Event("blur"));
  click.sources[0].end();
  assert.equal(click.state, "running");
  click.sources[1].end();
  assert.equal(click.state, "suspended");
  assert.equal(click.sources.length, 2);
});

test("a browser-throttled or expired click cannot resume when the tab becomes visible again", async () => {
  const { audio, document, window, contexts, advanceWall } = await setup();
  await audio.startBg();
  await audio.playProjectLinkWoosh();
  const [bg, click] = contexts;
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("blur"));
  // Simulate an external browser suspension rather than an app pause.
  click.advance(0.1);
  await click.suspend();
  advanceWall(5000);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("focus"));
  assert.equal(click.sources[0].stopped, true);
  assert.equal(click.state, "suspended");
  assert.equal(click.sources.length, 1);
  assert.equal(bg.state, "running");
  assert.equal(bg.sources.length, 1);
});

test("a stalled click decode expires rather than playing old navigation audio on return", async () => {
  const { audio, window, contexts, decodes, advanceWall } = await setup({ deferredDecode: true });
  const request = audio.playProjectLinkWoosh();
  await new Promise(setImmediate);
  window.dispatchEvent(new Event("blur"));
  advanceWall(2100);
  decodes.shift()({ duration: 2 });
  await request;
  window.dispatchEvent(new Event("focus"));
  assert.equal(contexts[0].sources.length, 0);
  assert.equal(contexts[0].state, "suspended");
});

test("a visibility change cannot wake background music if the real document is unfocused", async () => {
  const { audio, document, window, contexts } = await setup();
  await audio.startBg();
  document.hidden = true;
  document.focused = false;
  document.dispatchEvent(new Event("visibilitychange"));
  // Simulate a browser which restores visibility before delivering focus.
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(contexts[0].state, "suspended");
  document.focused = true;
  window.dispatchEvent(new Event("focus"));
  assert.equal(contexts[0].state, "running");
});


test("chosen pane cues use parent clock and reciprocal replacement without background or nav replay", async()=>{
 const {audio,window,contexts}=await setup();
 await audio.startBg(); await audio.playPaneCue('open');
 const ctx=contexts[0], open=ctx.sources.at(-1);
 assert.equal(contexts.length,1);assert.equal(ctx.sources.length,2);
 await audio.playPaneCue('close'); const close=ctx.sources.at(-1);
 assert.equal(open.stopped,true); assert.equal(ctx.sources.length,3);
 window.dispatchEvent(new Event('blur')); assert.equal(close.stopped,true);assert.equal(ctx.state,'suspended');
 window.dispatchEvent(new Event('focus'));assert.equal(ctx.state,'running');assert.equal(ctx.sources.length,3);
});

test("pane cue pending decode is invalidated by opposite direction, blur, and latency",async()=>{
 const {audio,window,contexts,decodes,advanceWall}=await setup({deferredDecode:true});
 const a=audio.playPaneCue('open');await new Promise(setImmediate);
 const b=audio.playPaneCue('close');await new Promise(setImmediate);
 decodes.shift()({duration:.45});await a;assert.equal(contexts[0].sources.length,0);
 window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'));
 decodes.shift()({duration:.34});await b;assert.equal(contexts[0].sources.length,0);
 // both original samples are cached now. No extra source should have played.
 await audio.playPaneCue('open');assert.equal(contexts[0].sources.length,1);
});

test("pane cue with slow decode is not played late",async()=>{
 const {audio,contexts,decodes,advanceWall}=await setup({deferredDecode:true});
 const a=audio.playPaneCue('open');await new Promise(setImmediate);advanceWall(300);
 decodes.shift()({duration:.45});await a;assert.equal(contexts[0].sources.length,0);
});


test("skipping the intro invalidates a deferred roll or success cue",async()=>{
  const {audio,contexts,decodes}=await setup({deferredDecode:true});
  let active=true;const pending=audio.playIntroCue(audio.successSrc,.6,0,()=>active);await new Promise(setImmediate);
  active=false;decodes.shift()({duration:.4});await pending;assert.equal(contexts[0].sources.length,0);
});


test('return-session audio priming omits intro and large background assets; simultaneous priming deduplicates requests',async()=>{
 const {audio,fetches,contexts}=await setup();assert.deepEqual(fetches,[]);
 await Promise.all([audio.primeAudio('portfolio'),audio.primeAudio('portfolio')]);
 assert.equal(fetches.length,4);assert.equal(new Set(fetches).size,4);assert.ok(fetches.every(s=>!s.includes('bg.mp3')&&!s.includes('success.mp3')&&!s.includes('dice-hitting-wall')&&!s.includes('woosh2.mp3')));assert.equal(contexts.length,0);
 await audio.primeAudio('intro');assert.equal(fetches.filter(p=>p.includes('success.mp3')).length,1);assert.ok(!fetches.some(p=>p.includes('bg.mp3')));
 await audio.primeAudio('background');assert.ok(fetches.some(p=>p.includes('bg.mp3')));assert.equal(contexts.length,0);
});


test('intro wall, roll and success cues immediately stop on blur/hidden, background pauses and nav remains independent',async()=>{
 const {audio,window,document,contexts}=await setup();await audio.startBg();await audio.playWall();await audio.playWoosh2(.25);await audio.playIntroCue(audio.successSrc,.6);await audio.playProjectLinkWoosh(.75);
 const main=contexts[0],nav=contexts[1];assert.equal(main.sources.length,4);assert.equal(nav.sources.length,1);
 window.dispatchEvent(new Event('blur'));assert.equal(main.state,'suspended');assert.ok(main.sources.slice(1).every(s=>s.stopped));assert.equal(main.sources[0].stopped,undefined);assert.equal(nav.sources[0].stopped,undefined);
 window.dispatchEvent(new Event('focus'));assert.equal(main.state,'running');assert.equal(main.sources.length,4);
 await audio.playWall();const fresh=main.sources.at(-1);document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert.equal(fresh.stopped,true);document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));assert.equal(main.sources.length,5);
});

test('blur-return before intro decode resolves invalidates both pending cues and entire interrupted roll epoch',async()=>{
 const {audio,window,document,contexts,decodes}=await setup({deferredDecode:true});const roll=audio.getIntroCueEpoch(), current=()=>roll===audio.getIntroCueEpoch();
 const a=audio.playWall(current);await new Promise(setImmediate);window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'));decodes.shift()({duration:.5});await a;assert.equal(contexts[0].sources.length,0);
 await audio.playWall(current);await audio.playWoosh2(.25,current);await audio.playIntroCue(audio.successSrc,.6,0,current);assert.equal(decodes.length,0);assert.equal(contexts[0].sources.length,0);
 const fresh=audio.playWall();await fresh;assert.equal(contexts[0].sources.length,1);
 const b=audio.playIntroCue(audio.successSrc,.6);await new Promise(setImmediate);document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));decodes.shift()({duration:.6});await b;assert.equal(contexts[0].sources.length,1);
});

test('stalled intro cue and a hover decode crossing blur-return do not replay late',async()=>{
 const {audio,window,contexts,decodes,advanceWall}=await setup({deferredDecode:true});const a=audio.playWall();await new Promise(setImmediate);advanceWall(400);decodes.shift()({duration:.5});await a;assert.equal(contexts[0].sources.length,0);
 const b=audio.playOnce(audio.hoverSrc);await new Promise(setImmediate);window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'));decodes.shift()({duration:.4});await b;assert.equal(contexts[0].sources.length,0);
});


test('internal nav woosh and ordinary hover stop immediately on focus loss; project hyperlinks alone finish',async()=>{
 const {audio,window,document,contexts}=await setup();await audio.startBg();await audio.playWoosh(.75);await audio.playOnce(audio.hoverSrc,.35);await audio.playProjectLinkWoosh(.75);
 const main=contexts[0],link=contexts[1];assert.equal(main.sources.length,3);assert.equal(link.sources.length,1);
 window.dispatchEvent(new Event('blur'));assert.ok(main.sources.slice(1).every(s=>s.stopped));assert.equal(main.state,'suspended');assert.equal(link.sources[0].stopped,undefined);assert.equal(link.state,'running');
 window.dispatchEvent(new Event('focus'));assert.equal(main.sources.length,3);assert.equal(main.state,'running');
 await audio.playWoosh(.75);const internal=main.sources.at(-1);document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert.equal(internal.stopped,true);
 await audio.playWoosh(.75);await audio.playProjectLinkWoosh(.75);assert.equal(main.sources.length,4);assert.equal(link.sources.length,1);
});

test('pending internal navigation decode cannot start on return; stale outbound click decode is also discarded',async()=>{
 const {audio,window,contexts,decodes,advanceWall}=await setup({deferredDecode:true});const a=audio.playWoosh();await new Promise(setImmediate);window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'));decodes.shift()({duration:2});await a;assert.equal(contexts[0].sources.length,0);
 // Cache is now populated; use another fresh context to test delayed external click.
 const b=await setup({deferredDecode:true});const request=b.audio.playProjectLinkWoosh();await new Promise(setImmediate);b.window.dispatchEvent(new Event('blur'));b.advanceWall(350);b.decodes.shift()({duration:2});await request;b.window.dispatchEvent(new Event('focus'));assert.equal(b.contexts[0].sources.length,0);
});
