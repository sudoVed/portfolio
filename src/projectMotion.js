// Keep the three concerns separate: an untransformed slot is the layout
// measurement/ScrollTrigger, its reveal wrapper is GSAP's transform target,
// and the tile itself owns the pointer tilt. Never clear a GSAP transform.
export function isHoverPointer(event, win = window) {
  return event.pointerType === "mouse" &&
    win.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function attachProjectTilt(element, slot, win = window, doc = document) {
  if (!win.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      win.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  let tx = 0, ty = 0, targetTx = 0, targetTy = 0;
  let isInside = false;
  let point = null;
  let dirty = false;
  let raf = null;

  function reset(clearPointer = true) {
    if (raf !== null) win.cancelAnimationFrame(raf);
    raf = null;
    tx = ty = targetTx = targetTy = 0;
    isInside = dirty = false;
    if (clearPointer) point = null;
    element.classList.remove("is-pointer-inside");
    element.style.transform = "";
    element.style.removeProperty("--spot-x");
    element.style.removeProperty("--spot-y");
  }

  function easeHome() {
    point = null; dirty = false; isInside = false;
    targetTx = targetTy = 0;
    element.classList.remove("is-pointer-inside");
    if (raf === null && (tx !== 0 || ty !== 0)) raf = win.requestAnimationFrame(tick);
    else if (raf === null) {
      element.style.removeProperty("--spot-x");
      element.style.removeProperty("--spot-y");
    }
  }

  function tick() {
    raf = null;
    if (dirty) {
      dirty = false;
      if (doc.hidden) { reset(); return; }
      if (!point || !doc.hasFocus()) { easeHome(); return; }
      const rect = slot.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= win.innerHeight ||
          rect.right <= 0 || rect.left >= win.innerWidth ||
          rect.width <= 0 || rect.height <= 0) {
        // Don't leave a transformed card offscreen. Retain the valid viewport
        // pointer so scrolling it back under a stationary cursor works.
        reset(false);
        return;
      }

      isInside = point.x >= rect.left && point.x <= rect.right &&
                 point.y >= rect.top  && point.y <= rect.bottom;
      element.classList.toggle("is-pointer-inside", isInside);
      if (isInside) {
        targetTx = (point.x - rect.left) / rect.width - 0.5;
        targetTy = (point.y - rect.top) / rect.height - 0.5;
        element.style.setProperty("--spot-x", `${point.x - rect.left}px`);
        element.style.setProperty("--spot-y", `${point.y - rect.top}px`);
      } else {
        targetTx = targetTy = 0;
      }
    }

    // Preserve the original response curve and exact rotation ranges.
    tx += (targetTx - tx) * 0.1;
    ty += (targetTy - ty) * 0.1;
    if (!isInside && Math.abs(tx) < 0.001 && Math.abs(ty) < 0.001) {
      tx = ty = 0;
      element.style.transform = "";
      element.style.removeProperty("--spot-x");
      element.style.removeProperty("--spot-y");
      return;
    }

    const settled = Math.abs(targetTx - tx) < 0.00001 &&
                    Math.abs(targetTy - ty) < 0.00001;
    if (settled) { tx = targetTx; ty = targetTy; }
    element.style.transform = `rotateX(${(-ty * 5).toFixed(3)}deg) rotateY(${(tx * 7).toFixed(3)}deg)`;
    if (!settled) raf = win.requestAnimationFrame(tick);
  }

  function queue() {
    if (!point) return;
    dirty = true;
    if (raf === null) raf = win.requestAnimationFrame(tick);
  }

  function onPointerMove(event) {
    if (!isHoverPointer(event, win) || doc.hidden) { reset(); return; }
    if (!doc.hasFocus() || event.clientX < 0 || event.clientY < 0 ||
        event.clientX > win.innerWidth || event.clientY > win.innerHeight) {
      easeHome();
      return;
    }
    point = { x: event.clientX, y: event.clientY };
    queue();
  }

  function onPointerOut(event) {
    if (event.relatedTarget === null) easeHome();
  }
  function onVisibility() { if (doc.hidden) reset(); }
  const resetOnResize = () => reset();
  const returnOnBlur = () => { if (doc.hidden) reset(); else easeHome(); };

  win.addEventListener("pointermove", onPointerMove, { passive: true });
  win.addEventListener("scroll", queue, { passive: true });
  win.addEventListener("pointerout", onPointerOut, { passive: true });
  win.addEventListener("blur", returnOnBlur);
  win.addEventListener("resize", resetOnResize);
  doc.documentElement.addEventListener("pointerleave", easeHome, { passive: true });
  doc.addEventListener("visibilitychange", onVisibility);
  return () => {
    win.removeEventListener("pointermove", onPointerMove);
    win.removeEventListener("scroll", queue);
    win.removeEventListener("pointerout", onPointerOut);
    win.removeEventListener("blur", returnOnBlur);
    win.removeEventListener("resize", resetOnResize);
    doc.documentElement.removeEventListener("pointerleave", easeHome);
    doc.removeEventListener("visibilitychange", onVisibility);
    reset();
  };
}

export function registerProjectReveals(slots, gsap, ScrollTrigger, onActive, reducedMotion = false) {
  slots.forEach((slot, index) => {
    const reveal = slot.querySelector(".project-reveal");
    if (reveal && !reducedMotion) {
      gsap.fromTo(reveal,
        { y: 28, opacity: 0, filter: "blur(6px)" },
        {
          y: 0, opacity: 1, filter: "blur(0px)", duration: 0.85, ease: "power4.out",
          clearProps: "transform,opacity,filter",
          scrollTrigger: { trigger: slot, start: "top 98%", end: "bottom top", once: true, fastScrollEnd: true },
        },
      );
    }
    ScrollTrigger.create({
      trigger: slot,
      start: "top 58%",
      end: "bottom 42%",
      onEnter: () => onActive(index),
      onEnterBack: () => onActive(index),
    });
  });
}
