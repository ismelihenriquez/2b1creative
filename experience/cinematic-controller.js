(function(){
'use strict';
const section=document.getElementById('studio-journey'),canvas=document.getElementById('studio-canvas'),range=document.getElementById('studio-position'),caption=document.getElementById('story-caption'),detail=document.getElementById('story-detail'),intro=document.querySelector('.studio-intro'),next=document.getElementById('studio-enter'),motion=document.getElementById('studio-motion');
const {sample,stops,follow}=window.CinematicJourney;
const viewport=section.querySelector('.studio-viewport'),work=document.getElementById('work');
const project=document.getElementById('studio-project'),note=section.querySelector('.prototype-disclosure');
const story=section.querySelector('.story-copy');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=x=>Math.min(1,Math.max(0,x));
let idleUntil=0,target=0,stamp=0;
let engine,p=0,start=0,span=1,frame=0,time=0,last=0,paused=false,visible=true,failed=false,previous=-1;
const labels=['At home  /  The idea','At home  /  Your vision','2B1 Creative  /  The studio','2B1 Creative  /  Discovery','2B1 Creative  /  The making','At home  /  Private preview','The showroom  /  Our work'];
const notes=['A sketch, a coffee, a possibility.','Your references, palette and goals become a creative brief.','Come inside our creative studio.','We explore your business and goals together.','From the first wireframe to a world you can explore.','Two consolidated revision rounds. Your approval before launch.','Explore our work on desktop and mobile.'];
function measure(){
  const top=document.querySelector('.nav').offsetHeight;
  start=section.getBoundingClientRect().top+scrollY-top;
  span=Math.max(1,section.offsetHeight-viewport.offsetHeight);
}
function scrollPosition(){return clamp((scrollY-start)/span)}
function tick(now){
  frame=0;
  if(failed||document.hidden||!visible){last=0;return}
  const still=paused||reduced.matches;
  const dt=stamp&&now-stamp<180?(now-stamp)/1000:1/60;
  stamp=now;
  if(!still)p=follow(p,target,dt);
  const pose=sample(p),{shot,chapterIndex}=pose;
  const ready=canvas.dataset.assetState==='ready';
  const moving=Math.abs(previous-p)>.00001;
  if(moving)idleUntil=now+2300;
  if(!moving&&!still&&last&&now-last<40&&now<idleUntil&&shot!==6&&section.dataset.ready==='true'&&section.dataset.motion==='enabled'){wake();return}
  if(!still&&last)time+=Math.min(.08,(now-last)/1000);
  last=now;
  if(ready)try{engine.render({...pose,animationTime:time,still,reducedMotion:reduced.matches})}catch(error){console.error(error);fail();return}
  if(ready&&section.dataset.ready!=='true'){idleUntil=now+2500;section.dataset.ready='true';measure()}
  if(previous!==p||section.dataset.motion!==(still?'paused':'enabled')){
    previous=p;
    document.body.dataset.motion=still?'paused':'enabled';
    section.dataset.motion=still?'paused':'enabled';
    section.dataset.position=p.toFixed(4);section.dataset.chapter=chapterIndex;section.dataset.shot=shot;
    const introAlpha=1-clamp((p-.034)/.046);
    intro.inert=introAlpha<.15;intro.setAttribute('aria-hidden',String(intro.inert));
    section.style.setProperty('--intro-opacity',introAlpha);
    const fade=still?1:1-pose.wipe;
    section.style.setProperty('--story-visibility',fade*clamp((p-.076)/.018));
    story.hidden=p<.076||p>.9;project.hidden=p<=.9;
    section.style.setProperty('--show',clamp((p-.9)/.035));
    if(caption.textContent!==pose.chapter)caption.textContent=pose.chapter;
    if(detail.textContent!==notes[shot])detail.textContent=notes[shot];
    const where=document.getElementById('studio-location');
    if(where.textContent!==labels[shot])where.textContent=labels[shot];
    range.value=Math.round(p*100);range.setAttribute('aria-valuetext',labels[shot]+', '+Math.round(p*100)+'%');
    next.textContent=p>.965?'Restart journey':'Continue the journey';
  }
  const message=ready?(still?'Choose a scene with the timeline':shot===6?'Explore the recordings below':'Scroll to direct the story'):'Loading the creative world…';
  if(note.textContent!==message)note.textContent=message;
  if(!still&&(p!==target||(ready&&shot!==6&&now<idleUntil)))wake()
}
function wake(){if(!frame&&!failed&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function go(value,animate=false){
  const v=clamp(value);
  if(!reduced.matches)scrollTo({top:start+v*span,behavior:animate&&!paused?'smooth':'instant'});
  if(!animate||paused||reduced.matches){p=target=v;wake()}
}
addEventListener('scroll',()=>{if(!paused&&!reduced.matches){target=scrollPosition();wake()}},{passive:true});
addEventListener('resize',()=>{measure();if(!paused&&!reduced.matches)p=target=scrollPosition();previous=-1;wake()},{passive:true});
range.addEventListener('input',()=>go(Number(range.value)/100));
next.addEventListener('click',()=>go(p>.965?0:stops.find(n=>n>p+.009)??1,true));
section.querySelector('.story-start').addEventListener('click',event=>{
  event.preventDefault();range.focus({preventScroll:true});go(.12,true)
});
motion.addEventListener('click',()=>{
  paused=!paused;last=0;
  motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume motion':'Pause motion';
  if(!paused)p=target=scrollPosition();wake()
});
reduced.addEventListener('change',()=>{measure();last=0;p=target=reduced.matches?0:scrollPosition();wake()});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(!visible){cancelAnimationFrame(frame);frame=0}else wake()}).observe(section);
function fail(){
  if(failed)return;
  failed=true;cancelAnimationFrame(frame);
  section.dataset.failed='true';section.dataset.ready='false';
  story.hidden=project.hidden=true;
  note.textContent='3D unavailable. Explore our work below.';
  intro.inert=false;intro.removeAttribute('aria-hidden');section.style.setProperty('--intro-opacity',1);
  document.querySelectorAll('[data-replay]').forEach(button=>button.disabled=true);
  engine?.dispose();
}
document.getElementById('studio-open').onclick=()=>(work.scrollIntoView({behavior:'auto'}),work.querySelector('[aria-pressed=true]')?.focus({preventScroll:true}));
document.querySelectorAll('[data-replay]').forEach(button=>{
  button.addEventListener('click',()=>{
    range.focus({preventScroll:true});
    if(reduced.matches)section.scrollIntoView({behavior:'instant'});
    go(Number(button.dataset.replay));
  });
});
measure();if(!reduced.matches)p=target=scrollPosition();wake();
import('./film.js?v=film3').then(m=>{engine=m.createStudio(canvas,wake,fail);wake()}).catch(error=>{console.error(error);fail()});
})();
