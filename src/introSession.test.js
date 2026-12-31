import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {shouldShowIntro,rememberIntro,INTRO_SESSION_KEY,prepareDieAssets} from './introSession.js';
import {staticPortfolio,portfolioMetadata,introHead,bootHead,injectPortfolioHtml} from '../scripts/portfolio-html.js';
import {projects} from './data.js';
test('first visit intro, reload skip, new tab independent, reduced motion bypass and blocked storage safe',()=>{const map=new Map();const store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};assert.equal(shouldShowIntro(false,store),true);assert.equal(shouldShowIntro(true,store),false);rememberIntro(store);assert.equal(shouldShowIntro(false,store),false);assert.equal(map.get(INTRO_SESSION_KEY),'1');assert.equal(shouldShowIntro(false,{getItem:()=>null}),true);assert.equal(shouldShowIntro(false,{getItem:()=>{throw Error()}}),true);assert.doesNotThrow(()=>rememberIntro({setItem:()=>{throw Error()}}));});
test('explicit replay prepares model resources once, even after multiple replays',()=>{const nodes=[];const doc={getElementById:id=>nodes.find(n=>n.id===id),createElement:tag=>({tag}),head:{append:n=>nodes.push(n)}};prepareDieAssets(doc);prepareDieAssets(doc);assert.equal(nodes.length,2);assert.equal(nodes[0].href,'/assets/d20.glb');assert.equal(nodes[1].type,'module');});
test('static HTML includes all real projects, limitations, links and confirmed profile while matching metadata and intro gating',()=>{const h=staticPortfolio();for(const p of projects){assert.ok(h.includes(p.title));assert.ok(h.includes(p.href));assert.ok(h.includes('Scope and limitations'));}assert.ok(h.includes('Vedansh Somani'));assert.ok(h.includes('2027'));assert.ok(h.includes('/assets/resume.pdf'));assert.ok(portfolioMetadata().includes('https://vhades.dpdns.org/assets/social-card.jpg'));assert.ok(portfolioMetadata().includes('summary_large_image'));assert.ok(portfolioMetadata().includes("<title>Vedansh Somani | Portfolio</title>"));assert.ok(portfolioMetadata().includes("AI Systems, Applied ML &amp; Robotics"));assert.ok(introHead().includes(INTRO_SESSION_KEY));});


test('actual generated head script emits zero intro network elements on repeat or reduced-motion visits',()=>{
 const code=introHead().match(/<script>([\s\S]+)<\/script>/)[1];
 function run({seen=false,reduced=false,blocked=false}={}){
  const nodes=[];const ctx={sessionStorage:{getItem:()=>{if(blocked)throw Error('blocked');return seen?'1':null}},matchMedia:()=>({matches:reduced}),document:{createElement:tag=>({tag}),head:{append:n=>nodes.push(n)}}};
  runInNewContext(code,ctx);return nodes;
 }
 assert.equal(run({seen:true}).length,0);assert.equal(run({reduced:true}).length,0);assert.equal(run({blocked:true,reduced:true}).length,0);
 const first=run();assert.equal(first.length,2);assert.equal(first[0].href,'/assets/d20.glb');assert.equal(first[1].id,'intro-model-viewer');
});


test('early boot script hides fallback before body paint and selects intro/repeat/reduced splash',()=>{
  const code=bootHead().match(/<script>([\s\S]+)<\/script>/)[1];
  function setup({seen=false,reduced=false}={}){
    const classes=new Set(),attrs=new Map(),removed=[],listeners=new Map();let timeout;
    const win={addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
    const ctx={window:win,sessionStorage:{getItem:()=>seen?'1':null},matchMedia:()=>({matches:reduced}),document:{documentElement:{classList:{add:s=>classes.add(s),remove:s=>classes.delete(s)},setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)},getElementById:id=>({remove:()=>removed.push(id)})},setTimeout:(fn,ms)=>{assert.equal(ms,12000);timeout=fn;return 42},clearTimeout:()=>{timeout=null;}};
    runInNewContext(code,ctx);return {win,classes,attrs,removed,listeners,expire:()=>timeout?.()};
  }
  for(const params of [{},{seen:true},{reduced:true}]){const s=setup(params);assert.ok(s.classes.has('portfolio-booting'));assert.equal(s.attrs.get('data-boot-view'),params.seen||params.reduced?'portfolio':'intro');assert.deepEqual(s.removed,[]);s.win.__finishPortfolioBoot();assert.ok(!s.classes.has('portfolio-booting'));assert.deepEqual(s.removed,['portfolio-fallback','portfolio-loading']);s.expire();assert.equal(s.removed.length,2);}
  const slow=setup();slow.expire();assert.ok(!slow.classes.has('portfolio-booting'));assert.deepEqual(slow.removed,[],'fallback survives timeout');slow.win.__finishPortfolioBoot();assert.deepEqual(slow.removed,['portfolio-fallback','portfolio-loading']);
  const failed=setup();failed.listeners.get('error')({target:{tagName:'SCRIPT',type:'module',id:'intro-model-viewer'}});assert.ok(failed.classes.has('portfolio-booting'),'die CDN failure must not mask the React skip control');failed.listeners.get('error')({target:{tagName:'SCRIPT',type:'module',id:''}});assert.ok(!failed.classes.has('portfolio-booting'));assert.deepEqual(failed.removed,[],'fallback survives failed entry');
});

test('HTML fallback remains semantic, visible without JS, and boot instructions precede body',()=>{
 const html=injectPortfolioHtml('<html><head><!--portfolio-metadata--></head><body><div id="root"></div><div id="portfolio-fallback"><!--portfolio-static--></div><div id="portfolio-loading" hidden></div></body></html>');
 assert.ok(html.indexOf("classList.add('portfolio-booting')")<html.indexOf('<body>'));
 assert.ok(html.includes('html.portfolio-booting #portfolio-fallback{display:none}'));
 assert.ok(html.includes('<div id="portfolio-fallback"><main class="portfolio-static"'));
 assert.ok(!html.includes('<html class="portfolio-booting"'));
 assert.equal((html.match(/<article>/g)||[]).length,6);
});
