import bgSrc from "../assets/bg.mp3";
import hoverSrc from "../assets/button-hover.mp3";
import wallSrc from "../assets/dice-hitting-wall.mp3";
import successSrc from "../assets/success.mp3";
import wooshSrc from "../assets/woosh.mp3";
import woosh2Src from "../assets/woosh2.mp3";
import paneOpenSrc from "../assets/project-pane-open.wav";
import paneCloseSrc from "../assets/project-pane-close.wav";

export { hoverSrc, successSrc };

let ctx = null;
let pageFocused = document.hasFocus();

function isAudioActive() {
  return pageFocused && !document.hidden && document.hasFocus();
}

function syncAudioFocus() {
  if (!ctx) return;
  // Suspend the audio clock too, so the track continues from the same position.
  if (isAudioActive()) ctx.resume();
  else ctx.suspend();
}

function getCtx() {
  if (!ctx) ctx = new AudioContext();
  syncAudioFocus();
  return ctx;
}

// Decoded AudioBuffer cache
const buffers = {};

// Raw ArrayBuffer cache (fetched at page load, decoded on first play)
const rawCache = {};
const rawPending = new Map();
function fetchRaw(src) {
  if(rawCache[src]) return Promise.resolve(rawCache[src]);
  if(rawPending.has(src)) return rawPending.get(src);
  const pending=fetch(src).then(r=>r.arrayBuffer()).then(ab=>{rawCache[src]=ab;return ab;}).finally(()=>rawPending.delete(src));
  rawPending.set(src,pending);return pending;
}

async function loadBuffer(src, decodeContext = null) {
  if (buffers[src]) return buffers[src];
  const ab = await fetchRaw(src);
  buffers[src] = await (decodeContext ?? getCtx()).decodeAudioData(ab.slice(0));
  return buffers[src];
}

function playBuffer(buffer, volume = 1, startOffset = 0, loop = false, ac = getCtx()) {
  const gain = ac.createGain();
  // Ramp from 0 to avoid click artifact on abrupt start
  gain.gain.setValueAtTime(0, ac.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + 0.008);
  gain.connect(ac.destination);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = loop;
  source.connect(gain);
  source.start(0, startOffset);
  return { source, gain };
}

export async function playOnce(src, volume = 1, startTime = 0, current = () => true) {
  if (!isAudioActive() || !current()) return;
  getCtx();
  const buf = await loadBuffer(src);
  if (!isAudioActive() || !current()) return;
  playBuffer(buf, volume, startTime);
}

// A click whoosh is a deliberate, finite sound (often opening a new tab).
// A separate clock lets it finish naturally without ever waking the background
// music or allowing ordinary hover/intro effects to play while unfocused.
let clickCtx = null;
let clickPending = 0;
const clickSounds = new Map();

function idleClickClock() {
  if (clickCtx && clickPending === 0 && clickSounds.size === 0) clickCtx.suspend().catch(() => {});
}

function discardStaleClicks() {
  if (!isAudioActive() || !clickCtx) return;
  // Some browsers suspend audio themselves in a background tab. Do not let
  // that old click resume on return: discard if its natural playback time
  // has expired, or its clock has fallen materially behind wall time.
  const now = performance.now();
  for (const [source, sound] of clickSounds) {
    const elapsed = now - sound.wallStart;
    const audioElapsed = (clickCtx.currentTime - sound.audioStart) * 1000;
    if (elapsed > sound.duration + 100 || elapsed - audioElapsed > 250) {
      try { source.stop(); } catch {}
      sound.finish();
    }
  }
}

