import React from "react";
import { FilePdf, AddressBook } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { playWoosh, playPaneCue } from "../audio";
import { profile } from "../profile";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { projects } from "../data";
import { registerProjectReveals } from "../projectMotion";
import { visibleCardRect } from "../paneMotion";
import { observeProjectInput } from "../projectInput";
import { isSkillJump, scheduleSkillLayout, revealSkillDestination } from "../skillJump";
import { SpatialScene } from "./SpatialScene";
import { NavDot } from "./NavDot";
import { ProjectPanel } from "./ProjectPanel";
import { SkillMap } from "./SkillMap";
import { ProjectDetails } from "./ProjectDetails";
import { VoxelConnect } from "./voxel-connect/VoxelConnect";

gsap.registerPlugin(ScrollTrigger);

export function Portfolio({onReplayIntro, canReplay = true}) {
  const reducedMotion = useReducedMotion();
  const siteRef = React.useRef(null);
  const openerRef = React.useRef(null);
  const cardRef = React.useRef(null);
  const originRectRef = React.useRef(null);
  const openRef = React.useRef(false);
  const highlightTimer = React.useRef(null);
  const [activeProject, setActiveProject] = React.useState(0);
  const [selectedSkill, setSelectedSkill] = React.useState(null);
  const [skillJumpRequest, setSkillJumpRequest] = React.useState(null);
  const [highlightedProject, setHighlightedProject] = React.useState(null);
  const [openProject, setOpenProject] = React.useState(null);
  React.useLayoutEffect(() => {
    const revealContext = gsap.context(() => {
      if (!reducedMotion) {
      gsap.from(".hero-copy", {
        y: 60, opacity: 0, filter: "blur(14px)",
        duration: 1.1, ease: "power4.out",
        scrollTrigger: { trigger: ".hero-copy", start: "top 88%" },
      });
      gsap.from(".profile-frame", {
        y: 40, opacity: 0, filter: "blur(8px)",
        duration: 0.9, ease: "power3.out", delay: 0.1,
        scrollTrigger: { trigger: ".profile-frame", start: "top 88%" },
      });

      gsap.utils.toArray(".section-heading").forEach((el) => {
        gsap.from(el, {
          y: 22, opacity: 0,
          duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 82%" },
        });
      });

      gsap.utils.toArray(".skill-row").forEach((el, i) => {
        gsap.from(el, {
          x: -14, opacity: 0,
          duration: 0.55, ease: "power3.out", clearProps: "transform,opacity",
          delay: i * 0.09,
          scrollTrigger: { trigger: ".skill-table", start: "top 78%" },
        });
      });

      }
      registerProjectReveals(
        Array.from(siteRef.current.querySelectorAll(".project-slot")),
        gsap, ScrollTrigger, setActiveProject,
        reducedMotion,
      );
    }, siteRef.current);
    let mounted = true;
    const fonts = document.fonts?.ready;
    fonts?.then(() => { if (mounted) ScrollTrigger.refresh(true); });
    return () => { mounted = false; revealContext.revert(); };
  }, [reducedMotion]);

  // Collapse the in-flow evidence before scrolling. One layout frame refreshes
  // ScrollTrigger and measures the new destination, then native smooth scroll
  // starts from the committed layout. A newer selection cancels a queued jump.
  React.useLayoutEffect(() => scheduleSkillLayout({
    selectedSkill, request:skillJumpRequest, refresh:()=>ScrollTrigger.refresh(),
    resolve(project) {
      const slot=document.getElementById(`project-${project.visual}`);
      if(!slot)return null;
      return {slot, image:slot.querySelector(".project-visual img"), title:document.getElementById(`project-title-${project.visual}`)};
    },
    onJump(project,target) {
      playWoosh(0.75);
      clearTimeout(highlightTimer.current);
      setHighlightedProject(project.visual);
      setActiveProject(projects.indexOf(project));
      revealSkillDestination(target,window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      highlightTimer.current=setTimeout(()=>setHighlightedProject(null),2600);
    },
  }), [selectedSkill,skillJumpRequest]);

  React.useEffect(() => () => clearTimeout(highlightTimer.current), []);
  React.useLayoutEffect(() => observeProjectInput(siteRef.current), []);

  function selectSkill(skill) {
    // A new skill interaction supersedes any previous native smooth jump,
    // even if its layout frame already ran and scrolling is still underway.
    if (skillJumpRequest) window.scrollTo({top:window.scrollY,left:window.scrollX,behavior:"instant"});
    setSkillJumpRequest(null);
    setSelectedSkill(skill);
  }

  function jumpToProject(event, project) {
    if (!isSkillJump(event) || !document.getElementById(`project-${project.visual}`)) return;
    event.preventDefault();
    setSkillJumpRequest({project});
    setSelectedSkill(null);
  }

  function inspectProject(project, opener, card) {
    if (openRef.current) return;
    openRef.current = true;
    playPaneCue("open");
    openerRef.current = opener;
    cardRef.current = card;
    originRectRef.current = visibleCardRect(card?.getBoundingClientRect(), window.innerWidth, window.innerHeight);
    setActiveProject(projects.indexOf(project));
    setOpenProject(project);
  }

  function closeProject() {
    if (!openRef.current) return;
    openRef.current = false;
    setOpenProject(null);
  }

  return (
    <div className="site-shell" ref={siteRef}>
      <SpatialScene activeProject={activeProject} suspended={Boolean(openProject)} />
      <nav className="side-nav" aria-label="Sections">
        {["About", "Skills", "Projects", "Contact"].map((item) => (
          <NavDot key={item} label={item} targetId={item === "Contact" ? "voxel-connect" : item.toLowerCase()} />
        ))}
      </nav>
      <main id="content">
        <section className="hero" id="about">
          {canReplay && <button type="button" className="replay-intro" onClick={onReplayIntro} aria-label="Replay D20 intro" title="Replay D20 intro"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3 36 12 36 28 20 37 4 28 4 12Z M20 3 11 15 4 28 M20 3 29 15 36 28 M11 15H29L20 33Z M4 28 20 33 36 28" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/><text x="20" y="23" fill="currentColor" fontSize="8" textAnchor="middle">20</text></svg></button>}
          <div className="hero-inner">
            <div className="hero-copy">
              <h1 className="hero-mark">{profile.mark}<span className="sr-only"> — {profile.name}</span></h1>
              <p className="discipline">{profile.tagline}</p>
              <p className="about-copy">{profile.bio}</p>
              <div className="hero-links" aria-label="Quick links">
                <a href={profile.resume} download="VedanshSomani-Resume.pdf" onClick={()=>playWoosh(0.75)}><FilePdf size={17} weight="regular" aria-hidden="true" /> Resume</a>
                <a href={profile.contact} onClick={()=>playWoosh(0.75)}><AddressBook size={17} weight="regular" aria-hidden="true" /> Contact</a>
              </div>
            </div>
            <figure className="profile-frame">
              <img src="/assets/profile.jpg" alt="Portrait of Vedansh Somani" />
            </figure>
          </div>
        </section>

        <section className="skills-section" id="skills" aria-labelledby="skills-title">
          <div className="section-heading">
            <h2 id="skills-title">Capability Map</h2>
            <p>A curated stack of the technologies, frameworks, and engineering domains I use to build real projects.</p>
          </div>
          <p className="skill-instruction">Select a numbered capability to see the projects where I applied it.</p>
          <SkillMap selectedSkill={selectedSkill} onSelect={selectSkill} onProjectJump={jumpToProject} />
        </section>

        <section className="projects-section" id="projects" aria-labelledby="projects-title">
          <div className="section-heading">
            <h2 id="projects-title">Work panels</h2>
            <p>A collection of projects that pushed me to learn new technologies, solve unfamiliar problems, and turn ideas into working systems.</p>
          </div>
          <div className="project-stack">
            {projects.map((project, index) => (
              <ProjectPanel key={project.visual} project={project} index={index} onActive={setActiveProject}
                onOpen={inspectProject} modalOpen={Boolean(openProject)} highlighted={highlightedProject === project.visual} />
            ))}
          </div>
        </section>

        <VoxelConnect />
      </main>
      {openProject && <ProjectDetails project={openProject} opener={openerRef.current} card={cardRef.current} originRect={originRectRef.current} onClose={closeProject} />}
    </div>
  );
}
