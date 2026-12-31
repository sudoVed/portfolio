import React from "react";
import { ArrowDownRight, ArrowRight, X } from "@phosphor-icons/react";
import { playOnce, hoverSrc } from "../audio";
import { isHoverPointer } from "../projectMotion";
import { skills, getSkillProjects } from "../data";

export function SkillMap({ selectedSkill, onSelect, onProjectJump }) {
  return (
    <div className="skill-table">
      {skills.map((group, groupIndex) => {
        const rowId = `skill-proof-${groupIndex}`;
        const chosen = group.items.includes(selectedSkill) ? selectedSkill : null;
        const matches = chosen ? getSkillProjects(chosen) : [];
        return (
          <div className={`skill-row${chosen ? " skill-row-selected" : ""}`} key={group.group}
            onPointerEnter={event => { if (isHoverPointer(event)) playOnce(hoverSrc, 0.35); }}>
            <h3>{group.group}</h3>
            <div className="skill-items">
              {group.items.map((item, itemIndex) => {
                const count = getSkillProjects(item).length;
                const active = selectedSkill === item;
                const buttonId = `skill-${groupIndex}-${itemIndex}`;
                return count ? (
                  <button
                    id={buttonId}
                    key={item}
                    type="button"
                    className="skill-chip skill-chip-linked"
                    aria-expanded={active}
                    aria-controls={rowId}
                    aria-label={`${item}, used in ${count} project${count === 1 ? "" : "s"}`}
                    onClick={() => onSelect(active ? null : item)}
                  >
                    {item}<span className="skill-count" aria-hidden="true">{count}</span>
                  </button>
                ) : <span key={item} className="skill-chip skill-chip-static">{item}</span>;
              })}
            </div>
            <div className="skill-proof" id={rowId} hidden={!chosen}>
              {chosen && (
                <>
                  <div className="skill-proof-heading">
                    <h4><ArrowDownRight aria-hidden="true" /> {chosen} <span> / {matches.length} project{matches.length === 1 ? "" : "s"}</span></h4>
                    <button type="button" className="skill-clear" aria-label={`Clear ${chosen} selection`} onClick={() => {
                      onSelect(null);
                      document.getElementById(`skill-${groupIndex}-${group.items.indexOf(chosen)}`)?.focus({ preventScroll: true });
                    }}><X aria-hidden="true" /> Clear</button>
                  </div>
                  <ul className="skill-proof-list">
                    {matches.map(({ project, note }) => (
                      <li key={project.visual}>
                        <a href={`#project-${project.visual}`} onClick={event => onProjectJump(event, project)}>
                          <span>{project.title}</span><ArrowRight aria-hidden="true" />
                        </a>
                        <p>{note}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