export async function playWoosh(volume = 1) {
  // Only requests initiated while visible and focused may finish after blur;
  // a pending decode from that click is allowed, but no new request is accepted.
  if (!isAudioActive()) return;
  const acceptedAt = performance.now();
  const ac = clickCtx ?? (clickCtx = new AudioContext());
  clickPending += 1;
  try {
    ac.resume().catch(() => {});
    const buf = await loadBuffer(wooshSrc, ac);
    // An ordinary decode should be quick; a deferred/stalled background
    // request is not permission to play a click much later on return.
    if (performance.now() - acceptedAt > 1500) return;
    const { source, gain } = playBuffer(buf, volume, 0.4, false, ac);
    const finish = () => {
      if (!clickSounds.delete(source)) return;
      gain.disconnect();
      idleClickClock();
    };
    clickSounds.set(source, {
      wallStart: performance.now(),
      audioStart: ac.currentTime,
      duration: Math.max(0, buf.duration - 0.4) * 1000,
      finish,
    });
    source.onended = finish;
  } catch {
    // An unavailable sound must not block the navigation that requested it.
  } finally {
    clickPending -= 1;
    idleClickClock();
  }
}
// Pane transitions share the focus-gated clock, unlike external navigation.
// Discard stale decodes and gently replace reciprocal cues, never replay on tab return.
let paneRequest = 0;
const paneSounds = new Map();
function cancelPaneSounds(fade = false) {
  paneRequest++;
  for (const [source, sound] of paneSounds) {
    if (fade && !sound.fading && ctx) {
      sound.fading = true;
      const now = ctx.currentTime;
      const parameter = sound.gain.gain;
      if (typeof parameter.cancelAndHoldAtTime === "function") parameter.cancelAndHoldAtTime(now);
      else { parameter.cancelScheduledValues(now); parameter.setValueAtTime(parameter.value, now); }
      parameter.linearRampToValueAtTime(0, now + 0.035);
      try { source.stop(now + 0.04); } catch {}
    } else if (!fade) {
      try { source.stop(); } catch {}
      sound.finish();
    }
  }
}
export async function playPaneCue(direction) {
  cancelPaneSounds(true);
  if (!isAudioActive()) { cancelPaneSounds(false); return; }
  const token = paneRequest;
  const startedAt = performance.now();
  try {
    const ac = getCtx();
    const buffer = await loadBuffer(direction === "open" ? paneOpenSrc : paneCloseSrc, ac);
    if (token !== paneRequest || !isAudioActive() || performance.now() - startedAt > 180) return;
    const {source, gain} = playBuffer(buffer, 0.82, 0, false, ac);
    const finish = () => { if (paneSounds.delete(source)) gain.disconnect(); };
    paneSounds.set(source, {gain, finish, fading:false});
    source.onended = finish;
  } catch {}
}
export function playWoosh2(volume, current) { playOnce(woosh2Src, volume, 0.1, current); }
export function playWall(current) { playOnce(wallSrc, 0.5, 0, current); }

let bgSource = null;
let bgGain = null;
let bgLoading = false;
let bgRequest = 0;

export async function startBg() {
  if (bgSource || bgLoading) return;
  bgLoading = true;
  const request = ++bgRequest;
  getCtx();
  try {
    const buf = await loadBuffer(bgSrc);
    if (request !== bgRequest) return;
    const ac = getCtx();
    bgGain = ac.createGain();
    bgGain.gain.value = 0.18;
    bgGain.connect(ac.destination);
    bgSource = ac.createBufferSource();
    bgSource.buffer = buf;
    bgSource.loop = true;
    bgSource.connect(bgGain);
    bgSource.start(0);
  } finally {
    if (request === bgRequest) bgLoading = false;
  }
}

const FADE = 0.04;

export function stopAllAudio() {
  ++bgRequest;
  bgLoading = false;
  if (!bgGain || !bgSource || !ctx) { bgSource = null; bgGain = null; return; }
  const src = bgSource;
  const gain = bgGain;
  bgSource = null;
  bgGain = null;
  gain.gain.cancelScheduledValues(0);
  gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE);
  setTimeout(() => { try { src.stop(); } catch {} gain.disconnect(); }, FADE * 1000 + 10);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden || !document.hasFocus()) cancelPaneSounds(false);
  syncAudioFocus();
  discardStaleClicks();
});
window.addEventListener("blur", () => {
  pageFocused = false;
  cancelPaneSounds(false);
  syncAudioFocus();
});
window.addEventListener("focus", () => {
  pageFocused = true;
  syncAudioFocus();
  discardStaleClicks();
});

// Fetch only the requested experience. Inactive tab sessions do not pull a
// die model, roll sounds or the large background track on initial page load.
export function primeAudio(mode) {
  const urls=mode === "intro" ? [hoverSrc,wallSrc,successSrc,woosh2Src,wooshSrc]
    : mode === "background" ? [bgSrc] : [hoverSrc,wooshSrc,paneOpenSrc,paneCloseSrc];
  return Promise.all(urls.map(src=>fetchRaw(src).catch(()=>null)));
}
