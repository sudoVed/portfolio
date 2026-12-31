import React from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Portfolio } from "./Portfolio";
import { Intro } from "./Intro";
import { FaceMapper } from "./FaceMapper";
import { shouldShowIntro, rememberIntro, safeSessionStorage } from "../introSession";
import { startBg, stopAllAudio, primeAudio } from "../audio";

const MAPPING_MODE = false;
export function App() {
  const reducedMotion = useReducedMotion();
  const [introDone,setIntroDone] = React.useState(() => !shouldShowIntro(reducedMotion,safeSessionStorage()));
  const complete = React.useCallback(() => { rememberIntro(safeSessionStorage());setIntroDone(true); }, []);
  React.useEffect(() => { if (reducedMotion) complete(); }, [reducedMotion,complete]);
  React.useEffect(() => {
    if (!introDone) { primeAudio("intro");return undefined; }
    // A returning tab bypasses the intro; defer the track until real gesture.
    // Never attempt autoplay merely because session storage exists.
    primeAudio("portfolio");
    const start = () => { document.removeEventListener("pointerdown",start,true);document.removeEventListener("keydown",start,true);startBg(); };
    document.addEventListener("pointerdown",start,true);document.addEventListener("keydown",start,true);
    return () => { document.removeEventListener("pointerdown",start,true);document.removeEventListener("keydown",start,true); };
  },[introDone]);
  const replay = React.useCallback(() => {
    if (reducedMotion) return;
    stopAllAudio();window.scrollTo({top:0,left:0,behavior:"instant"});setIntroDone(false);
  },[reducedMotion]);
  if (MAPPING_MODE) return <FaceMapper />;
  return introDone ? <Portfolio onReplayIntro={replay} canReplay={!reducedMotion} /> : <Intro onComplete={complete} />;
}
