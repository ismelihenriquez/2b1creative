(function(){
'use strict';
const section=document.getElementById('studio-journey'),canvas=document.getElementById('studio-canvas'),range=document.getElementById('studio-position'),caption=document.getElementById('story-caption'),detail=document.getElementById('story-detail'),intro=document.querySelector('.studio-intro'),next=document.getElementById('studio-enter'),motion=document.getElementById('studio-motion');
const {sample,titles}=window.CinematicJourney;
let engine,p=0,frame=0,start=0,span=1,paused=false,visible=true,time=0,last=0,failed=false;
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:760px)');
function measure(){start=section.getBoundingClientRect().top+scrollY-document.querySelector('.nav').offsetHeight;span=Math.max(1,section.offsetHeight-document.querySelector('.studio-viewport').offsetHeight)}
function tick(now){frame=0;if(failed||document.hidden||!visible){last=0;return}const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused&&!reduced.matches)time+=dt;
 const pose=sample(p,phone.matches),chapter=pose.chapterIndex;
 caption.textContent=titles[chapter];detail.textContent=['A sketch, a coffee, a possibility. Your next chapter starts here.','Your business, audience and references shape the brief.','A personal discovery session turns your ideas into a shared direction.','Layouts, typography and interactions come to life.','Your private preview. Two consolidated revision rounds. Your approval.','Explore real projects, then imagine what yours could become.'][chapter];
 document.getElementById('studio-location').textContent=['AT HOME / THE IDEA','AT HOME / YOUR VISION','2B1 HQ / DISCOVERY','2B1 HQ / THE MAKING','2B1 HQ / REFINEMENT','THE SHOWROOM / YOUR NEXT CHAPTER'][chapter];section.dataset.position=p.toFixed(3);section.dataset.chapter=chapter;
 section.style.setProperty('--intro-opacity',1-Math.min(1,p/.13));section.style.setProperty('--story-visibility',1-pose.wipe);intro.inert=p>.11;intro.setAttribute('aria-hidden',String(p>.11));range.value=Math.round(p*100);range.setAttribute('aria-valuetext',titles[chapter]);next.textContent=p>.97?'Restart journey':'Continue the journey';
 engine?.render({...pose,spatialProof:true,animationTime:time});section.dataset.animationTime=time.toFixed(2);
 const status=document.querySelector('.prototype-disclosure');status.textContent=canvas.dataset.assetState==='ready'?'SCROLL TO DIRECT THE STORY':canvas.dataset.assetState==='partial'?'Some 3D assets are unavailable. The offer and work remain accessible.':'Loading the creative world…';
 document.getElementById('studio-project').hidden=p<.89;
 if(engine&&!paused&&!reduced.matches)frame=requestAnimationFrame(tick);
}
function wake(){if(!frame&&!failed&&!document.hidden&&visible)frame=requestAnimationFrame(tick)}
function go(v){p=Math.max(0,Math.min(1,v));if(!paused&&!reduced.matches)scrollTo({top:start+p*span,behavior:'instant'});wake()}
addEventListener('scroll',()=>{if(!paused&&!reduced.matches)p=Math.max(0,Math.min(1,(scrollY-start)/span));wake()},{passive:true});addEventListener('resize',()=>{measure();if(!paused&&!reduced.matches)p=Math.max(0,Math.min(1,(scrollY-start)/span));wake()},{passive:true});
range.addEventListener('input',()=>go(Number(range.value)/100));next.addEventListener('click',()=>go(p>.97?0:Math.min(1,(Math.floor(p*6)+1.15)/6)));
motion.addEventListener('click',()=>{paused=!paused;last=0;motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume motion':'Pause motion';section.dataset.motion=paused?'paused':'enabled';wake()});
reduced.addEventListener('change',()=>{last=0;wake()});document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(!visible){cancelAnimationFrame(frame);frame=0}else wake()}).observe(section);
function fail(){failed=true;cancelAnimationFrame(frame);frame=0;engine?.dispose();document.querySelector('.prototype-disclosure').textContent='3D unavailable on this device — explore our work below.';section.dataset.failed='true';section.dataset.ready='false';caption.textContent='Explore our work below.';detail.textContent='The offer and recordings remain accessible.';intro.inert=false;intro.removeAttribute('aria-hidden');section.style.setProperty('--intro-opacity',1);}
document.getElementById('studio-open').textContent='Explore desktop and mobile work';document.getElementById('studio-open').addEventListener('click',()=>document.getElementById('work').scrollIntoView({behavior:'auto'}));
// Screen and keyboard/touch HTML controls lead to the same existing purchase acknowledgment.
canvas.addEventListener('pointermove',event=>{canvas.style.cursor=p>.85&&engine?.hitDisplay(event.clientX,event.clientY)?'pointer':''},{passive:true});canvas.addEventListener('click',event=>{if(p>.85&&engine?.hitDisplay(event.clientX,event.clientY))document.querySelector('#studio-project [data-purchase]').click()});
measure();if(!reduced.matches)p=Math.max(0,Math.min(1,(scrollY-start)/span));wake();import('./studio-renderer.js?rooms=1').then(m=>{engine=m.createStudio(canvas,wake,fail);section.dataset.ready='true';wake()}).catch(error=>{console.error(error);fail()});
})();
