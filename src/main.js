import './style.css';
import {mountScreening} from './screening.js';
import {projects,panes,gallery,contactEmail} from './projects.js';

const app=document.querySelector('#app');
app.innerHTML=`
<main id="home"><section id="stage" aria-label="DCUT filmmaker portfolio">
  <div id="scene" role="img" aria-label="Retro projector with slowly turning reels, a glowing lens, and four DCUT portrait frames"></div>
  <div class="scanlines" aria-hidden="true"></div>
  <a class="wordmark" href="#/" aria-label="DCUT home">DCUT<span>®</span></a>
  <p id="loading" role="status">Loading DCUT’s film room…</p>
  <nav class="frame-navigation" aria-label="Explore DCUT">${panes.map((p,i)=>`<a class="frame-link ${i%2?'on-right':'on-left'}" data-frame="${i}" href="${p.href}" aria-label="${p.title}"><svg class="reel-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><mask id="reel-${i}"><circle cx="50" cy="50" r="47" fill="white"/><circle cx="50" cy="50" r="7" fill="black"/>${Array.from({length:5},(_,n)=>{const a=n*Math.PI*2/5;return `<circle cx="${50+27*Math.sin(a)}" cy="${50-27*Math.cos(a)}" r="12" fill="black"/>`;}).join('')}</mask></defs><circle cx="50" cy="50" r="47" fill="currentColor" mask="url(#reel-${i})"/></svg><span class="button-face" data-title="${p.title}">${p.title}</span></a>`).join('')}</nav>
</section></main><main id="page" hidden tabindex="-1"></main>`;
const home=document.querySelector('#home'),page=document.querySelector('#page');
const frameLinks=[...document.querySelectorAll('[data-frame]')];
let sceneApi;
function placeButtons(layouts){
  const margin=innerWidth<600?12:28,gap=innerWidth<600?14:32;
  const base=innerWidth<600?Math.max(22,Math.min(32,innerWidth*.06)):Math.max(28,Math.min(67,innerWidth*.044));
  // Measure every label including its reserved reel space, then fit all at one size.
  frameLinks.forEach(link=>link.style.fontSize=`${base}px`);
  const scale=Math.min(1,...layouts.map((layout,i)=>{
    const available=Math.max(1,i%2?innerWidth-margin-layout.right-gap:layout.left-gap-margin);
    return available/frameLinks[i].offsetWidth;
  }));
  frameLinks.forEach(link=>link.style.fontSize=`${base*scale}px`);
  layouts.forEach((layout,i)=>{
    const link=frameLinks[i],width=link.offsetWidth,height=link.offsetHeight;
    const x=i%2?layout.right+gap:layout.left-gap-width;
    link.style.left=`${Math.max(margin,Math.min(innerWidth-margin-width,x))}px`;
    link.style.top=`${Math.max(100,Math.min(innerHeight-height-80,layout.cy-height/2))}px`;
  });
}
function selectFrame(i){frameLinks.forEach((a,n)=>a.classList.toggle('selected',n===i));sceneApi?.select(i);}
frameLinks.forEach((a,i)=>{
  a.addEventListener('pointerenter',()=>selectFrame(i));a.addEventListener('focus',()=>selectFrame(i));
  a.addEventListener('pointerleave',()=>selectFrame(-1));a.addEventListener('blur',()=>selectFrame(-1));
});
let cleanupScreening;
function route(){
  cleanupScreening?.();cleanupScreening=undefined;
  const path=location.hash.slice(1)||'/';home.hidden=path!=='/';page.hidden=path==='/';
  selectFrame(-1);document.body.classList.toggle('viewing-page',path!=='/');
  if(path==='/'){document.title='DCUT — Filmer & Videographer';page.innerHTML='';sceneApi?.resize();return;}
  if(path==='/concepts/cinema'){document.title='Screening Room — DCUT';cleanupScreening=mountScreening(page);return;}
  if(path==='/concepts'){page.innerHTML='<div class="page-nav"><a class="page-logo" href="#/">DCUT®</a><a href="#/work">ALL MUSIC VIDEOS</a></div><h1>SCREENING LAB.</h1><a class="text-link" href="#/concepts/cinema">C.1 — SCREENING ROOM</a>';page.focus();page.scrollTop=0;return;}
  const p=projects.find(p=>path===`/work/${p.slug}`);
  const shell=`<div class="page-nav"><a class="page-logo" href="#/">DCUT®</a><a href="#/">BACK TO THE FILM ROOM</a></div>`;
  if(p)page.innerHTML=shell+`<div class="page-kicker">DCUT / MUSIC VIDEOS</div><h1>${p.title}</h1><div class="video-player"><iframe src="https://www.youtube-nocookie.com/embed/${p.youtubeId}?autoplay=1&rel=0&playsinline=1" title="${p.title} — ${p.artist}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="video-meta"><span>Featuring ${p.artist}</span><a href="https://www.youtube.com/watch?v=${p.youtubeId}" target="_blank" rel="noopener noreferrer">WATCH ON YOUTUBE</a></div><a class="text-link" href="#/work">ALL MUSIC VIDEOS</a>`;
  else if(path==='/work')page.innerHTML=shell+`<div class="page-kicker">DCUT / SELECTED WORK</div><h1>MUSIC VIDEOS.</h1><a class="text-link" href="#/concepts">EXPLORE DESIGN CONCEPTS ↗</a><div class="work-grid">${projects.map(p=>`<a href="#/work/${p.slug}"><img src="${p.poster}" alt="${p.title} music video"/><div><h2>${p.title}</h2><span>Featuring ${p.artist}</span></div></a>`).join('')}</div>`;
  else if(path==='/studio')page.innerHTML=shell+`<div class="page-kicker">THE PERSON BEHIND THE LENS</div><h1>WHO’S DCUT?</h1><p class="page-copy">DCUT is a filmer and videographer. This is his space for the people, performances, and stories he captures.</p><p class="page-copy">From the shoot to the final frame.</p><a class="text-link" href="#/work">EXPLORE THE WORK</a>`;
  else if(path==='/gallery')page.innerHTML=shell+`<div class="page-kicker">DCUT / IN FOCUS</div><h1>GALLERY.</h1><div class="portrait-grid">${gallery.map(p=>`<img src="${p.image}" alt="${p.alt}" loading="lazy"/>`).join('')}</div>`;
  else if(path==='/next'||path==='/contact')page.innerHTML=shell+`<div class="page-kicker">DCUT / THE NEXT FRAME</div><h1>WHAT’S NEXT?</h1><p class="page-copy">For upcoming work and collaborations, get in touch with DCUT.</p>${contactEmail?`<a class="text-link" href="mailto:${contactEmail}">${contactEmail}</a>`:'<p class="contact-note">Contact details coming soon.</p>'}<a class="text-link" href="#/work">EXPLORE THE WORK</a>`;
  else page.innerHTML=shell+'<h1>OUT OF FRAME.</h1><a class="text-link" href="#/">BACK TO DCUT</a>';
  document.title=p?`${p.title} — DCUT`:'DCUT — Filmer & Videographer';page.focus({preventScroll:true});page.scrollTop=0;
}
window.addEventListener('hashchange',route);route();
import('./scene.js').then(async({createScene})=>{
  sceneApi=await createScene(document.querySelector('#scene'),panes,{onSelect:selectFrame,onLeave:()=>selectFrame(-1),onLayouts:placeButtons,onMotionStart:()=>selectFrame(-1)});
  route();
}).catch(error=>{
  console.error(error);document.querySelector('#loading').innerHTML='The 3D view is unavailable. <a href="#/studio">Meet DCUT</a>.';
});
