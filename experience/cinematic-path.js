(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const titles=['It starts with an idea.','Tell us what you imagine.','Two visions. One direction.','Watch your world take shape.','See your vision become reality.','Now let the world experience it.'];
// Separate locations are joined only under a full-frame geometric occluder.
const home=[
 [0,[55.7,3.15,4.8],[60,1.65,-1.1]],
 [.10,[57,2.65,1.4],[60,1.75,-1.4]],
 [.19,[60.7,2.8,.8],[60,1.9,-2.2]],
 [.275,[60,2.12,-.95],[60,2.05,-2.42]],
 [.30,[60,2.06,-2.04],[60,2.05,-2.42]]];
const studio=[
 [.30,[84,2.75,8.7],[84,2.35,-3.5]],
 [.37,[84,2.8,3.0],[84,1.85,-2.7]],
 [.46,[86.15,2.35,-.4],[84,1.7,-3.25]],
 [.58,[85.7,2.45,-1.0],[84.5,1.95,-3.65]],
 [.70,[82.45,2.55,-.65],[84,2.0,-4.15]],
 [.80,[83,2.7,2.4],[84,2,-3.4]]];
const showroom=[
 [.80,[1.9,3.0,17],[0,2.8,-8]],
 [.86,[.5,2.8,7],[0,2.9,-9.5]],
 [.94,[-.7,2.8,0],[0,3,-9.5]],
 [1,[0,2.9,-.5],[0,3,-9.5]]];
function track(keys,p){let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],t=smooth((p-a[0])/(b[0]-a[0]));return {position:a[1].map((n,j)=>n+(b[1][j]-n)*t),look:a[2].map((n,j)=>n+(b[2][j]-n)*t)}}
function sample(value,mobile=false){const p=clamp(Number(value)||0),chapterIndex=Math.min(5,Math.floor(p*6)),local=p*6-chapterIndex;const pose=track(p<.30?home:p<.80?studio:showroom,p);if(mobile){pose.position[2]+=p<.30?1.2:p<.80?1.6:2.0;pose.position[1]+=.25}
const boundary=p<.55?.30:.80,wipe=smooth((p-(boundary-.026))/.018)*(1-smooth((p-(boundary+.008))/.022));
return {...pose,progress:p,chapterIndex,local,chapter:titles[chapterIndex],wipe,transition:p<.55?'portal':'paper',door:smooth((p-.81)/.045),room:p<.30?'home':p<.80?'studio':'showroom',inside:p>.88};}
const api={sample,titles};if(typeof module==='object'&&module.exports)module.exports=api;else root.CinematicJourney=api;
})(typeof window==='object'?window:globalThis);
