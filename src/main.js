import './style.css';
import { projects, contactEmail } from './projects.js';

const app = document.querySelector('#app');
app.innerHTML = `
<header><a class="wordmark" href="#/" aria-label="DCUT home">DCUT<span>®</span></a><nav aria-label="Main navigation"><a href="#/work">Work</a><a href="#/studio">Studio</a><a href="#/contact">Let’s talk <span class="nav-mark">✳</span></a></nav></header>
<main id="home"><div class="intro"><div class="eyebrow">INDEPENDENT VISION. IN EVERY FRAME.</div><h1>Made to<br><span>move you.</span></h1><p>A projector. A little imagination.<br>A whole different point of view.</p></div>
<section id="stage" aria-label="Interactive 3D projector portfolio"><div class="stage-caption"><span>THE DCUT PROJECTOR</span><span>INTERACTIVE PORTFOLIO CONCEPT</span></div><div id="scene" role="img" aria-label="Retro game-style cinema projector feeding a vertical ribbon with four playable video frames"></div><p id="loading" role="status">Loading the projector…</p><div id="hover-label" hidden></div><div class="scene-controls"><span class="drag-hint">⤧ &nbsp; Drag the projector · Hover or tap a film frame</span><div><button id="reset" aria-label="Reset projector view">Reset view</button><button id="spin" aria-label="Spin projector 360 degrees">↻ &nbsp; Spin 360°</button></div></div></section>
<section class="film-index" aria-label="Projects"><div class="index-heading"><span>ON THE ROLL</span><span>4 ORIGINAL SAMPLE STUDIES</span></div><div class="project-links">${projects.map((p,i)=>`<a href="#/work/${p.slug}" data-preview="${i}"><span class="project-number">0${i+1}</span><span>${p.title}</span><span class="project-type">${p.category}</span><span class="play-symbol">▶</span></a>`).join('')}</div></section>
<div class="bottom-line"><span>ROLL THE FILM. FIND YOUR FRAME.</span><span>DESIGN EXPLORATION / LOCAL PROTOTYPE</span></div></main>
<main id="page" hidden tabindex="-1"></main><footer><a href="#/">DCUT®</a><span>EVERY FRAME HAS A FEELING.</span><a href="#/work">Explore the work</a></footer>`;
const home=document.querySelector('#home'), page=document.querySelector('#page');
let sceneApi;
function route(){
  sceneApi?.pause();
  const path=location.hash.slice(1)||'/';
  home.hidden=path!=='/'; page.hidden=path==='/';
  document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash===location.hash));
  if(path==='/'){document.title='DCUT — In motion.';page.innerHTML='';sceneApi?.resize();return;}
  const p=projects.find(p=>path===`/work/${p.slug}`);
  if(p) page.innerHTML=`<a class="back" href="#/work">All work</a><div class="page-kicker">${p.category} / SAMPLE MEDIA</div><h1>${p.title}</h1><video class="full-video" src="${p.video}" poster="${p.poster}" controls playsinline preload="metadata"></video><p class="page-copy">${p.description}</p><a class="text-link" href="#/work/${projects[(projects.indexOf(p)+1)%projects.length].slug}">Next study</a>`;
  else if(path==='/work') page.innerHTML=`<div class="page-kicker">THE FILM ROOM</div><h1>Selected<br>motion.</h1><p class="page-copy">Four original sample studies. A space for your next body of work.</p><div class="work-grid">${projects.map(p=>`<a href="#/work/${p.slug}"><img src="${p.poster}" alt="${p.title} abstract motion study"/><div><h2>${p.title}</h2><span>PLAY STUDY</span></div></a>`).join('')}</div>`;
  else if(path==='/studio') page.innerHTML=`<div class="page-kicker">BEHIND THE CAMERA</div><h1>A different<br>point of view.</h1><p class="page-copy">An interactive portfolio concept for DCUT. A retro film projector, a ribbon of moving images, and a new way to explore the work.</p><div class="studio-note">This is the first design exploration. Studio story, services, credits, and client work will be added with the client’s approved content.</div><a class="text-link" href="#/contact">Start a conversation</a>`;
  else if(path==='/contact') page.innerHTML=`<div class="page-kicker">THE NEXT FRAME</div><h1>Let’s make<br>something move.</h1><p class="page-copy">${contactEmail?'Tell us what you have in mind.':'Client contact details are coming soon.'}</p>${contactEmail?`<a class="text-link" href="mailto:${contactEmail}">${contactEmail}</a>`:'<div class="studio-note">Contact is not connected in this prototype.</div>'}<a class="back" href="#/work">Explore the work</a>`;
  else page.innerHTML='<h1>Out of frame.</h1><a class="text-link" href="#/">Back to the projector</a>';
  document.title=p?`${p.title} — DCUT`:'DCUT — In motion.';
  page.focus({preventScroll:true}); window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
import('./scene.js').then(async({createScene})=>{
  sceneApi=await createScene(document.querySelector('#scene'), projects);
  document.querySelector('#spin').onclick=()=>sceneApi.spin();
  document.querySelector('#reset').onclick=()=>sceneApi.reset();
  document.querySelectorAll('[data-preview]').forEach(a=>{
    const preview=()=>sceneApi.preview(Number(a.dataset.preview));
    a.addEventListener('mouseenter',preview);a.addEventListener('focus',preview);
    a.addEventListener('mouseleave',()=>sceneApi.pause());a.addEventListener('blur',()=>sceneApi.pause());
  });
  route();
}).catch(error=>{
  console.error(error);document.querySelector('#loading').textContent='The 3D view is unavailable. Explore every project below.';
  document.querySelectorAll('.scene-controls button').forEach(b=>b.disabled=true);
});
