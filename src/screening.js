import './screening.css';
import {projects} from './projects.js';

const number=n=>String(n+1).padStart(2,'0');
export function mountScreening(page){
  page.classList.add('screening-page');
  page.innerHTML='<header class="screening-header"><a class="screening-logo" href="#/">DCUT®</a><a href="#/work">ALL MUSIC VIDEOS</a><a href="#/">EXIT ↗</a></header><div class="screening-scroll" tabindex="0" aria-label="Music video screenings">'+projects.map((p,i)=>'<section class="screening-film" aria-label="'+p.title+'"><video muted loop playsinline preload="none" poster="'+p.poster+'" data-src="'+p.video+'" aria-hidden="true"></video><div class="screening-shade"></div><div class="screening-info"><span class="screening-kicker">DCUT / SELECTED WORK / '+number(i)+'</span><h1>'+p.title+'</h1><p>'+p.artist+'</p><a class="screening-watch" href="#/work/'+p.slug+'">▶ &nbsp; WATCH FILM</a></div></section>').join('')+'</div><footer class="screening-controls"><button type="button" aria-label="Previous film">↑</button><div class="screening-index" aria-label="Choose film">'+projects.map((p,i)=>'<button type="button" aria-label="'+p.title+'">'+number(i)+'</button>').join('')+'</div><button type="button" aria-label="Next film">↓</button><button type="button" class="screening-motion" aria-label="Pause motion">Ⅱ</button></footer>';
  const scroller=page.querySelector('.screening-scroll'), films=[...scroller.children], videos=films.map(f=>f.querySelector('video')), buttons=[...page.querySelectorAll('.screening-index button')], controls=page.querySelector('.screening-controls'), motion=page.querySelector('.screening-motion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let active=-1, paused=preference.matches;
  function playback(){
    videos.forEach((v,i)=>{if(i===active&&!paused&&!document.hidden){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{});}else v.pause();});
    motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-label',paused?'Play motion':'Pause motion');
  }
  function select(i){if(i===active)return;active=i;buttons.forEach((b,j)=>{b.classList.toggle('active',i===j);if(i===j)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});playback();}
  function go(i){films[Math.max(0,Math.min(films.length-1,i))].scrollIntoView({block:'start',behavior:preference.matches?'instant':'smooth'});}
  buttons.forEach((b,i)=>b.onclick=()=>go(i));
  controls.firstElementChild.onclick=()=>go(active-1);
  controls.children[2].onclick=()=>go(active+1);
  motion.onclick=()=>{paused=!paused;playback();};
  function onScroll(){let closest=0;films.forEach((f,i)=>{if(Math.abs(f.offsetTop-scroller.scrollTop)<Math.abs(films[closest].offsetTop-scroller.scrollTop))closest=i;});select(closest);}
  function onKey(e){if(e.target.closest('a,button'))return;if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?films.length-1:active+(['ArrowDown','PageDown'].includes(e.key)?1:-1));}}
  scroller.addEventListener('scroll',onScroll,{passive:true});page.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',playback);
  select(0);page.focus({preventScroll:true});
  return ()=>{videos.forEach(v=>{v.pause();v.removeAttribute('src');v.load();});page.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',playback);page.classList.remove('screening-page');};
}
