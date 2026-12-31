import {projects,skills} from '../src/data.js';
import {profile,portfolioPageTitle,portfolioTitle,portfolioDescription} from '../src/profile.js';
import {INTRO_SESSION_KEY} from '../src/introSession.js';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const link=(href,label)=>`<a href="${esc(href)}">${esc(label)}</a>`;
export function portfolioMetadata(){
 const photo=profile.site+'assets/social-card.jpg';
 const data=JSON.stringify({'@context':'https://schema.org','@type':'Person',name:profile.name,url:profile.site,description:portfolioDescription,jobTitle:'Robotics & AI undergraduate',sameAs:[profile.github,profile.linkedin]}).replace(/</g,'\u003c');
 return `<title>${esc(portfolioPageTitle)}</title>
<meta name="description" content="${esc(portfolioDescription)}">
<link rel="canonical" href="${profile.site}">
<meta property="og:type" content="website">
<meta property="og:url" content="${profile.site}">
<meta property="og:title" content="${esc(portfolioTitle)}">
<meta property="og:description" content="${esc(portfolioDescription)}">
<meta property="og:image" content="${photo}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Vedansh Somani, AI Systems, Applied ML, Robotics">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(portfolioTitle)}"><meta name="twitter:description" content="${esc(portfolioDescription)}"><meta name="twitter:image" content="${photo}">
<script type="application/ld+json">${data}</script>
`;
}
export function staticPortfolio(){
 const cap=skills.map(g=>`<section><h3>${esc(g.group)}</h3><p>${g.items.map(esc).join(' · ')}</p></section>`).join('');
 const work=projects.map(p=>`<article><h3>${esc(p.title)}</h3>${p.descriptor?'<p>'+esc(p.descriptor)+'</p>':''}<p>${esc(p.body)}</p><p>${p.tags.map(esc).join(' · ')}</p><p>${link(p.href,'GitHub repository')}${p.href2?' · '+link(p.href2,'Live demo'):''}</p><details><summary>Project details</summary><h4>Problem</h4><p>${esc(p.details.problem)}</p>${p.details.metrics.length?'<h4>Measured results</h4><ul>'+p.details.metrics.map(([v,l])=>'<li>'+esc(v)+' — '+esc(l)+'</li>').join('')+'</ul>':''}<h4>Implementation</h4><p>${esc(p.details.implementation)}</p><h4>How it works</h4><ol>${p.details.flow.map(step=>'<li>'+esc(step)+'</li>').join('')}</ol><h4>Evaluation</h4><p>${esc(p.details.evaluation)}</p><h4>Engineering challenges</h4><p>${esc(p.details.challenges)}</p><h4>Scope and limitations</h4><p>${esc(p.details.limits)}</p></details></article>`).join('');
 return `<main class="portfolio-static" aria-label="Vedansh Somani portfolio"><header><h1>${esc(profile.name)}</h1><p>${esc(profile.tagline)}</p><p>${esc(profile.education)}</p><p>${esc(profile.bio)}</p><nav aria-label="Quick links"><a href="${esc(profile.resume)}" download="VedanshSomani-Resume.pdf">Resume</a> · ${link(profile.contact,'Contact')}</nav></header><section><h2>Capability Map</h2>${cap}</section><section><h2>Work panels</h2>${work}</section><footer>${link(profile.contact,'Contact Vedansh')} · ${link(profile.linkedin,'LinkedIn')}</footer></main>`;
}
export function bootHead(){
  // Fallback is parser-hidden in HTML even if this inline script cannot run.
  // Only the entry script's confirmed load failure or the bounded deadline
  // reveals it. Unrelated errors (CDN model, WebGL, font etc) are not fatal.
  return `<script>(function(){var root=document.documentElement;var show=true;try{show=sessionStorage.getItem(${JSON.stringify(INTRO_SESSION_KEY)})!=='1'}catch(e){}if(matchMedia('(prefers-reduced-motion: reduce)').matches)show=false;root.classList.add('portfolio-booting');root.setAttribute('data-boot-view',show?'intro':'portfolio');var timer,done=false;function clear(){clearTimeout(timer);root.classList.remove('portfolio-booting');root.removeAttribute('data-boot-view');window.removeEventListener('error',onError,true)}function reveal(){if(done)return;clear();var f=document.getElementById('portfolio-fallback');if(f)f.hidden=false;else document.addEventListener('DOMContentLoaded',function(){if(!done){var node=document.getElementById('portfolio-fallback');if(node)node.hidden=false}},{once:true})}function onError(e){var t=e.target;if(!t||t.tagName!=='SCRIPT'||t.type!=='module')return;var src=(t.getAttribute('src')||'').split('?')[0].split('#')[0];if(src.startsWith('./'))src=src.slice(1);else if(src.startsWith('assets/'))src='/'+src;var entry=src.startsWith('/assets/portfolio-')&&src.endsWith('.js')&&src.slice('/assets/portfolio-'.length).indexOf('/')===-1;if(t.id==='portfolio-entry'||src==='/src/main.jsx'||entry)reveal()}window.addEventListener('error',onError,true);timer=setTimeout(reveal,12000);window.__finishPortfolioBoot=function(){done=true;clear();document.getElementById('portfolio-fallback')?.remove();document.getElementById('portfolio-loading')?.remove();delete window.__finishPortfolioBoot}})();</script>`;
}
export function introHead(){
  return `<script>(function(){var show=true;try{show=sessionStorage.getItem(${JSON.stringify(INTRO_SESSION_KEY)})!=='1'}catch(e){}if(matchMedia('(prefers-reduced-motion: reduce)').matches)show=false;if(!show)return;var l=document.createElement('link');l.id='intro-die-preload';l.rel='preload';l.as='fetch';l.href='/assets/d20.glb';l.crossOrigin='anonymous';document.head.append(l);var m=document.createElement('script');m.id='intro-model-viewer';m.type='module';m.src='https://ajax.googleapis.com/ajax/libs/model-viewer/4.2.0/model-viewer.min.js';document.head.append(m)})();</script>`;
}
export function staticStyle(){return '<style>.portfolio-static{max-width:60rem;margin:auto;padding:2rem;color:#f0ede6;font:16px/1.65 system-ui,sans-serif;user-select:text}.portfolio-static header,.portfolio-static article{border-bottom:1px solid #65552f;padding-bottom:1.25rem;margin-bottom:1.5rem}.portfolio-static h1,.portfolio-static h2,.portfolio-static h3{margin:.5rem 0}.portfolio-static a{color:#c9a84c;text-decoration:underline}.portfolio-static details{padding:.5rem 0}.portfolio-static summary{cursor:pointer}html{background:#0d0d0d}#portfolio-fallback,#portfolio-fallback *{user-select:text}#portfolio-fallback[hidden]{display:block;position:fixed;inset:0;z-index:10001;overflow:auto;background:#0d0d0d;visibility:hidden;opacity:0;pointer-events:none;animation:portfolio-fallback-deadline 0s 12s forwards}@keyframes portfolio-fallback-deadline{to{visibility:visible;opacity:1;pointer-events:auto}}#portfolio-loading{display:none}html.portfolio-booting #portfolio-loading{display:grid;position:fixed;inset:0;place-items:center;z-index:10000;background:#0d0d0d;color:#c9a84c;pointer-events:none}html.portfolio-booting[data-boot-view="intro"] #portfolio-loading{background:#0a0a0a}#portfolio-loading svg{width:24px;height:24px;opacity:.36}</style><noscript><style>#portfolio-fallback[hidden]{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;animation:none!important}</style></noscript>'; }
export function injectPortfolioHtml(html){
 if(!html.includes('<!--portfolio-static-->'))return html;
 return html.replace('<!--portfolio-metadata-->',portfolioMetadata()+bootHead()+introHead()+staticStyle()).replace('<!--portfolio-static-->',staticPortfolio());
}
