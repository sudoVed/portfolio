import assert from 'node:assert/strict';
import {test} from 'node:test';
import {rollSuccessFace,FACE_POSITIONS,createIntroRun,rollBounds} from './introRun.js';

test('DC 11, every 11–20 outcome is reachable and maps to an original calibrated orbit',()=>{
 assert.equal(rollSuccessFace(()=>0),11);assert.equal(rollSuccessFace(()=>1-Number.EPSILON),20);
 const counts=new Map();
 for(let i=0;i<10000;i++){const n=rollSuccessFace(()=> (i+.5)/10000);counts.set(n,(counts.get(n)||0)+1);assert.ok(FACE_POSITIONS[n].every(Number.isFinite));}
 assert.deepEqual([...counts.keys()],[11,12,13,14,15,16,17,18,19,20]);assert.ok([...counts.values()].every(n=>n===1000));
});
function fake(){let id=0;const pending=new Map();const put=(fn)=>{pending.set(++id,fn);return id;};const remove=n=>pending.delete(n);return {clock:{setTimeout:put,clearTimeout:remove,requestAnimationFrame:put,cancelAnimationFrame:remove},pending,step(){const e=pending.entries().next().value;if(e){pending.delete(e[0]);e[1](16);}}};}
test('skip before load, during windup, bounce, snap or result is idempotent and cancels every callback',()=>{
 for(let stage=0;stage<6;stage++){const s=fake(),r=createIntroRun(s.clock);let completions=0,callbacks=0;
 if(stage>0){assert.equal(r.begin(),true);assert.equal(r.begin(),false);r.after(()=>{callbacks++;r.frame(()=>{callbacks++;r.frame(()=>{callbacks++;r.after(()=>{callbacks++;r.after(()=>{callbacks++;r.finish(()=>completions++);},500);},700);});});},300);}
 for(let i=1;i<stage;i++)s.step();const before=callbacks;assert.equal(r.finish(()=>completions++),true);assert.equal(r.finish(()=>completions++),false);assert.equal(r.begin(),false);assert.equal(s.pending.size,0);s.step();assert.equal(callbacks,before);assert.equal(completions,1);}
});
test('normal roll completion cancels later work without skipping and unmount invalidates pending callbacks',()=>{const s=fake(),r=createIntroRun(s.clock);let count=0;assert.equal(r.begin(),true);r.after(()=>r.frame(()=>r.finish(()=>count++)),800);s.step();s.step();assert.equal(count,1);assert.equal(r.active(),false);assert.equal(s.pending.size,0);const another=createIntroRun(s.clock);another.frame(()=> count++);another.cancel();s.step();assert.equal(count,1);});
test('responsive collision bounds use actual current die width and clamp tiny viewports',()=>{assert.deepEqual(rollBounds(1440,900,260),{x:590,y:320});assert.deepEqual(rollBounds(390,844,160),{x:115,y:342});assert.deepEqual(rollBounds(100,100,160),{x:0,y:0});});
