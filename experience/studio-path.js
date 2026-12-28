(function(root){
'use strict';
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
const smooth=v=>{const t=clamp(v);return t*t*(3-2*t)};
const titles=['Every great experience starts with an idea.','You imagine something different.','You tell us your story.','Your vision becomes our mission.','We listen. We collaborate. We imagine.','Then, we make it real.',"Your first look at what's possible.",'Together, we make it yours.','Your idea. Now a world of its own.'];
function sample(value,mobile=false){
const p=clamp(value), scaled=p*9, chapterIndex=Math.min(8,Math.floor(scaled)), local=scaled-chapterIndex;
let position,look,door=1;
if(chapterIndex<3||chapterIndex>5){
 const z=chapterIndex===0?7-3*smooth(local):chapterIndex===2?3.2-2*smooth(Math.max(0,(local-.65)/.35)):chapterIndex===8?3.2+3.8*smooth(local):3.2;
 position=[60,2.55,z+(mobile?1:0)];look=[60,2.05,-2.3];
}else{
 const t=smooth(local);
 position=chapterIndex===3?[2.4*(1-t),3.1-.45*t,27-22*t]:chapterIndex===4?[-2.6*t,2.65,5-6*t]:[-2.6+5.2*t,2.65,-1];
 look=chapterIndex===4?[-3,2.6,-8]:chapterIndex===5?[3,2.6,-8]:[0,2.85,-9.5];
 door=chapterIndex===3?smooth(local/.65):1;
}
return {progress:p,position,look,door,intro:1-smooth(p/.065),chapter:titles[chapterIndex],chapterIndex,local,inside:p>.94};
}
const api={clamp,smooth,sample,titles};if(typeof module==='object'&&module.exports)module.exports=api;else root.StudioJourney=api;
})(typeof window==='object'?window:globalThis);
