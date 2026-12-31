export const FACE_POSITIONS = {
  11: [0.4712, 2.0892],
  12: [2.7175, 1.0367],
  13: [1.1781, 2.5604],
  14: [0.0471, 0.8796],
  15: [2.4976, 1.7122],
  16: [4.9637, 1.2723],
  17: [3.7228, 1.7907],
  18: [1.4451, 1.3352],
  19: [5.1208, 2.4819],
  20: [0.0000, 0.1571],
};

export function rollSuccessFace(random = Math.random) {
  return Math.floor(random() * 10) + 11;
}

// One active roll, with cancellable timers/frames and idempotent completion.
export function createIntroRun(clock = window) {
  let finished = false, rolling = false;
  const timers=new Set(), frames=new Set();
  function cancel() {
    finished=true;
    for(const id of timers) clock.clearTimeout(id);
    for(const id of frames) clock.cancelAnimationFrame(id);
    timers.clear(); frames.clear();
  }
  return {
    begin() { if(finished||rolling)return false;rolling=true;return true; },
    active:()=>!finished,
    after(fn,ms) { if(finished)return; const id=clock.setTimeout(()=>{timers.delete(id);if(!finished)fn();},ms);timers.add(id); },
    frame(fn) { if(finished)return; const id=clock.requestAnimationFrame(now=>{frames.delete(id);if(!finished)fn(now);});frames.add(id); },
    finish(fn) { if(finished)return false;cancel();fn();return true; },
    cancel,
  };
}
export function rollBounds(width,height,dieWidth) {
  return {x:Math.max(0,(width-dieWidth)/2),y:Math.max(0,(height-dieWidth)/2)};
}
