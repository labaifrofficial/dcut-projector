import './style.css';
import {projects,contactEmail} from './projects.js';

const app=document.querySelector('#app');
app.innerHTML=`
<main id="home">
  <section id="stage" aria-label="Interactive 3D projector portfolio">
    <div id="scene" role="img" aria-label="Draggable retro projector with four continuously playing music-video film panes"></div>
    <div class="scanlines" aria-hidden="true"></div>
    <a class="wordmark" href="#/" aria-label="DCUT home">DCUT<span>®</span></a>
    <div class="scene-edition">INDEPENDENT VISION<br><span>IN EVERY FRAME.</span></div>
    <p id="loading" role="status">Loading the film room…</p>
    <button id="playback-notice" hidden>Play the film previews</button>
    <div class="menu-shade" aria-hidden="true"></div>
    <nav id="pane-menu" class="pane-menu" aria-label="Selected film menu" hidden>
      <div class="menu-meta"><span id="menu-reel">FILM 01 / 04</span><button id="menu-close" aria-label="Close film menu">CLOSE</button></div>
      <p class="menu-artist">FENIX DARKO</p><h1 id="menu-title">FAKE HANDSHAKES</h1>
      <div class="menu-links">
        <a id="menu-watch" href="#/work/fake-handshakes">WATCH VIDEO</a>
        <a href="#/work">VIDEOS</a>
        <a href="#/studio">ABOUT</a>
        <a href="#/contact">CONTACT</a>
      </div>
    </nav>
    <div class="scene-hud">
      <div class="frame-selector"><span class="hud-label">SELECT A FRAME</span><div class="frame-buttons">${projects.map((p,i)=>`<button data-pane="${i}" aria-label="Open film menu for ${p.title}" aria-controls="pane-menu" aria-expanded="false">0${i+1}</button>`).join('')}</div></div>
      <p class="drag-hint">DRAG TO ROTATE<br><span>HOVER A FRAME TO EXPLORE</span></p>
      <div class="view-controls"><button id="reset" aria-label="Reset projector view">RESET</button><button id="spin" aria-label="Spin projector 360 degrees">SPIN 360°</button></div>
    </div>
  </section>
</main>
<main id="page" hidden tabindex="-1"></main>`;

