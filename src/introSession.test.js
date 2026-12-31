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


test('boot gate selects intro/repeat/reduced splash; parser-hidden fallback stays hidden until actual failure',()=>{
  const code=bootHead().match(/<script>([\s\S]+)<\/script>/)[1];
  function setup({seen=false,reduced=false,blockedStorage=false}={}){
    const classes=new Set(),attrs=new Map(),removed=[],listeners=new Map();let timeout;
    const fallback={hidden:true,remove:()=>removed.push('portfolio-fallback')};
    const loader={hidden:true,remove:()=>removed.push('portfolio-loading')};
    const win={addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
    const ctx={window:win,sessionStorage:{getItem:()=>{if(blockedStorage)throw Error('blocked');return seen?'1':null}},matchMedia:()=>({matches:reduced}),document:{documentElement:{classList:{add:s=>classes.add(s),remove:s=>classes.delete(s)},setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)},getElementById:id=>id==='portfolio-fallback'?fallback:loader},setTimeout:(fn,ms)=>{assert.equal(ms,12000);timeout=fn;return 42},clearTimeout:()=>{timeout=null;}};
    runInNewContext(code,ctx);return {win,classes,attrs,removed,listeners,fallback,expire:()=>timeout?.()};
  }
  for(const params of [{},{seen:true},{reduced:true},{blockedStorage:true}]){const s=setup(params);assert.ok(s.classes.has('portfolio-booting'));assert.equal(s.attrs.get('data-boot-view'),params.seen||params.reduced?'portfolio':'intro');assert.ok(s.fallback.hidden);assert.deepEqual(s.removed,[]);s.win.__finishPortfolioBoot();assert.ok(!s.classes.has('portfolio-booting'));assert.deepEqual(s.removed,['portfolio-fallback','portfolio-loading']);s.expire();assert.equal(s.removed.length,2);}
  const slow=setup();slow.expire();assert.ok(!slow.classes.has('portfolio-booting'));assert.equal(slow.fallback.hidden,false);assert.deepEqual(slow.removed,[],'fallback survives timeout');slow.win.__finishPortfolioBoot();assert.deepEqual(slow.removed,['portfolio-fallback','portfolio-loading']);
  const failed=setup();const module=(src,id='')=>({tagName:'SCRIPT',type:'module',id,getAttribute:()=>src});
  for(const target of [failed.win,module('https://ajax.googleapis.com/ajax/libs/model-viewer/4.2.0/model-viewer.min.js','intro-model-viewer'),module('https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092'),module('/assets/other-module.js'),{tagName:'LINK',type:'',getAttribute:()=>''}]){failed.listeners.get('error')({target});assert.ok(failed.classes.has('portfolio-booting'));assert.ok(failed.fallback.hidden);}
  failed.listeners.get('error')({target:module('./assets/portfolio-BOMEXoLs.js?boot-fail=1')});assert.ok(!failed.classes.has('portfolio-booting'));assert.equal(failed.fallback.hidden,false);assert.deepEqual(failed.removed,[],'fallback survives confirmed main entry failure');
  const dev=setup();dev.listeners.get('error')({target:module('/src/main.jsx')});assert.equal(dev.fallback.hidden,false);
});

test('HTML fallback is parser-hidden even without bootstrap, noscript immediately reveals it, and CSS-only deadline is bounded',()=>{
 const html=injectPortfolioHtml('<html><head><!--portfolio-metadata--></head><body><div id="root"></div><div id="portfolio-fallback" hidden><!--portfolio-static--></div><div id="portfolio-loading" hidden></div></body></html>');
 assert.ok(html.indexOf("classList.add('portfolio-booting')")<html.indexOf('<body>'));
 assert.ok(html.includes('<div id="portfolio-fallback" hidden><main class="portfolio-static"'));
 assert.ok(html.includes('visibility:hidden;opacity:0;pointer-events:none;animation:portfolio-fallback-deadline 0s 12s forwards'));
 assert.ok(html.includes('<noscript><style>#portfolio-fallback[hidden]{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;animation:none!important}'));
 assert.ok(!html.includes('<html class="portfolio-booting"'));
 assert.equal((html.match(/<article>/g)||[]).length,6);
});

test('static case study order matches results-first interactive layout without invented AMR measurements',()=>{const raw=staticPortfolio();const articles=raw.match(/<article>[\s\S]*?<\/article>/g);assert.equal(articles.length,6);for(let i=0;i<articles.length;i++){const article=articles[i];if(projects[i].details.metrics.length){assert.ok(article.indexOf('<h4>Measured results</h4>')<article.indexOf('<h4>Implementation</h4>'));}else assert.ok(!article.includes('<h4>Measured results</h4>'));}});
