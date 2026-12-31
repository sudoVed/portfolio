import assert from "node:assert/strict";
import { test } from "node:test";
import { visibleCardRect, paneFlipTransform, connectPaneMotion, PANE_OPEN_MS, PANE_CLOSE_MS } from "./paneMotion.js";

const rect = (left, top, width, height) => ({ left, top, width, height });

function setup({ reduced = false, hidden = false } = {}) {
  const media = Object.assign(new EventTarget(), { matches: reduced });
  const win = Object.assign(new EventTarget(), {
    innerWidth: 1200, innerHeight: 800,
    visualViewport: new EventTarget(),
    matchMedia: () => media,
    getComputedStyle: target => target.currentStyle,
  });
  const doc = Object.assign(new EventTarget(), { hidden });
  function element(bounds) {
    return {
      dataset: {}, bounds, currentStyle: { transform: "none", opacity: "1" },
      animations: [],
      getBoundingClientRect() { return this.bounds; },
      animate(keyframes, options) {
        const owner = this;
        const animation = {
          keyframes, options, cancelled: false, onfinish: null,
          cancel() { this.cancelled = true; this.phaseAtCancel = owner.dataset.panePhase; },
          finish() { this.onfinish?.(); },
        };
        this.animations.push(animation);
        return animation;
      },
    };
  }
  const dialog = element(rect(120, 40, 960, 720));
  const content = element(rect(120, 40, 960, 720));
  const card = element(rect(80, 180, 1040, 450));
  const originRect = { ...card.bounds };
  let closed = 0;
  const motion = connectPaneMotion({ dialog, content, card, originRect, win, doc, onClosed: () => { closed++; } });
  return { win, doc, media, dialog, content, card, motion, closed: () => closed };
}

test("visible card geometry is clipped to the screen and FLIP maps actual origin to pane", () => {
  assert.deepEqual(visibleCardRect(rect(10, -200, 370, 950), 390, 820), rect(10, 0, 370, 750));
  assert.equal(visibleCardRect(rect(10, 900, 200, 100), 390, 820), null);
  assert.equal(visibleCardRect(rect(10, 810, 200, 100), 390, 820), null);
  assert.equal(paneFlipTransform(rect(50, 80, 300, 400), rect(100, 40, 600, 800)),
    "translate3d(-50.000px, 40.000px, 0px) scale(0.50000, 0.50000)");
  assert.equal(paneFlipTransform(null, rect(100, 40, 600, 800)),
    "translate3d(0px, 12px, 0px) scale(0.98)");
});

test("card expands into dialog with independently fading content and reverse to current card", () => {
  const s = setup();
  assert.equal(s.dialog.dataset.panePhase, "opening");
  const open = s.dialog.animations[0];
  assert.equal(open.options.duration, PANE_OPEN_MS);
  assert.equal(open.keyframes[0].transform, paneFlipTransform(s.card.bounds, s.dialog.bounds));
  assert.equal(open.keyframes[1].transform, "none");
  assert.equal(s.content.animations[0].keyframes[0].opacity, 0.10);
  open.finish();
  assert.equal(s.dialog.dataset.panePhase, "open");
  assert.ok(open.cancelled);
  s.card.bounds = rect(100, 210, 1000, 400);
  assert.equal(s.motion.close(), true);
  assert.equal(s.motion.close(), false);
  const close = s.dialog.animations[1];
  assert.equal(close.options.duration, PANE_CLOSE_MS);
  assert.equal(close.keyframes.at(-1).transform, paneFlipTransform(s.card.bounds, s.dialog.bounds));
  const fade = s.dialog.animations[2];
  assert.equal(close.keyframes.length, 2, "no sparse geometry keyframes");
  assert.equal(fade.keyframes.at(-1).opacity, 0, "real card must be visible at handoff");
  assert.equal(s.closed(), 0);
  close.finish();
  assert.equal(s.closed(), 1);
  assert.equal(s.dialog.dataset.panePhase, "closed");
  assert.equal(close.phaseAtCancel, "closed", "hide shell before its transform/opacity reset");
  assert.equal(s.motion.close(), false);
  s.motion.dispose();
});

test("close during opening reverses from the current visual matrix without a snap", () => {
  const s = setup();
  const matrix = "matrix(0.71, 0, 0, 0.63, -20, 90)";
  s.dialog.currentStyle = { transform: matrix, opacity: "0.95" };
  s.content.currentStyle.opacity = "0.35";
  s.motion.close();
  assert.ok(s.dialog.animations[0].cancelled);
  assert.equal(s.dialog.animations[1].keyframes[0].transform, matrix);
  assert.equal(s.dialog.animations[2].keyframes[0].opacity, "0.95");
  assert.equal(s.content.animations[1].keyframes[0].opacity, "0.35");
  s.dialog.animations[1].finish();
  assert.equal(s.closed(), 1);
});

