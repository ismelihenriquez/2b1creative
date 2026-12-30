(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
// The camera is already moving on the first scroll gesture, and still settles softly.
const depart=n=>{n=clamp(n);return .5*n*(2-n)+.5*smooth(n)};
const titles=['It starts with an idea.','Tell us what you imagine.','Two visions. One direction.','Watch your world take shape.','See your vision become reality.','Now let the world experience it.'];
// Seven shots, six chapters. Entrance and discovery share one physical set.
const marks=[0,.18,.30,.405,.52,.675,.81,1];
const stops=[.12,.23,.36,.455,.606,.74,.925,1];
const cuts=[.30,.52,.675,.81];
// A short overlap lets both cameras travel under the same foreground edge.
const overlap=[.024,.029,0,.028];
function sample(value){
  const p=clamp(Number(value)||0);
  const shot=Math.max(0,marks.slice(0,-1).filter(n=>n<=p).length-1);
  const local=(p-marks[shot])/(marks[shot+1]-marks[shot]);
  const chapterIndex=[0,1,2,2,3,4,5][shot];
  const room=['home','home','studio','studio','atelier','home','gallery'][shot];
  const cut=cuts.findIndex(n=>Math.abs(n-p)<.029);
  const travel=cut<0?0:(p-cuts[cut])/.029;
  // Fade captions separately so the audience can follow the object through the edit.
  const wipe=cut<0?0:1-smooth((Math.abs(travel)-.16)/.84);
  const camera=[depart(p/.214),depart(p/.214),local*.58+smooth(local)*.42,local*.58+smooth(local)*.42,local,1-smooth((local-.38)/.68)*.76,local*.52+smooth(local)*.48][shot];
  return {progress:p,shot,chapterIndex,chapter:titles[chapterIndex],local,room,camera,cut,travel,wipe,
    door:shot===2?smooth((local-.245)/.27):1,
    reveal:smooth((p-.892)/.072)};
}
// Retiming keeps incoming scenes moving before the nominal cut, outgoing scenes moving after it.
function shots(value,still=false){
  const p=clamp(value);
  const index=cuts.findIndex((n,i)=>overlap[i]>0&&Math.abs(p-n)<overlap[i]);
  if(still)return {first:sample(p)};
  function directed(i){
    const start=marks[i],end=marks[i+1];
    const pre=overlap[cuts.indexOf(start)]||0,post=overlap[cuts.indexOf(end)]||0;
    const t=clamp((p-start+pre)/(end-start+pre+post));
    return sample(Math.min(end-1e-8,start+(end-start)*t));
  }
  if(index===-1)return {first:directed(sample(p).shot)};
  const next=marks.indexOf(cuts[index]);
  return {first:directed(next-1),second:directed(next),edit:index,
    mix:smooth(.5+(p-cuts[index])/(2*overlap[index]))};
}
// The whole page follows the scroll through this: two short lags in a row, so a wheel notch starts and ends
// softly instead of stepping. Exact at any refresh rate. It never trails by more than `limit`, and it settles.
function follow(state,to,seconds,limit=Infinity){
  const k=Math.max(0,seconds)/.07,fade=Math.exp(-k),near=n=>Math.max(to-limit,Math.min(to+limit,n));
  const lead=near(state.lead),at=near(state.at);
  const next={lead:to+(lead-to)*fade,at:to+(at-to+(lead-to)*k)*fade};
  return Math.abs(next.at-to)<.3&&Math.abs(next.lead-to)<.3?{lead:to,at:to}:next;
}
const api={sample,titles,marks,stops,cuts,shots,follow};if(typeof module==='object'&&module.exports)module.exports=api;else root.CinematicJourney=api;
})(typeof window==='object'?window:globalThis);
