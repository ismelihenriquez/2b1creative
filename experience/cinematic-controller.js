/* Chapter 1. Page scroll drives the 3D film; the film engine itself is film.js. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const section=$('#hero'),stage=section.querySelector('.stage'),canvas=$('#studio-canvas'),range=$('#studio-position'),motion=$('#studio-motion');
const copy=section.querySelector('.hero-copy'),shade=section.querySelector('.hero-shade'),story=section.querySelector('.story'),end=section.querySelector('.hero-end'),caption=$('#story-caption'),detail=$('#story-detail');
const {sample}=window.CinematicJourney;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const notes=['A sketch, a coffee, a possibility.','Your references, palette and goals become a creative brief.','Come inside our creative studio.','We explore your business and goals together.','From the first wireframe to a world you can explore.','Your changes. Your approval before launch.','Explore our work on desktop and mobile.'];
const clamp=n=>Math.min(1,Math.max(0,n)),tell=(name,detail)=>document.dispatchEvent(new CustomEvent('studio:'+name,{detail}));
let engine,ready=false,failed=false,paused=false,visible=true,p=0,start=0,span=1,frame=0,time=0,last=0,idle=0,previous=-1;
const lean={x:0,y:0},aim={x:0,y:0};
const position=(y=scrollY)=>clamp((y-start)/span);
function measure(){start=section.getBoundingClientRect().top+scrollY;span=Math.max(1,section.offsetHeight-stage.offsetHeight)}
function words(pose){
  const {shot}=pose,intro=reduced?(p<.02?1:0):1-clamp((p-.03)/.05),outro=reduced?+(p>.98):clamp((p-.9)/.035);
  copy.style.opacity=shade.style.opacity=intro;
  copy.style.transform=reduced?'':`translate3d(0,${((1-intro)*-46-p*90).toFixed(1)}px,0)`;
  copy.inert=intro<.15;
  story.hidden=reduced||p<.076||p>.9;end.hidden=outro===0;end.style.opacity=outro;
  story.style.opacity=(1-pose.wipe)*clamp((p-.076)/.018);
  story.classList.toggle('right',shot===4);
  if(caption.textContent!==pose.chapter)caption.textContent=pose.chapter;
  if(detail.textContent!==notes[shot])detail.textContent=notes[shot];
  section.toggleAttribute('data-moved',p>.004);
  range.value=Math.round(p*100);range.setAttribute('aria-valuetext',pose.chapter);
}
function tick(now){
  frame=0;
  if(document.hidden||!visible){last=0;return}
  const still=paused||reduced,dt=last&&now-last<180?(now-last)/1000:1/60;last=now;
  if(!still)time+=Math.min(.08,dt);
  const ease=1-Math.exp(-dt/.25);lean.x+=(aim.x-lean.x)*ease;lean.y+=(aim.y-lean.y)*ease;
  const moving=Math.abs(previous-p)>.00001;
  if(moving){previous=p;idle=now+2300;words(sample(p))}
  if(ready&&!failed)try{engine.render({progress:p,animationTime:time,still,reducedMotion:reduced,pointer:still?undefined:lean})}catch(error){console.error(error);fail()}
  const leaning=Math.abs(aim.x-lean.x)+Math.abs(aim.y-lean.y)>.004;
  if(!still&&(leaning||(ready&&now<idle)))wake()
}
function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function fail(){if(failed)return;failed=true;ready=false;section.dataset.failed='true';engine?.dispose();tell('ready')}
// The page's own clock (landing.js) sends its eased position, so the film and the chapters move as one.
document.addEventListener('page:move',e=>{if(!paused&&!reduced){p=position(e.detail);wake()}});
addEventListener('resize',()=>{measure();if(!paused&&!reduced)p=position();previous=-1;wake()},{passive:true});
if(mouse&&!reduced)section.addEventListener('pointermove',e=>{aim.x=e.clientX/innerWidth*2-1;aim.y=e.clientY/innerHeight*2-1;wake()},{passive:true});
range.addEventListener('input',()=>{
  const v=Number(range.value)/100;
  if(paused||reduced)p=v;
  if(!reduced)scrollTo({top:start+v*span,behavior:'instant'});
  wake()
});
motion.hidden=reduced;
motion.addEventListener('click',()=>{
  paused=!paused;document.body.dataset.motion=paused?'paused':'on';
  motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume motion':'Pause motion';
  if(!paused)p=position();wake()
});
document.addEventListener('visibilitychange',()=>{last=0;wake()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;wake()}).observe(section);
measure();if(!reduced)p=position();wake();
// Visitors saving data keep the still. Everyone else gets the film, prepared behind the opening.
if(navigator.connection?.saveData)fail();
else import('./film.js').then(async m=>{
  engine=m.createStudio(canvas,wake,fail);
  await engine.warm(n=>tell('warm',n));
  if(failed)return;
  ready=true;previous=-1;tick(performance.now());section.dataset.ready='true';tell('ready')
}).catch(error=>{console.error(error);fail()});
})();