const home=document.querySelector('#home'),page=document.querySelector('#page'),menu=document.querySelector('#pane-menu');
let sceneApi,selected=-1,closeTimer,lastLayout,hoverOrigin=null;
const paneButtons=[...document.querySelectorAll('[data-pane]')];
function positionMenu(layout){
  lastLayout=layout;
  if(!layout||menu.hidden||innerWidth<=760)return;
  const width=menu.offsetWidth,height=menu.offsetHeight;
  const left=Math.max(28,Math.min(innerWidth-width-32,layout.right+50));
  const top=Math.max(90,Math.min(innerHeight-height-105,layout.cy-30));
  menu.style.left=`${left}px`;menu.style.top=`${top}px`;
}
function keepMenu(){clearTimeout(closeTimer);}
function openMenu(i,activation){
  if(i<0||i>=projects.length||home.hidden)return;
  keepMenu();const p=projects[i],changed=selected!==i,wasHidden=menu.hidden;selected=i;
  if(!activation?.hover)hoverOrigin=null;
  else if(changed||wasHidden)hoverOrigin={x:activation.x,y:activation.y};
  document.querySelector('#menu-reel').textContent=`FILM 0${i+1} / 04`;
  document.querySelector('#menu-title').textContent=p.title;
  document.querySelector('#menu-watch').href=`#/work/${p.slug}`;
  menu.hidden=false;document.body.classList.add('menu-open');
  paneButtons.forEach((b,n)=>{b.setAttribute('aria-expanded',String(n===i));b.classList.toggle('selected',n===i);});
  if(changed){menu.classList.remove('entering');requestAnimationFrame(()=>menu.classList.add('entering'));}
  positionMenu(lastLayout);
}
function closeMenu(){
  keepMenu();hoverOrigin=null;selected=-1;menu.hidden=true;document.body.classList.remove('menu-open');
  paneButtons.forEach(b=>{b.setAttribute('aria-expanded','false');b.classList.remove('selected');});sceneApi?.clearSelection();
}
function scheduleClose(){if(innerWidth<=760)return;keepMenu();closeTimer=setTimeout(()=>{if(!menu.matches(':hover,:focus-within'))closeMenu();},450);}
// Do not let a newly appearing hover menu catch the same click as the pane.
menu.addEventListener('click',e=>{
  if(e.detail&&hoverOrigin&&e.target.closest('.menu-links a')&&Math.hypot(e.clientX-hoverOrigin.x,e.clientY-hoverOrigin.y)<12){e.preventDefault();hoverOrigin=null;}
},true);
document.addEventListener('pointermove',e=>{if(hoverOrigin&&Math.hypot(e.clientX-hoverOrigin.x,e.clientY-hoverOrigin.y)>12)hoverOrigin=null;});
menu.addEventListener('pointerenter',keepMenu);menu.addEventListener('pointerleave',scheduleClose);menu.addEventListener('focusin',keepMenu);
menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))scheduleClose();});
document.querySelector('#menu-close').onclick=()=>{closeMenu();document.querySelector('#reset').focus();};
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){const focused=menu.contains(document.activeElement)||paneButtons.includes(document.activeElement);closeMenu();if(focused&&!home.hidden)document.querySelector('#reset').focus();}
});
paneButtons.forEach((b,i)=>{
  const select=()=>{sceneApi?.preview(i);openMenu(i);};
  b.addEventListener('pointerenter',select);b.addEventListener('focus',select);b.addEventListener('click',select);
  b.addEventListener('pointerleave',scheduleClose);
  b.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();paneButtons[(i+(e.key==='ArrowRight'?1:projects.length-1))%projects.length].focus();
    }
    if(e.key==='ArrowDown'){e.preventDefault();document.querySelector('#menu-watch').focus();}
  });
});
window.addEventListener('resize',()=>{keepMenu();positionMenu(lastLayout);});
function route(){
  closeMenu();const path=location.hash.slice(1)||'/';home.hidden=path!=='/';page.hidden=path==='/';
  document.body.classList.toggle('viewing-page',path!=='/');
  if(path==='/'){document.title='DCUT — The film room';page.innerHTML='';sceneApi?.resize();sceneApi?.resume();return;}
  sceneApi?.pause();
  const p=projects.find(p=>path===`/work/${p.slug}`);
  const shell=`<div class="page-nav"><a class="page-logo" href="#/">DCUT®</a><a href="#/">BACK TO THE FILM ROOM</a></div>`;
  if(p)page.innerHTML=shell+`<div class="page-kicker">${p.artist} / ${p.category}</div><h1>${p.title}</h1><div class="video-player"><iframe src="https://www.youtube-nocookie.com/embed/${p.youtubeId}?autoplay=1&rel=0&playsinline=1" title="${p.artist} — ${p.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="video-meta"><span>${p.artist} · ${p.title}</span><a href="https://www.youtube.com/watch?v=${p.youtubeId}" target="_blank" rel="noopener noreferrer">WATCH ON YOUTUBE</a></div><a class="text-link" href="#/work/${projects[(projects.indexOf(p)+1)%projects.length].slug}">NEXT VIDEO</a>`;
  else if(path==='/work')page.innerHTML=shell+`<div class="page-kicker">THE FILM ROOM</div><h1>VIDEOS.</h1><div class="work-grid">${projects.map(p=>`<a href="#/work/${p.slug}"><img src="${p.poster}" alt="${p.artist} — ${p.title}"/><div><h2>${p.title}</h2><span>${p.artist}</span></div></a>`).join('')}</div>`;
  else if(path==='/studio')page.innerHTML=shell+`<div class="page-kicker">BEHIND THE PROJECTOR</div><h1>A DIFFERENT<br>POINT OF VIEW.</h1><p class="page-copy">DCUT is a space for moving images. Pick a frame, find a film, and get into the work.</p><a class="text-link" href="#/work">EXPLORE THE VIDEOS</a>`;
  else if(path==='/contact')page.innerHTML=shell+`<div class="page-kicker">THE NEXT FRAME</div><h1>LET’S MAKE<br>SOMETHING MOVE.</h1><p class="page-copy">${contactEmail?'Tell us what you have in mind.':'Contact details are coming soon.'}</p>${contactEmail?`<a class="text-link" href="mailto:${contactEmail}">${contactEmail}</a>`:''}<a class="text-link" href="#/work">EXPLORE THE VIDEOS</a>`;
  else page.innerHTML=shell+'<h1>OUT OF FRAME.</h1><a class="text-link" href="#/">BACK TO THE FILM ROOM</a>';
  document.title=p?`${p.title} — DCUT`:'DCUT — The film room';page.focus({preventScroll:true});page.scrollTop=0;
}
window.addEventListener('hashchange',route);route();
import('./scene.js').then(async({createScene})=>{
  sceneApi=await createScene(document.querySelector('#scene'),projects,{onSelect:openMenu,onLeave:scheduleClose,onLayout:positionMenu,onMotionStart:closeMenu});
  document.querySelector('#spin').onclick=()=>{closeMenu();sceneApi.spin();};
  document.querySelector('#reset').onclick=()=>{closeMenu();sceneApi.reset();};
  document.querySelector('#playback-notice').onclick=()=>sceneApi.resume();route();
}).catch(error=>{
  console.error(error);document.querySelector('#loading').innerHTML='The 3D view is unavailable. <a href="#/work">Explore the videos</a>.';
  document.querySelectorAll('.view-controls button').forEach(b=>b.disabled=true);
});