test("resize or a hidden tab settles geometry instead of leaving transformed stale panes", () => {
  const s = setup();
  s.win.dispatchEvent(new Event("resize"));
  assert.equal(s.dialog.dataset.panePhase, "open");
  assert.ok(s.dialog.animations[0].cancelled);
  s.motion.close();
  s.doc.hidden = true;
  s.doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(s.closed(), 1);
  assert.equal(s.dialog.dataset.panePhase, "closed");
  s.win.dispatchEvent(new Event("resize"));
  assert.equal(s.closed(), 1);
});

test("reduced motion, including a preference change, avoids or settles animations", () => {
  const s = setup({ reduced: true });
  assert.equal(s.dialog.dataset.panePhase, "open");
  assert.equal(s.dialog.animations.length, 0);
  assert.equal(s.motion.close(), true);
  assert.equal(s.closed(), 1);
  assert.equal(s.dialog.animations.length, 0);
  const live = setup();
  live.media.matches = true;
  live.media.dispatchEvent(new Event("change"));
  assert.equal(live.dialog.dataset.panePhase, "open");
  live.motion.close();
  assert.equal(live.closed(), 1);
});

test("unmount cancels without an extra close callback and ignores subsequent events", () => {
  const s = setup();
  s.motion.dispose();
  assert.ok(s.dialog.animations[0].cancelled);
  assert.equal(s.motion.close(), false);
  s.win.dispatchEvent(new Event("resize"));
  assert.equal(s.closed(), 0);
});

test("stress: 240 rapid pane sequences, partial mobile origins, viewport changes and hidden tabs", () => {
  for (let i = 0; i < 240; i++) {
    const s = setup({ reduced: i % 17 === 0 });
    if (i % 2 === 0) {
      s.win.innerWidth = 390; s.win.innerHeight = 844;
      s.card.bounds = rect(12, -180 + i, 366, 840);
      s.dialog.bounds = rect(0, 0, 390, 844);
    } else if (i % 3 === 0) {
      s.card.bounds = rect(20, 850, 900, 400); // now outside viewport
    }
    if (i % 4 === 0) s.dialog.animations[0]?.finish();
    if (i % 5 === 0) s.win.dispatchEvent(new Event("resize"));
    assert.equal(s.motion.close(), true);
    assert.equal(s.motion.close(), false);
    if (i % 3 === 0) {
      s.doc.hidden = true;
      s.doc.dispatchEvent(new Event("visibilitychange"));
    } else if (i % 7 === 0) {
      s.win.dispatchEvent(new Event("resize"));
    } else {
      s.dialog.animations.findLast(a=>a.onfinish)?.finish();
    }
    assert.equal(s.closed(), 1, "sequence "+i);
    assert.equal(s.dialog.dataset.panePhase, "closed");
    assert.ok(s.dialog.animations.every(animation => animation.cancelled), "uncancelled shell "+i);
    assert.ok(s.content.animations.every(animation => animation.cancelled), "uncancelled content "+i);
    s.motion.dispose();
    assert.equal(s.motion.close(), false);
  }
});


test('partly visible mobile card is the full destination, not squeezed to the visible area',()=>{const s=setup();s.win.innerWidth=390;s.win.innerHeight=844;s.card.bounds=rect(10,-180,370,950);s.dialog.bounds=rect(0,0,390,844);s.motion.close();const geometry=s.dialog.animations[1].keyframes;assert.equal(geometry.at(-1).transform,paneFlipTransform(s.card.bounds,s.dialog.bounds));assert.equal(geometry.length,2);s.dialog.animations[1].finish();assert.equal(s.closed(),1);});


test('mobile visual viewport resize settles opening/closing safely, including toolbar changes',()=>{const s=setup();s.win.visualViewport.dispatchEvent(new Event('resize'));assert.equal(s.dialog.dataset.panePhase,'open');assert.ok(s.dialog.animations[0].cancelled);s.motion.close();s.win.visualViewport.dispatchEvent(new Event('resize'));assert.equal(s.closed(),1);assert.equal(s.dialog.dataset.panePhase,'closed');s.motion.dispose();s.win.visualViewport.dispatchEvent(new Event('resize'));assert.equal(s.closed(),1);});
