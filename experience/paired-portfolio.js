(function(){
'use strict';
const buttons=[...document.querySelectorAll('[data-pair]')];
if(!buttons.length)return;
let projects=[],selected=0;
const viewer=document.getElementById('screen-viewer');
const description=document.getElementById('pair-description');
let restore;
function moveScreen(slot,parent){
  const video=slot.querySelector('video');
  const playing=video&&!video.paused;
  parent.append(slot);
  if(playing)video.play().catch(()=>{}); // Native controls remain available.
}
for(const button of document.querySelectorAll('[data-expand]')){
  button.hidden=!viewer?.showModal;
  button.addEventListener('click',()=>{
    if(!projects[selected])return;
    const device=button.dataset.expand;
    const slot=document.getElementById('pair-'+device),frame=slot.parentElement;
    document.getElementById('viewer-name').textContent=projects[selected].name+' / '+device;
    viewer.dataset.device=device;
    restore=()=>{moveScreen(slot,frame);button.focus({preventScroll:true})};
    viewer.showModal();
    moveScreen(slot,viewer);
  });
}
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{restore?.();restore=null});
function unload(){
  document.querySelectorAll('.paired-screen video').forEach(v=>{
    v.pause();v.remove();v.removeAttribute('src');v.load()
  });
}
function render(){
  unload();
  const item=projects[selected];if(!item)return;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  description.textContent=item.description;
  if(item.liveUrl&&/^https:\/\//.test(item.liveUrl)){
    const a=document.createElement('a');
    a.href=item.liveUrl;a.target='_blank';a.rel='noopener noreferrer';
    a.textContent='Visit '+item.name+' ↗';description.append(' ',a);
  }
  for(const device of ['desktop','mobile']){
    const slot=document.getElementById('pair-'+device);
    slot.replaceChildren();
    const media=item[device];
    if(!media?.src){slot.textContent='Recording unavailable';continue}
    const img=document.createElement('img');
    img.src=media.poster;img.alt=item.name+' '+device+' preview';img.loading='lazy';slot.append(img);
    const button=document.createElement('button');
    button.type='button';button.textContent='▶ Play';
    button.setAttribute('aria-label','Play '+item.name+' '+device+' portfolio');slot.append(button);
    button.addEventListener('click',()=>{
      document.dispatchEvent(new Event('experience:stop-studio-media'));
      const video=document.createElement('video');
      video.poster=media.poster;video.controls=true;video.playsInline=true;video.muted=true;
      video.setAttribute('aria-label',item.name+' '+device+' portfolio recording');
      function retry(){
        if(!video.isConnected)return;
        video.remove();img.hidden=false;button.hidden=false;button.textContent='Retry';
      }
      video.addEventListener('error',retry,{once:true});
      img.hidden=true;button.hidden=true;slot.append(video);video.src=media.src;
      video.play().catch(retry);
    });
  }
  if(item.desktop?.poster)document.dispatchEvent(new CustomEvent('experience:project',{detail:item.desktop.poster}));
}
buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  if(index!==selected){selected=index;render()}
}));
fetch('/experience/portfolio.json').then(r=>{
  if(!r.ok)throw Error();return r.json()
}).then(data=>{projects=data;render()}).catch(()=>{description.textContent='Recordings temporarily unavailable. Please reload.'});
document.addEventListener('experience:stop-media',render);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)document.querySelectorAll('.paired-screen video').forEach(v=>v.pause())
});
})();
