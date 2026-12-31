export const INTRO_SESSION_KEY = "ved-portfolio-intro-complete-v1";
export function shouldShowIntro(reducedMotion, storage) {
  if (reducedMotion) return false;
  try { return storage?.getItem(INTRO_SESSION_KEY) !== "1"; } catch { return true; }
}
export function rememberIntro(storage) {
  try { storage?.setItem(INTRO_SESSION_KEY,"1"); } catch {}
}
export function safeSessionStorage(win=window) { try { return win.sessionStorage; } catch { return null; } }
export function prepareDieAssets(doc=document) {
  if (!doc.getElementById("intro-die-preload")) {
    const preload=doc.createElement("link");preload.id="intro-die-preload";preload.rel="preload";preload.href="/assets/d20.glb";preload.as="fetch";preload.crossOrigin="anonymous";doc.head.append(preload);
  }
  if (!doc.getElementById("intro-model-viewer")) {
    const script=doc.createElement("script");script.id="intro-model-viewer";script.type="module";script.src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.2.0/model-viewer.min.js";doc.head.append(script);
  }
}
