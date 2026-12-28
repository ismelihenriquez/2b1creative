(function(){
'use strict';
const buttons=[...document.querySelectorAll('[data-pair]')];if(!buttons.length)return;
let projects=[],selected=0;
function unload(){document.querySelectorAll('.paired-screen video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();v.remove()})}
function render(){unload();const item=projects[selected];if(!item)return;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
document.getElementById('pair-description').textContent=item.description;
for(const device of ['desktop','mobile']){const slot=document.getElementById('pair-'+device);slot.replaceChildren();const media=item[device];if(!media?.src){slot.textContent='Recording unavailable';continue}
const img=document.createElement('img');img.src=media.poster;img.alt=item.name+' '+device+' preview';img.loading='lazy';slot.append(img);
const button=document.createElement('button');button.type='button';button.textContent='▶ Play';button.setAttribute('aria-label','Play '+item.name+' '+device+' portfolio');slot.append(button);
button.addEventListener('click',()=>{document.dispatchEvent(new Event('experience:stop-studio-media'));const video=document.createElement('video');video.src=media.src;video.poster=media.poster;video.controls=true;video.playsInline=true;video.muted=true;video.preload='none';video.setAttribute('aria-label',item.name+' '+device+' portfolio recording');img.hidden=true;button.hidden=true;slot.append(video);video.play().catch(()=>{button.hidden=false});video.addEventListener('error',()=>{video.remove();img.hidden=false;button.hidden=false;button.textContent='Retry recording'})})}
}
buttons.forEach((button,index)=>button.addEventListener('click',()=>{selected=index;render()}));
fetch('/experience/portfolio.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{projects=data;render()}).catch(()=>{document.getElementById('pair-description').textContent='Recordings temporarily unavailable. Please reload.'});
document.addEventListener('experience:stop-media',()=>{unload();render()});document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.paired-screen video').forEach(v=>v.pause())});
})();
