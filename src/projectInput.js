// Native dialogs can carry a keyboard focus-visible heuristic into a pointer
// interaction when focus is moved programmatically. Explicit modality keeps
// pointer/touch handoffs quiet while restoring visible keyboard navigation.
export function observeProjectInput(site, doc = document) {
  const pointer = () => { site.dataset.projectInput = "pointer"; };
  const keyboard = event => {
    if (["Tab", "Enter", " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
      site.dataset.projectInput = "keyboard";
  };
  const capture = { capture: true };
  doc.addEventListener("pointerdown", pointer, capture);
  doc.addEventListener("keydown", keyboard, capture);
  return () => {
    doc.removeEventListener("pointerdown", pointer, capture);
    doc.removeEventListener("keydown", keyboard, capture);
    delete site.dataset.projectInput;
  };
}
