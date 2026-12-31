import React from "react";
import { X, GithubLogo, Globe, ArrowUpRight } from "@phosphor-icons/react";
import { playOnce, playWoosh, hoverSrc, playPaneCue } from "../audio";
import { isHoverPointer } from "../projectMotion";
import { connectPaneMotion } from "../paneMotion";
import { ProjectVisual } from "./ProjectVisual";

export function ProjectDetails({ project, opener, card, originRect, onClose }) {
  const dialogRef = React.useRef(null);
  const contentRef = React.useRef(null);
  const closeRef = React.useRef(null);
  const motionRef = React.useRef(null);
  const closeCallback = React.useRef(onClose);
  closeCallback.current = onClose;

  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const content = contentRef.current;
    if (!dialog || !content) return undefined;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const gutter = root.style.scrollbarGutter;
    const scroll = { left: window.scrollX, top: window.scrollY };
    // Cancel a still-running smooth jump without changing its current position.
    window.scrollTo({ ...scroll, behavior: "instant" });
    root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    dialog.dataset.panePhase = "preparing";
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    if (window.scrollX !== scroll.left || window.scrollY !== scroll.top)
      window.scrollTo({ ...scroll, behavior: "instant" });

    const motion = connectPaneMotion({
      dialog, content, originRect, card,
      onClosed: () => closeCallback.current(),
    });
    motionRef.current = motion;
    return () => {
      motion.dispose();
      motionRef.current = null;
      // Preserve the actual locked viewport, including any orientation change.
      const locked = { left: window.scrollX, top: window.scrollY };
      if (dialog.open) dialog.close();
      root.style.overflow = overflow;
      root.style.scrollbarGutter = gutter;
      opener?.focus({ preventScroll: true });
      if (window.scrollX !== locked.left || window.scrollY !== locked.top)
        window.scrollTo({ ...locked, behavior: "instant" });
    };
  }, [opener, card, originRect]);

  function requestClose() {
    if (motionRef.current) {
      if (motionRef.current.close()) playPaneCue("close");
    } else {
      playPaneCue("close");
      closeCallback.current();
    }
  }

  const detail = project.details;
  function hoverSound(event) { if (isHoverPointer(event)) playOnce(hoverSrc, 0.35); }

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onCancel={event => { event.preventDefault(); requestClose(); }}
      onClick={event => { if (event.target === event.currentTarget) requestClose(); }}
    >
      <div className="project-dialog-content" ref={contentRef}>
        <header className="project-dialog-header">
          <h2 id="project-dialog-title">{project.title}</h2>
          <button ref={closeRef} type="button" className="project-dialog-close" aria-label="Close project details" onClick={requestClose}><X weight="bold" /></button>
        </header>
        <div className="project-dialog-body">
          <p className="project-dialog-lede">{detail.problem}</p>
          <div className="project-dialog-grid">
            <section className="project-detail-section">
              <h3>Implementation</h3>
              <p>{detail.implementation}</p>
              <div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </section>
            <figure className="project-dialog-figure">
              <ProjectVisual type={project.visual} />
              <figcaption>{detail.caption}</figcaption>
            </figure>
          </div>
          {detail.metrics.length > 0 && (
            <section className="project-detail-section">
              <h3>Measured results</h3>
              <div className="project-metric-grid">
                {detail.metrics.map(([value, label]) => (
                  <div key={label} className="project-metric"><strong>{value}</strong><span>{label}</span></div>
                ))}
              </div>
            </section>
          )}
          <section className="project-detail-section">
            <h3>Evaluation</h3>
            <p>{detail.evaluation}</p>
          </section>
          <section className="project-detail-section project-detail-limits">
            <h3>Scope &amp; limitations</h3>
            <p>{detail.limits}</p>
          </section>
          <div className="project-dialog-actions">
            <a href={project.href} target="_blank" rel="noreferrer" onPointerEnter={hoverSound} onClick={() => playWoosh(0.75)}>
              <GithubLogo weight="bold" aria-hidden="true" /> View repository <ArrowUpRight aria-hidden="true" />
            </a>
            {project.href2 && <a href={project.href2} target="_blank" rel="noreferrer" onPointerEnter={hoverSound} onClick={() => playWoosh(0.75)}>
              <Globe weight="bold" aria-hidden="true" /> Run live demo <ArrowUpRight aria-hidden="true" />
            </a>}
          </div>
        </div>
      </div>
    </dialog>
  );
}
