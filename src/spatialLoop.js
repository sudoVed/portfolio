// Limit only the ambient Three.js scene; GSAP and UI motion remain on the
// display's normal cadence. A narrow/coarse device has a smaller pixel budget.
export function spatialBudget(width, devicePixelRatio, coarse) {
  const mobile = width <= 860 || coarse;
  return { fps: mobile ? 30 : 60, pixelRatio: Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.6) };
}

export function frameDamping(base, frameScale) {
  return 1 - Math.pow(1 - base, frameScale);
}

export function createSpatialFrameLoop({ win, doc, draw, getFps, reducedMotion = false, initialSuspended = false }) {
  let suspended = initialSuspended;
  let disposed = false;
  let focused = doc.hasFocus();
  let raf = null;
  let lastFrame = null;
  let due = null;

  function active() {
    return !disposed && !suspended && !reducedMotion && !doc.hidden && focused && doc.hasFocus();
  }

  function stop() {
    if (raf !== null) win.cancelAnimationFrame(raf);
    raf = lastFrame = due = null;
  }

  function queue() {
    if (active() && raf === null) raf = win.requestAnimationFrame(tick);
  }

  function tick(timestamp) {
    raf = null;
    if (!active()) { stop(); return; }
    const interval = 1000 / getFps();
    // Use a deadline instead of discarding fractional high-refresh intervals.
    // At 144 Hz the 60 Hz render budget stays 60 rather than dropping to 48.
    if (due === null || timestamp >= due - 0.8) {
      const frameScale = lastFrame === null ? 1 :
        Math.max(0.2, Math.min(3, (timestamp - lastFrame) / (1000 / 60)));
      draw(timestamp, frameScale);
      due = due === null || timestamp - due > interval * 2 ? timestamp + interval : due + interval;
      lastFrame = timestamp;
    }
    queue();
  }

  function sync() { if (active()) queue(); else stop(); }
  function onBlur() { focused = false; sync(); }
  function onFocus() { focused = true; sync(); }

  win.addEventListener("blur", onBlur);
  win.addEventListener("focus", onFocus);
  doc.addEventListener("visibilitychange", sync);

  // Static first frame on reduced-motion or unfocused windows; it is never
  // necessary to keep scheduling just to maintain a displayed background.
  function redraw() {
    if (!disposed && !doc.hidden) draw(win.performance.now(), 0);
  }
  redraw();
  sync();

  return {
    redraw,
    setSuspended(value) { suspended = value; sync(); },
    dispose() {
      disposed = true;
      stop();
      win.removeEventListener("blur", onBlur);
      win.removeEventListener("focus", onFocus);
      doc.removeEventListener("visibilitychange", sync);
    },
  };
}
