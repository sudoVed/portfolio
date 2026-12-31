// Modified clicks keep native link semantics (including open in new tab).
export function isSkillJump(event) {
  return !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
    (event.button === undefined || event.button === 0);
}

// Called from a layout effect after the skill disclosure has committed.
// Refresh scroll geometry in the next frame BEFORE resolving and navigating
// to the destination, rather than scrolling against the now-obsolete height.
export function scheduleSkillLayout({ selectedSkill, request, refresh, resolve, onJump, win=window }) {
  let cancelled=false;
  const frame=win.requestAnimationFrame(()=>{
    if(cancelled)return;
    refresh();
    if(!request || selectedSkill!==null)return;
    const target=resolve(request.project);
    if(!target)return;
    onJump(request.project,target);
  });
  return ()=>{cancelled=true;win.cancelAnimationFrame(frame);};
}

export function revealSkillDestination(target, reducedMotion) {
  // The untransformed slot reserves layout and supplies CSS scroll-margin.
  // Focus the accessible heading without issuing a second native scroll.
  if(target.image)target.image.loading='eager';
  target.title?.focus({preventScroll:true});
  target.slot.scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'start'});
}
