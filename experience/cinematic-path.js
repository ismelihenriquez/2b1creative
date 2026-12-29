(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const titles=['It starts with an idea.','Tell us what you imagine.','Two visions. One direction.','Watch your world take shape.','See your vision become reality.','Now let the world experience it.'];
// Seven shots, six chapters. Entrance and discovery share one physical set.
const marks=[0,.18,.30,.405,.52,.675,.81,1];
const stops=[.12,.23,.36,.455,.606,.74,.925,1];
const cuts=[.30,.52,.675,.81];
function sample(value){
  const p=clamp(Number(value)||0);
  const shot=Math.max(0,marks.slice(0,-1).filter(n=>n<=p).length-1);
  const local=(p-marks[shot])/(marks[shot+1]-marks[shot]);
  const chapterIndex=[0,1,2,2,3,4,5][shot];
  const room=['home','home','studio','studio','atelier','home','gallery'][shot];
  const cut=cuts.findIndex(n=>Math.abs(n-p)<.029);
  const travel=cut<0?0:(p-cuts[cut])/.029;
  // At both sides of a cut the opaque middle of the moving sheet fills the frame.
  const wipe=cut<0?0:1-smooth((Math.abs(travel)-.16)/.84);
  const camera=[smooth(p/.214),smooth(p/.214),smooth(local),smooth(local),smooth(local),1-smooth((local-.31)/.72)*.86,smooth(local/.76)][shot];
  return {progress:p,shot,chapterIndex,chapter:titles[chapterIndex],local,room,camera,cut,travel,wipe,
    door:shot===2?smooth((local-.085)/.42):1,
    reveal:smooth((p-.892)/.072)};
}
const api={sample,titles,marks,stops,cuts};if(typeof module==='object'&&module.exports)module.exports=api;else root.CinematicJourney=api;
})(typeof window==='object'?window:globalThis);
