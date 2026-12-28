(function(){
'use strict';
const section=document.getElementById('studio-journey');if(!section)return;
const range=document.getElementById('studio-position'),intro=document.querySelector('.studio-intro'),caption=document.getElementById('story-caption'),detail=document.getElementById('story-detail'),next=document.getElementById('studio-enter'),motion=document.getElementById('studio-motion');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const titles=['It starts with an idea.','Two visions. One direction.','Watch your world take shape.'];
const descriptions=['A business owner sketches a possibility.','A shared idea leads us into the studio.','A creative director and colleague develop the direction together.'];
let p=0,paused=false,frame=0,start=0,span=1;
const clamp=x=>Math.max(0,Math.min(1,x));
function measure(){start=section.getBoundingClientRect().top+scrollY-document.querySelector('.nav').offsetHeight;span=Math.max(1,section.offsetHeight-document.querySelector('.studio-viewport').offsetHeight)}
function draw(){frame=0;const n=Math.min(2,Math.floor(p*3)),t=p*3-n;section.dataset.shot=n;section.dataset.position=p.toFixed(3);section.style.setProperty('--shot-y',n*50+'%');section.style.setProperty('--camera-scale',reduced.matches||paused?1:1.03+t*.07);section.style.setProperty('--camera-x',reduced.matches||paused?'0%':(t-.5)*3+'%');const edge=Math.min(Math.abs(p-1/3),Math.abs(p-2/3));section.style.setProperty('--wipe',Math.max(0,1-edge/.035));const opacity=1-clamp(p/.12);section.style.setProperty('--intro-opacity',opacity);intro.inert=opacity<.2;intro.setAttribute('aria-hidden',String(opacity<.2));caption.textContent=titles[n];detail.textContent=descriptions[n];range.value=Math.round(p*100);range.setAttribute('aria-valuetext',titles[n]);document.getElementById('studio-location').textContent=titles[n];next.textContent=p>.96?'Restart direction study':'Next shot';}
function wake(){if(!frame)frame=requestAnimationFrame(draw)}
function go(value){p=clamp(value);if(!paused&&!reduced.matches)scrollTo({top:start+p*span,behavior:'instant'});wake()}
addEventListener('scroll',()=>{if(!paused&&!reduced.matches)p=clamp((scrollY-start)/span);wake()},{passive:true});addEventListener('resize',()=>{measure();wake()},{passive:true});
range.addEventListener('input',()=>go(Number(range.value)/100));next.addEventListener('click',()=>go(p>.96?0:Math.min(1,(Math.floor(p*3)+1.2)/3)));
motion.addEventListener('click',()=>{paused=!paused;motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));wake()});reduced.addEventListener('change',wake);
measure();wake();
})();
