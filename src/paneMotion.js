// FLIP the actual native dialog, not a duplicate card or its tilt/reveal
// transform. Geometry is in viewport coordinates and clipped on narrow screens.
export const PANE_OPEN_MS = 410;
export const PANE_CLOSE_MS = 300;

export function visibleCardRect(rect, width, height) {
  if (!rect || ![rect.left, rect.top, rect.width, rect.height, width, height].every(Number.isFinite)) return null;
  const left = Math.max(0, rect.left);
  const top = Math.max(0, rect.top);
  const right = Math.min(width, rect.left + rect.width);
  const bottom = Math.min(height, rect.top + rect.height);
  if (right - left < 24 || bottom - top < 24) return null;
  return { left, top, width: right - left, height: bottom - top };
}

export function paneFlipTransform(card, pane) {
  if (!card || !pane || pane.width <= 0 || pane.height <= 0) return "translate3d(0px, 12px, 0px) scale(0.98)";
  const values = [card.left - pane.left, card.top - pane.top, card.width / pane.width, card.height / pane.height];
  if (!values.every(Number.isFinite) || values[2] <= 0 || values[3] <= 0)
    return "translate3d(0px, 12px, 0px) scale(0.98)";
  const [x, y, sx, sy] = values;
  return `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0px) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`;
}

export function connectPaneMotion({ dialog, content, originRect, card, onClosed, win = window, doc = document }) {
  const motionPreference = win.matchMedia("(prefers-reduced-motion: reduce)");
  let phase = "preparing";
  let animations = [];
  let disposed = false;

  function setPhase(next) {
    phase = next;
    dialog.dataset.panePhase = next;
  }

  function cancelAnimations() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
  }

  function settleOpen() {
    cancelAnimations();
    setPhase("open");
  }

  function finishClose() {
    if (disposed || phase === "closed") return;
    // Hide the completed shell BEFORE cancelling fill-both animations. React
    // may not unmount until a later paint; cancellation alone would restore
    // the full-sized, opaque dialog for that intervening frame.
    setPhase("closed");
    cancelAnimations();
    onClosed();
  }

  function canAnimate() {
    return !motionPreference.matches && !doc.hidden &&
      typeof dialog.animate === "function" && typeof content.animate === "function";
  }

  function beginOpen() {
    if (!canAnimate()) { settleOpen(); return; }
    const pane = dialog.getBoundingClientRect();
    const cardRect = visibleCardRect(originRect, win.innerWidth, win.innerHeight);
    // Resolve the initial transparent backdrop first, so the opacity
    // transition starts on the same paint as the inverse transform.
    win.getComputedStyle(dialog, "::backdrop").opacity;
    setPhase("opening");
    try {
      const shell = dialog.animate([
        { transform: paneFlipTransform(cardRect, pane), opacity: 0.92 },
        { transform: "none", opacity: 1 },
      ], { duration: PANE_OPEN_MS, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
      animations.push(shell);
      animations.push(content.animate([
        { opacity: 0.10, offset: 0 },
        { opacity: 0.28, offset: 0.22 },
        { opacity: 1, offset: 0.87 },
        { opacity: 1, offset: 1 },
      ], { duration: PANE_OPEN_MS, easing: "linear", fill: "both" }));
      shell.onfinish = () => { if (!disposed && phase === "opening") settleOpen(); };
    } catch {
      settleOpen();
    }
  }

  function close() {
    if (disposed || phase === "closing" || phase === "closed") return false;
    if (!canAnimate()) { finishClose(); return true; }
    // Read the interrupted opening's current visual state BEFORE cancel.
    // Once cancelled, the dialog's untransformed rect is the FLIP base.
    const current = win.getComputedStyle(dialog);
    const transform = current.transform;
    const opacity = current.opacity;
    const contentOpacity = win.getComputedStyle(content).opacity;
    cancelAnimations();
    const pane = dialog.getBoundingClientRect();
    const bounds = card?.getBoundingClientRect();
    // Use the full visible card geometry; the viewport clips naturally. A
    // cropped target squashes a partly visible card into the viewport edge.
    const destination = visibleCardRect(bounds, win.innerWidth, win.innerHeight) ? bounds : null;
    setPhase("closing");
    try {
      const shell = dialog.animate([
        { transform },
        { transform: paneFlipTransform(destination, pane) },
      ], { duration: PANE_CLOSE_MS, easing: "cubic-bezier(0.42, 0, 0.26, 1)", fill: "both" });
      animations.push(shell);
      // Keep geometry and optical crossfade on separate timelines: no sparse
      // transform keyframe or opaque final slab. The card gradually takes over
      // while the shell is still moving, then is fully visible before removal.
      animations.push(dialog.animate([
        { opacity, offset: 0 },
        { opacity, offset: 0.28 },
        { opacity: 0.36 * Number(opacity), offset: 0.72 },
        { opacity: 0, offset: 1 },
      ], { duration: PANE_CLOSE_MS, easing: "linear", fill: "both" }));
      animations.push(content.animate([
        { opacity: contentOpacity, offset: 0 },
        { opacity: contentOpacity, offset: 0.15 },
        { opacity: 0.42 * Number(contentOpacity), offset: 0.62 },
        { opacity: 0, offset: 1 },
      ], { duration: PANE_CLOSE_MS, easing: "linear", fill: "both" }));
      shell.onfinish = finishClose;
    } catch {
      finishClose();
    }
    return true;
  }

  function settleOnViewportChange() {
    // Never animate stale pixels after a resize, orientation change or hidden
    // tab. A settled open pane uses its newest geometry when later closed.
    if (phase === "opening") settleOpen();
    else if (phase === "closing") finishClose();
  }
  function onVisibility() { if (doc.hidden) settleOnViewportChange(); }
  function onMotionPreference() { if (motionPreference.matches) settleOnViewportChange(); }

  win.addEventListener("resize", settleOnViewportChange, { passive: true });
  // Address-bar changes can resize the visual viewport without a window
  // resize event. Never animate stale start/end rectangles in that case.
  win.visualViewport?.addEventListener("resize", settleOnViewportChange, {passive:true});
  doc.addEventListener("visibilitychange", onVisibility);
  motionPreference.addEventListener?.("change", onMotionPreference);
  beginOpen();

  return {
    close,
    dispose() {
      disposed = true;
      cancelAnimations();
      win.removeEventListener("resize", settleOnViewportChange);
      win.visualViewport?.removeEventListener("resize", settleOnViewportChange);
      doc.removeEventListener("visibilitychange", onVisibility);
      motionPreference.removeEventListener?.("change", onMotionPreference);
    },
  };
}
