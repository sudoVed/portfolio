import React from "react";
import { FastForward } from "@phosphor-icons/react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import {
  playIntroCue, playWoosh, playWoosh2, playWall, getIntroCueEpoch, stopIntroCues,
  startBg, stopAllAudio, primeAudio,
  hoverSrc, successSrc,
} from "../audio";
import { DieScene } from "./DieScene";
import { FACE_POSITIONS, rollSuccessFace, createIntroRun, rollBounds } from "../introRun";


export function Intro({ onComplete }) {
  const rootRef = React.useRef(null);
  const dieRef = React.useRef(null);
  const runRef = React.useRef(null);
  if (!runRef.current) runRef.current = createIntroRun();
  const run = runRef.current;
  const completeRef = React.useRef(onComplete);
  completeRef.current = onComplete;
  const autoRotateStartRef = React.useRef(null);
  const rollCueEpoch = React.useRef(null);
  // If visibility/focus changes during a roll, its remaining visual events
  // can finish but their old soundtrack must not resume on return.
  const currentRollCue = () => run.active() && rollCueEpoch.current === getIntroCueEpoch();
  const [phase, setPhase] = React.useState("die");
  const [ready, setReady] = React.useState(false);
  const [rolledFaceNum, setRolledFaceNum] = React.useState(null);
  const reducedMotion = useReducedMotion();
  React.useEffect(() => () => { run.cancel(); stopIntroCues(); }, [run]);
  React.useEffect(() => {
    if (reducedMotion) run.finish(() => completeRef.current());
  }, [run, reducedMotion]);

  React.useEffect(() => {
    if (phase !== "success" || !run.active()) return;
    playIntroCue(successSrc, 0.6, 0, currentRollCue);
    run.after(() => {
      startBg();
      rootRef.current?.classList.add("intro-exiting");
      run.after(() => run.finish(() => completeRef.current()), 500);
    }, 1800);
  }, [phase, run]);

  const roll = React.useCallback(() => {
    if (!ready || phase !== "die") return;
    const { viewer, wrapper } = dieRef.current ?? {};
    if (!viewer || !wrapper || !run.begin()) return;
    rollCueEpoch.current = getIntroCueEpoch();
    let offby = 0.0;
    if (autoRotateStartRef.current !== null) {
      const elapsed = (performance.now() - autoRotateStartRef.current) / 1000;
      offby = (elapsed * 40) % 360;
    }
    primeAudio("background");
    const face = rollSuccessFace();
    setRolledFaceNum(face);
    setPhase("winding");

    const WINDUP_RPS = 360;
    const windupdistance = (offby <= 180)? offby+360: offby;
    const windupMs = Math.round((windupdistance / WINDUP_RPS) * 1000);
    viewer.setAttribute("auto-rotate", "");
    viewer.setAttribute("rotation-per-second", `${-WINDUP_RPS}deg`);

    run.after(() => {
      viewer.removeAttribute("auto-rotate");
      setPhase("rolling");
      playWoosh2(0.25, currentRollCue);

      const initOrbit = viewer.getCameraOrbit();
      const twoPI = Math.PI * 2;
      const snapTheta = ((initOrbit.theta % twoPI) + twoPI) % twoPI;
      let spinTheta = snapTheta;
      const spinPhi = initOrbit.phi;
      const SPIN_RATE = (720 * Math.PI) / 180;

      const W = window.innerWidth;
      const H = window.innerHeight;

      let vx = (Math.random() > 0.5 ? 1 : -1) * (W * 2.0 + Math.random() * W * 0.6);
      let vy = (Math.random() > 0.5 ? 1 : -1) * (H * 1.5 + Math.random() * H * 0.5);
      let px = 0, py = 0;
      const BOUNCE_DUR = 2400;
      const bounceStart = performance.now();
      let prevTime = bounceStart;

      const bounceStep = (now) => {

        const elapsed = now - bounceStart;
        const dt = Math.min((now - prevTime) / 1000, 0.033);
        prevTime = now;
        vx *= Math.pow(0.99, dt * 60);
        vy *= Math.pow(0.99, dt * 60);
        px += vx * dt;
        py += vy * dt;
        const {x: MAX_X, y: MAX_Y} = rollBounds(window.innerWidth, window.innerHeight, viewer.offsetWidth);
        let hitWall = false;
        if (px > MAX_X)  { px = MAX_X;  vx = -Math.abs(vx) * 0.85; vy += (Math.random() - 0.5) * Math.abs(vx) * 0.4; hitWall = true; }
        if (px < -MAX_X) { px = -MAX_X; vx =  Math.abs(vx) * 0.85; vy += (Math.random() - 0.5) * Math.abs(vx) * 0.4; hitWall = true; }
        if (py > MAX_Y)  { py = MAX_Y;  vy = -Math.abs(vy) * 0.85; vx += (Math.random() - 0.5) * Math.abs(vy) * 0.4; hitWall = true; }
        if (py < -MAX_Y) { py = -MAX_Y; vy =  Math.abs(vy) * 0.85; vx += (Math.random() - 0.5) * Math.abs(vy) * 0.4; hitWall = true; }
        if (hitWall) playWall(currentRollCue);
        wrapper.style.transform = `translate(${px}px, ${py}px)`;
        spinTheta += SPIN_RATE * dt;
        viewer.setAttribute("camera-orbit", `${spinTheta}rad ${spinPhi}rad 110%`);
        if (elapsed < BOUNCE_DUR) run.frame(bounceStep);
        else snapToFace();
      };
      run.frame(bounceStep);

      function snapToFace() {
        const startRadius = viewer.getCameraOrbit().radius;
        const rawTheta = spinTheta;
        const [ft, fp] = FACE_POSITIONS[face];
        const twoPI = Math.PI * 2;
        const norm = ((rawTheta % twoPI) + twoPI) % twoPI;
        let diff = ((ft - norm) % twoPI + twoPI) % twoPI;
        if (diff > Math.PI) diff -= twoPI;
        const SNAP_DUR = 2500;
        const targetTheta = rawTheta + diff + 2 * twoPI;
        const startTheta = rawTheta, startPhi = spinPhi;
        const dist = targetTheta - startTheta;
        const v0 = Math.min(SPIN_RATE * (SNAP_DUR / 1000) / dist, 3.0);
        const snapStart = performance.now();
        let snapPrevTime = snapStart;

        const snapStep = (now) => {

          const t = Math.min((now - snapStart) / SNAP_DUR, 1);
          const dt = Math.min((now - snapPrevTime) / 1000, 0.033);
          snapPrevTime = now;

          vx *= Math.pow(0.97, dt * 60);
          vy *= Math.pow(0.97, dt * 60);
          px += vx * dt;
          py += vy * dt;
          const {x: MAX_X, y: MAX_Y} = rollBounds(window.innerWidth, window.innerHeight, viewer.offsetWidth);
          let hitWallSnap = false;
          if (px > MAX_X)  { px = MAX_X;  vx = -Math.abs(vx) * 0.85; vy += (Math.random() - 0.5) * Math.abs(vx) * 0.4; hitWallSnap = true; }
          if (px < -MAX_X) { px = -MAX_X; vx =  Math.abs(vx) * 0.85; vy += (Math.random() - 0.5) * Math.abs(vx) * 0.4; hitWallSnap = true; }
          if (py > MAX_Y)  { py = MAX_Y;  vy = -Math.abs(vy) * 0.85; vx += (Math.random() - 0.5) * Math.abs(vy) * 0.4; hitWallSnap = true; }
          if (py < -MAX_Y) { py = -MAX_Y; vy =  Math.abs(vy) * 0.85; vx += (Math.random() - 0.5) * Math.abs(vy) * 0.4; hitWallSnap = true; }
          if (hitWallSnap) playWall(currentRollCue);
          wrapper.style.transform = `translate(${px}px, ${py}px)`;

          const ease = (v0 - 2) * t * t * t + (3 - 2 * v0) * t * t + v0 * t;
          viewer.setAttribute(
            "camera-orbit",
            `${startTheta + dist * ease}rad ${startPhi + (fp - startPhi) * ease}rad ${startRadius}m`
          );

          if (t < 1) {
            run.frame(snapStep);
          } else {
            viewer.setAttribute("camera-orbit", `${targetTheta}rad ${fp}rad ${startRadius}m`);
            run.after(() => setPhase("success"), 700);
          }
        };
        run.frame(snapStep);
      }
    }, windupMs);
  }, [ready, phase, run]);

  // Keep a stable ref so the keydown effect never needs to re-subscribe when roll/phase change
  const rollRef = React.useRef(roll);
  rollRef.current = roll;

  React.useEffect(() => {
    const keyHandler = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (document.activeElement?.classList.contains("skip-intro")) return;
        event.preventDefault();
        rollRef.current();
      }
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
  }, []);

  return (
    <section className="intro" ref={rootRef} aria-label="Portfolio intro">
      <button type="button" className="skip-intro" onClick={() => run.finish(() => { stopIntroCues(); stopAllAudio(); playWoosh(0.75); startBg(); completeRef.current(); })} onMouseEnter={() => playIntroCue(hoverSrc, 0.35)} aria-label="Skip to portfolio">
        <FastForward size={15} weight="bold" />
        <span className="skip-label">Portfolio</span>
      </button>
      {/* react-doctor-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events */}
      <div
        className={`intro-die die-active${phase === "die" && ready ? " die-clickable" : ""}`}
        onClick={phase === "die" && ready ? () => { roll(); } : undefined}
      >
        {/* react-doctor-disable-next-line react-doctor/rendering-hydration-mismatch-time */}
        <DieScene onReady={() => { if (run.active()) { setReady(true); autoRotateStartRef.current = performance.now(); } }} dieRef={dieRef} />
        {(phase === "die" || phase === "winding" || phase === "rolling") && ready && (
          <button
            type="button"
            className="roll-button"
            disabled={phase !== "die"}
            onClick={phase === "die" ? (e) => { e.stopPropagation(); roll(); } : undefined}
            onMouseEnter={phase === "die" ? () => playIntroCue(hoverSrc, 0.35) : undefined}
          >
            {phase === "die" ? "Roll for Perception" : "Rolling DC 11"}
          </button>
        )}
        {phase === "success" && rolledFaceNum !== null && (
          <p className="success-label" role="status">
            <span className="roll-result">{rolledFaceNum}</span>
            {rolledFaceNum === 20 ? "Critical Success" : "Success"}
          </p>
        )}
      </div>
    </section>
  );
}
