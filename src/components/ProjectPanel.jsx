import React from "react";
import { GithubLogo, Globe } from "@phosphor-icons/react";
import { playOnce, playProjectLinkWoosh, hoverSrc } from "../audio";
import { attachProjectTilt, isHoverPointer } from "../projectMotion";
import { ProjectVisual } from "./ProjectVisual";

function hoverSound(event) {
  if (isHoverPointer(event)) playOnce(hoverSrc, 0.35);
}

export function ProjectPanel({ project, index, onActive, onOpen, modalOpen, highlighted }) {
  const slotRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const inspectRef = React.useRef(null);

  React.useEffect(() => {
    if (modalOpen || !slotRef.current || !panelRef.current) return undefined;
    return attachProjectTilt(panelRef.current, slotRef.current);
  }, [modalOpen]);

  function openProject() {
    onOpen(project, inspectRef.current, panelRef.current);
  }

  return (
    <div className={`project-slot${highlighted ? " project-highlighted" : ""}`} id={`project-${project.visual}`} ref={slotRef}>
      <div className="project-reveal">
        <article
          className="project-panel"
          ref={panelRef}
          aria-labelledby={`project-title-${project.visual}`}
          onPointerEnter={event => {
            if (!modalOpen && isHoverPointer(event)) { onActive(index); hoverSound(event); }
          }}
          onFocus={() => onActive(index)}
          onClick={event => {
            // The non-interactive card surface is an inspection shortcut.
            // Links and the accessible button keep their independent actions.
            if (!event.target.closest("a, button")) openProject();
          }}
        >
          <div className="project-copy">
            <p className="project-index">0{index + 1}</p>
            <h3 id={`project-title-${project.visual}`} tabIndex={-1}>
              <button ref={inspectRef} type="button" className="project-inspect" aria-haspopup="dialog"
                aria-label={`Inspect ${project.title}`} onClick={openProject}>{project.title}</button>
            </h3>
            {project.descriptor && <p className="project-descriptor">{project.descriptor}</p>}
            <p>{project.body}</p>
            <div className="tag-row">
              {project.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="project-visual-wrap">
            <ProjectVisual type={project.visual} />
            <div className="project-links">
              {project.href && (
                <a className="project-link" href={project.href} target="_blank" rel="noreferrer" aria-label={`${project.title} repository`} onPointerEnter={hoverSound} onClick={() => playProjectLinkWoosh(0.75)}>
                  <GithubLogo weight="bold" />
                </a>
              )}
              {project.href2 && (
                <a className="project-link" href={project.href2} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`} onPointerEnter={hoverSound} onClick={() => playProjectLinkWoosh(0.75)}>
                  <Globe weight="bold" />
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
