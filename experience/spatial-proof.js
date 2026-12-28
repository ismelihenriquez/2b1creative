(function(){
'use strict';
const section=document.getElementById('studio-journey'),canvas=document.getElementById('studio-canvas'),range=document.getElementById('studio-position'),caption=document.getElementById('story-caption'),detail=document.getElementById('story-detail'),intro=document.querySelector('.studio-intro'),next=document.getElementById('studio-enter'),motion=document.getElementById('studio-motion');
const titles=['It starts with an idea.','Tell us what you imagine.','Two visions. One direction.','Watch your world take shape.','See your vision become reality.','Now let the world experience it.'];
let engine,p=0,frame=0,start=0,span=1,paused=false,visible=true,time=0,last=0,failed=false;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function measure(){start=section.getBoundingClientRect().top+scrollY-document.querySelector('.nav').offsetHeight;span=Math.max(1,section.offsetHeight-document.querySelector('.studio-viewport').offsetHeight)}
function tick(now){frame=0;if(document.hidden||!visible)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused&&!reduced.matches)time+=dt;
const chapter=p<.45?0:p<.7?1:2;caption.textContent=titles[chapter];detail.textContent=['A customer develops an idea at home.','Your goals and references begin a shared direction.','The camera passes the column into a second creative workstation.'][chapter];document.getElementById('studio-location').textContent=titles[chapter];section.dataset.position=p.toFixed(3);section.dataset.chapter=chapter;section.style.setProperty('--intro-opacity',1-Math.min(1,p/.2));intro.inert=p>.16;intro.setAttribute('aria-hidden',String(p>.16));range.value=Math.round(p*100);range.setAttribute('aria-valuetext',titles[chapter]);next.textContent=p>.95?'Restart 3D proof':'Next camera position';
engine?.render({spatialProof:true,progress:p,animationTime:time,chapterIndex:chapter,local:p,door:1,position:[60,3,5]});section.dataset.animationTime=time.toFixed(2);
if(engine&&!paused&&!reduced.matches)frame=requestAnimationFrame(tick);}
function wake(){if(!frame&&!failed)frame=requestAnimationFrame(tick)}
function go(v){p=Math.max(0,Math.min(1,v));if(!paused&&!reduced.matches)scrollTo({top:start+p*span,behavior:'instant'});wake()}
addEventListener('scroll',()=>{if(!paused&&!reduced.matches)p=Math.max(0,Math.min(1,(scrollY-start)/span));wake()},{passive:true});addEventListener('resize',()=>{measure();wake()},{passive:true});range.addEventListener('input',()=>go(Number(range.value)/100));next.addEventListener('click',()=>go(p>.95?0:Math.min(1,p+.35)));
motion.addEventListener('click',()=>{paused=!paused;motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume motion':'Pause motion';wake()});reduced.addEventListener('change',wake);document.addEventListener('visibilitychange',()=>{last=0;wake()});new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;wake()}).observe(section);
function fail(){failed=true;section.dataset.failed='true';section.dataset.ready='false';caption.textContent='Explore our work below.';detail.textContent='The 3D scene is unavailable on this device. The offer and recordings remain accessible.';}
measure();wake();import('./studio-renderer.js?spatial=1').then(m=>{engine=m.createStudio(canvas,wake,fail);section.dataset.ready='true';wake()}).catch(fail);
})();
