import assert from "node:assert/strict";
import { test } from "node:test";
import { attachProjectTilt, registerProjectReveals } from "./projectMotion.js";

function setup({ fine = true, reduced = false } = {}) {
  const win = Object.assign(new EventTarget(), { innerWidth: 1000, innerHeight: 800,
    matchMedia: q => ({ matches: q.includes("reduce") ? reduced : fine }),
  });
  const doc = Object.assign(new EventTarget(), {
    hidden: false, focused: true, hasFocus() { return this.focused; },
    documentElement: new EventTarget(),
  });
  let next = 1;
  const frames = new Map();
  win.requestAnimationFrame = cb => { const id = next++; frames.set(id, cb); return id; };
  win.cancelAnimationFrame = id => frames.delete(id);
  const flush = (n = 80) => {
    for (let i = 0; i < n && frames.size; i++) {
      const batch = [...frames.values()]; frames.clear(); batch.forEach(cb => cb());
    }
  };
  const classes = new Set();
  const panel = {
    classList: { toggle(k, v) { if (v) classes.add(k); else classes.delete(k); }, remove(k) { classes.delete(k); } },
    style: { transform: "", setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
    getBoundingClientRect() { throw Error("tilt must measure the flat slot, not the transformed card"); },
  };
  const slot = { rect: { left: 100, top: 100, right: 500, bottom: 500, width: 400, height: 400 },
    getBoundingClientRect() { return this.rect; },
  };
  const cleanup = attachProjectTilt(panel, slot, win, doc);
  function pointer(x, y, type = "mouse") {
    win.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: x, clientY: y, pointerType: type }));
  }
  return { win, doc, panel, slot, classes, cleanup, flush, pointer, frames };
}

test("tilt uses the untransformed slot and preserves the tuned 5/7 degree response", () => {
  const { pointer, flush, panel, classes, cleanup } = setup();
  pointer(500, 500); flush(180);
  assert.equal(panel.style.transform, "rotateX(-2.500deg) rotateY(3.500deg)");
  assert.equal(panel.style["--spot-x"], "400px");
  assert.ok(classes.has("is-pointer-inside"));
  pointer(800, 600); flush(180);
  assert.equal(panel.style.transform, "");
  assert.ok(!classes.has("is-pointer-inside"));
  cleanup();
});

test("viewport exit uses identical eased rotation return as an ordinary panel leave", () => {
  const a=setup(), b=setup();
  for(const s of [a,b]) { s.pointer(490,430); s.flush(5); }
  const before=a.panel.style.transform;
  a.win.dispatchEvent(Object.assign(new Event("pointerout"), { relatedTarget: null }));
  assert.equal(a.panel.style.transform,before); // no snap
  assert.ok(!a.classes.has("is-pointer-inside"));
  b.pointer(800,600);
  for(let i=0;i<80;i++) { a.flush(1);b.flush(1);assert.equal(a.panel.style.transform,b.panel.style.transform); }
  assert.equal(a.panel.style.transform, "");
  assert.equal(a.panel.style["--spot-x"], undefined);
  assert.equal(a.frames.size,0);
  a.win.dispatchEvent(new Event("scroll"));a.flush();assert.equal(a.panel.style.transform, "");
});

test("visible blur/document exit ease home; hidden and resize clear stale geometry immediately", () => {
  const { win, doc, pointer, flush, panel } = setup();
  for (const leave of [
    () => { doc.focused=false;win.dispatchEvent(new Event("blur")); },
    () => doc.documentElement.dispatchEvent(new Event("pointerleave")),
    () => pointer(-5,450),
  ]) {
    doc.focused=true;pointer(450,430);flush(5);const before=panel.style.transform;
    leave();assert.equal(panel.style.transform,before);
    flush();assert.equal(panel.style.transform, "");
    win.dispatchEvent(new Event("scroll"));flush();assert.equal(panel.style.transform, "");
  }
  doc.focused=true;
  for(const clear of [() => {doc.hidden=true;doc.dispatchEvent(new Event("visibilitychange"));doc.hidden=false;},()=>win.dispatchEvent(new Event("resize"))]) {
    pointer(450,430);flush(5);assert.notEqual(panel.style.transform, "");clear();assert.equal(panel.style.transform, "");
  }
});

test("scrolling offscreen resets, then a stationary in-viewport mouse can tilt the card again", () => {
  const { win, pointer, flush, panel, slot, classes } = setup();
  pointer(450, 430); flush(8);
  assert.notEqual(panel.style.transform, "");
  const original = slot.rect;
  slot.rect = { ...original, top: -600, bottom: -200 };
  win.dispatchEvent(new Event("scroll")); flush();
  assert.equal(panel.style.transform, "");
  assert.ok(!classes.has("is-pointer-inside"));
  slot.rect = original;
  win.dispatchEvent(new Event("scroll")); flush(8);
  assert.notEqual(panel.style.transform, "");
});

test("touch, coarse pointer and reduced-motion never leave tilt", () => {
  const normal = setup();
  normal.pointer(490, 430); normal.flush(5);
  normal.pointer(490, 430, "touch"); normal.flush();
  assert.equal(normal.panel.style.transform, "");
  for (const params of [{ fine: false }, { reduced: true }]) {
    const s = setup(params); s.pointer(450, 430); s.flush();
    assert.equal(s.panel.style.transform, "");
  }
});

test("first reveal animates only the reveal wrapper, with a stable slot and fast-scroll completion", () => {
  const inner = {}, slot = { querySelector(q) { assert.equal(q, ".project-reveal"); return inner; } };
  let animation, tracking;
  const gsap = { fromTo(...args) { animation = args; } };
  const scrollTrigger = { create(config) { tracking = config; } };
  let active = -1;
  registerProjectReveals([slot], gsap, scrollTrigger, i => { active = i; });
  assert.equal(animation[0], inner);
  assert.equal(animation[2].scrollTrigger.trigger, slot);
  assert.equal(animation[2].scrollTrigger.once, true);
  assert.equal(animation[2].scrollTrigger.fastScrollEnd, true);
  assert.equal(animation[2].clearProps, "transform,opacity,filter");
  assert.equal(tracking.trigger, slot);
  tracking.onEnter(); assert.equal(active, 0);
  animation = null;
  registerProjectReveals([slot], gsap, scrollTrigger, () => {}, true);
  assert.equal(animation, null);
});

test("pointerout between in-page descendants does not cancel the carefully tuned tilt", () => {
  const { win, pointer, flush, panel, classes } = setup();
  pointer(490, 430); flush(15);
  const before = panel.style.transform;
  win.dispatchEvent(Object.assign(new Event("pointerout"), { relatedTarget: {} }));
  assert.equal(panel.style.transform, before);
  assert.ok(classes.has("is-pointer-inside"));
  flush(15);
  assert.notEqual(panel.style.transform, "");
});
