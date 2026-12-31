import assert from "node:assert/strict";
import { test } from "node:test";
import { createSpatialFrameLoop, spatialBudget, frameDamping } from "./spatialLoop.js";

function setup({ fps = 60, reduced = false, suspended = false } = {}) {
  let now = 0, next = 0;
  const pending = new Map();
  const win = Object.assign(new EventTarget(), {
    performance: { now: () => now },
    requestAnimationFrame: cb => { const id = ++next; pending.set(id, cb); return id; },
    cancelAnimationFrame: id => pending.delete(id),
  });
  const doc = Object.assign(new EventTarget(), { hidden: false, focused: true, hasFocus() { return this.focused; } });
  const draws = [];
  const loop = createSpatialFrameLoop({
    win, doc, draw: (time, scale) => draws.push({ time, scale }), getFps: () => fps,
    reducedMotion: reduced, initialSuspended: suspended,
  });
  function advance(ms) {
    now += ms;
    const current = [...pending.values()]; pending.clear();
    current.forEach(cb => cb(now));
  }
  return { win, doc, draws, pending, loop, advance };
}

test("mobile pixel/frame budget is bounded, desktop stays crisp", () => {
  assert.deepEqual(spatialBudget(390, 3, true), { fps: 30, pixelRatio: 1.25 });
  assert.deepEqual(spatialBudget(1440, 2, false), { fps: 60, pixelRatio: 1.6 });
  assert.deepEqual(spatialBudget(1300, 1, true), { fps: 30, pixelRatio: 1 });
  assert.ok(Math.abs(frameDamping(0.12, 2) - (0.12 + 0.88 * 0.12)) < 1e-9);
});

test("desktop scene honors a 60 Hz cap on a 144 Hz input instead of running every callback", () => {
  const s = setup();
  for (let i = 0; i < 144; i++) s.advance(1000 / 144);
  assert.ok(s.draws.length >= 59 && s.draws.length <= 62, String(s.draws.length));
  assert.equal(s.pending.size, 1);
});

test("mobile scene renders about 30 frames on a 60 Hz display preserving delta-normalised motion", () => {
  const s = setup({ fps: 30 });
  for (let i = 0; i < 60; i++) s.advance(1000 / 60);
  assert.ok(s.draws.length >= 30 && s.draws.length <= 32, String(s.draws.length));
  assert.ok(s.draws.slice(2).every(frame => Math.abs(frame.scale - 2) < 0.01));
});

test("modal, hidden tab and blur cancel pending frames and resume with a fresh time base", () => {
  const s = setup();
  s.advance(17);
  s.loop.setSuspended(true);
  assert.equal(s.pending.size, 0);
  const n = s.draws.length;
  s.advance(5000); assert.equal(s.draws.length, n);
  s.loop.setSuspended(false);
  assert.equal(s.pending.size, 1);
  s.advance(17);
  assert.equal(s.draws.at(-1).scale, 1);
  s.doc.hidden = true; s.doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(s.pending.size, 0);
  s.doc.hidden = false; s.doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(s.pending.size, 1);
  s.doc.focused = false; s.win.dispatchEvent(new Event("blur"));
  assert.equal(s.pending.size, 0);
  s.doc.focused = true; s.win.dispatchEvent(new Event("focus"));
  assert.equal(s.pending.size, 1);
  s.loop.dispose();
  assert.equal(s.pending.size, 0);
});

test("reduced motion draws only a static frame and an explicit resize redraw", () => {
  const s = setup({ reduced: true });
  assert.equal(s.draws.length, 1);
  assert.equal(s.draws[0].scale, 0);
  assert.equal(s.pending.size, 0);
  s.advance(5000);
  assert.equal(s.draws.length, 1);
  s.loop.redraw();
  assert.equal(s.draws.length, 2);
  assert.equal(s.draws[1].scale, 0);
  assert.equal(s.pending.size, 0);
});
