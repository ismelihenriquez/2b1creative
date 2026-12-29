(function(){
'use strict';
const section=document.getElementById('studio-journey'),canvas=document.getElementById('studio-canvas'),range=document.getElementById('studio-position'),caption=document.getElementById('story-caption'),detail=document.getElementById('story-detail'),intro=document.querySelector('.studio-intro'),next=document.getElementById('studio-enter'),motion=document.getElementById('studio-motion');
const {sample,stops}=window.CinematicJourney;
const viewport=section.querySelector('.studio-viewport'),work=document.getElementById('work');
const project=document.getElementById('studio-project'),note=section.querySelector('.prototype-disclosure');
const sheet=section.querySelector('.film-sheet'),story=section.querySelector('.story-copy');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=x=>Math.min(1,Math.max(0,x));
let idleUntil=0;
let engine,p=0,start=0,span=1,frame=0,time=0,last=0,paused=false,visible=true,failed=false,previous=-1;
const labels=['At home  /  The idea','At home  /  Your vision','2B1 Creative  /  The studio','2B1 Creative  /  Discovery','2B1 Creative  /  The making','At home  /  Private preview','The showroom  /  Our work'];
const notes=['A sketch, a coffee, a possibility.','Your references, palette and goals become a creative brief.','Come inside our creative studio.','We explore your business and goals together.','From the first wireframe to a world you can explore.','Two consolidated revision rounds. Your approval before launch.','Explore our work on desktop and mobile.'];
function measure(){
  const top=document.querySelector('.nav').offsetHeight;
  start=section.getBoundingClientRect().top+scrollY-top;
  span=Math.max(1,section.offsetHeight-viewport.offsetHeight);
  placePortfolio();
}
function placePortfolio(){
  // Follow the stage only while approaching it, then release the real controls to page flow.
  const amount=paused||reduced.matches?1:clamp((p-.824)/.146);
  const easing=amount*amount*(3-2*amount);
  work.style.setProperty('--lift',!paused&&p>.815?Math.min(0,scrollY-start-span)+'px':'0px');
  work.style.setProperty('--zoom',.46+easing*.54);
  work.style.setProperty('--entry',p<.80?1:clamp((p-.827)/.036));
}
function scrollPosition(){return clamp((scrollY-start)/span)}
function tick(now){
  frame=0;
  if(failed||document.hidden||!visible){last=0;return}
  const still=paused||reduced.matches;
  const pose=sample(p),{shot,cut,travel,chapterIndex}=pose;
  const ready=canvas.dataset.assetState==='ready';
  const moving=Math.abs(previous-p)>.00001;
  if(moving)idleUntil=now+2300;
  if(!moving&&!still&&last&&now-last<40&&now<idleUntil&&shot!==6&&section.dataset.ready==='true'&&section.dataset.motion==='enabled'){wake();return}
  if(!still&&last)time+=Math.min(.08,(now-last)/1000);
  last=now;
  if(ready)try{engine.render({...pose,animationTime:time,still})}catch(error){console.error(error);fail();return}
  if(ready&&section.dataset.ready!=='true'){idleUntil=now+2500;section.dataset.ready='true';measure()}
  if(previous!==p||section.dataset.motion!==(still?'paused':'enabled')){
    previous=p;
    placePortfolio();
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
    sheet.hidden=cut<0||cut===2||still;
    if(!sheet.hidden){
      sheet.dataset.cut=cut;
      sheet.style.transform=cut===1?'translateY('+(-travel*91)+'%)':cut===3?'scale('+(1-Math.abs(travel)*Math.abs(travel))+')':'translateX('+(-travel*91)+'%)';
    }
    range.value=Math.round(p*100);range.setAttribute('aria-valuetext',labels[shot]+', '+Math.round(p*100)+'%');
    next.textContent=p>.965?'Restart journey':'Continue the journey';
  }
  const message=ready?(still?'Choose a scene with the timeline':shot===6?'Choose a project to play':'Scroll to direct the story'):'Loading the creative world…';
  if(note.textContent!==message)note.textContent=message;
  if(ready&&!still&&shot!==6&&now<idleUntil)wake()
}
function wake(){if(!frame&&!failed&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function go(value,animate=false){
  const v=clamp(value);
  if(!reduced.matches)scrollTo({top:start+v*span,behavior:animate&&!paused?'smooth':'instant'});
  if(!animate||paused||reduced.matches){p=v;wake()}
}
addEventListener('scroll',()=>{if(!paused&&!reduced.matches){p=scrollPosition();wake()}},{passive:true});
addEventListener('resize',()=>{measure();if(!paused&&!reduced.matches)p=scrollPosition();previous=-1;wake()},{passive:true});
range.addEventListener('input',()=>go(Number(range.value)/100));
next.addEventListener('click',()=>go(p>.965?0:stops.find(n=>n>p+.009)??1,true));
section.querySelector('.story-start').addEventListener('click',event=>{
  event.preventDefault();range.focus({preventScroll:true});go(.12,true)
});
motion.addEventListener('click',()=>{
  paused=!paused;last=0;
  work.classList.toggle('static-work',paused);
  motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume motion':'Pause motion';
  if(!paused)p=scrollPosition();wake()
});
reduced.addEventListener('change',()=>{measure();last=0;p=reduced.matches?0:scrollPosition();wake()});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(!visible){cancelAnimationFrame(frame);frame=0}else wake()}).observe(section);
function fail(){
  if(failed)return;
  failed=true;cancelAnimationFrame(frame);
  work.classList.add('static-work');section.dataset.failed='true';section.dataset.ready='false';
  sheet.hidden=story.hidden=project.hidden=true;
  note.textContent='3D unavailable. Explore our work below.';
  intro.inert=false;intro.removeAttribute('aria-hidden');section.style.setProperty('--intro-opacity',1);
  engine?.dispose();
}
document.getElementById('studio-open').onclick=()=>(work.scrollIntoView({behavior:'auto'}),work.querySelector('[aria-pressed=true]')?.focus({preventScroll:true}));
measure();if(!reduced.matches)p=scrollPosition();wake();
import('./film.js').then(m=>{engine=m.createStudio(canvas,wake,fail);wake()}).catch(error=>{console.error(error);fail()});
})();
