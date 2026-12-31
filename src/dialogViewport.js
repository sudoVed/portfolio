// Mobile browser chrome is browser-controlled. Avoid unnecessary programmatic
// scroll/focus calls on a touch-opened full-screen native dialog, while keeping
// the same proven background scroll lock and native modal accessibility.
export function usesTouchDialogOpen(card,win=window){
  return card?.closest?.('.site-shell')?.dataset.projectInput === 'pointer' &&
    win.matchMedia('(max-width: 700px) and (pointer: coarse)').matches;
}
export function openProjectDialogViewport({dialog,closeButton,opener,touchOpen=false,win=window,doc=document}){
  const root=doc.documentElement;
  const overflow=root.style.overflow,gutter=root.style.scrollbarGutter;
  const position=()=>({left:win.scrollX,top:win.scrollY});
  const restore=(p)=>{if(win.scrollX!==p.left||win.scrollY!==p.top)win.scrollTo({...p,behavior:'instant'});};
  const scroll=position();
  // Desktop still cancels an in-progress scroll. On touch do not send an
  // unnecessary no-op scroll, which can expand browser chrome on some phones.
  if(!touchOpen)win.scrollTo({...scroll,behavior:'instant'});
  root.style.scrollbarGutter='stable';root.style.overflow='hidden';
  dialog.dataset.panePhase='preparing';
  // Native dialog autofocus on its container prevents a redundant focus to
  // the sticky close control on tap. Keyboard opens retain explicit X focus.
  if(touchOpen)dialog.setAttribute('autofocus','');
  dialog.showModal();
  if(!touchOpen)closeButton?.focus({preventScroll:true});
  restore(scroll);
  return ()=>{
    const locked=position();
    if(dialog.open)dialog.close();
    if(touchOpen)dialog.removeAttribute('autofocus');
    root.style.overflow=overflow;root.style.scrollbarGutter=gutter;
    if(doc.activeElement!==opener)opener?.focus({preventScroll:true});
    restore(locked);
  };
}
