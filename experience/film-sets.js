import * as T from './vendor/three.module.js';
export function buildSpaces({scene,studio,box,vec,M,C,print,mat,mesh,contact,cylinder,line}){
  const enamel=mat('#123f91',.32,.25),slate=mat('#242330',.62),bronze=mat('#c08b51',.29,.72);
  const lit=(color,intensity)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity});
  const warm=lit('#ffcc88',3),cool=lit('#76caff',2);
  const doors=[];
  // The exterior threshold sits in the same world as the call. The camera passes through the real opening.
  const x=1.88;
  for(const sign of [-1,1]){
    const door=new T.Group();doors.push(door);studio.add(door);door.position.set(x+sign*2.169,0,3.53);
    box(door,1.39,3.1,.09,0,1.55,0,enamel,.016);
    for(let j=0;j<16;j++)box(door,.021,3.07,.022,-.65+j*.087,1.55,.053,enamel,.007);
    box(door,.034,.64,.054,-sign*.52,1.39,.093,bronze,.011);
    box(studio,3.2,3.6,.22,x+sign*3,1.8,3.48,M.oak);
    box(studio,.094,3.18,.23,x+sign*1.454,1.59,3.57,slate);
    box(studio,.017,3.14,.015,x+sign*1.43,1.57,3.699,warm,.004);
  }
  box(studio,9,.48,.32,x,3.31,3.52,slate);
  box(studio,8,.075,4.8,x,-.048,6.89,M.stone);
  box(studio,7,.08,9,.5,3.69,1.5,slate).castShadow=false;
  const wordmark=print(studio,2.43,.56,x,2.33,3.64,(c,w,h)=>{
    c.fillStyle='#123f91';c.fillRect(0,0,w,h);c.fillStyle='#fff7e7';
    c.font='italic 117px Georgia';c.textAlign='center';c.fillText('2B1 Creative',w/2,148)
  });
  wordmark.visible=false;
  const arc=new T.CatmullRomCurve3([vec(1.88,1.51,7.25),vec(1.88,1.57,4.7),vec(2.25,1.69,3.03),vec(2.63,1.625,1.88),vec(2.56,1.61,1.54)]);
  function entrance(cam,gaze,focus,t,door,portrait){
    doors.forEach((d,i)=>d.position.set(x+(i?1:-1)*(.707+1.462*door),0,3.53));
    wordmark.visible=door<.16;wordmark.material.transparent=true;wordmark.material.opacity=1-T.MathUtils.smoothstep(door,0,.16);
    // Hold the wide view during the paper reveal, then coast into the call.
    cam.position.copy(arc.getPointAt(.48*t+.52*T.MathUtils.smoothstep(t,0,1)));
    const slide=1-T.MathUtils.smoothstep(t,0,.94);
    gaze.lerp(vec(1.88,1.86,2.85),slide);focus.lerp(vec(1.88,1.5,3.55),slide*(1-door));
    cam.fov+=slide*(9+portrait*8);
  }
  // Exhibition tunnel, cast bronze rails and grazing strips of light.
  const gallery=scene();gallery.background=new T.Color('#101425');gallery.environmentIntensity=.19;
  gallery.fog=new T.FogExp2('#161831',.036);
  const floor=mat('#282331',.25,.54);
  box(gallery,14,.15,19,0,-.09,4,floor);
  box(gallery,14,6,.16,0,2.96,-3,slate);
  box(gallery,14,.12,19,0,5.08,4,slate);
  for(const sign of [-1,1]){
    box(gallery,.22,5.2,18,sign*5.25,2.53,4,slate);
    for(let j=0;j<36;j++)box(gallery,.19,4.95,.062,sign*5.09,2.49,-2.9+j*.36,j%6===0?bronze:enamel);
    for(const y of [.22,4.82])box(gallery,.04,.022,15,sign*4.97,y,4,warm,.005);
    for(let i=0;i<6;i++){
      const bar=box(gallery,.18,5.15,.16,sign*4.3,2.52,-1.65+2*i,bronze);
      box(gallery,.034,5.1,.02,bar.position.x,2.54,bar.position.z+.098,cool,.004);
    }
  }
  for(let i=0;i<6;i++)box(gallery,8.6,.08,.16,0,4.97,-1.65+2*i,bronze);
  for(let i=0;i<3;i++){
    const ring=mesh(gallery,new T.TorusGeometry(1.65-i*.19,.018,8,96),i===0?warm:bronze,1.16,2.49,-2.83+i*.1);
    ring.scale.x=1.64;
    cylinder(gallery,2.88-i*.16,2.89-i*.16,.15,1.2,.07+i*.15,-.4,i===1?bronze:slate);
    const l=new T.PointLight(['#ff9463','#437aff','#b690ef'][i],36,8,2);
    l.position.set([-3.8,3.6,.5][i],[2.1,3.5,4.8][i],[-.86,1,6][i]);gallery.add(l)
  }
  // The project on the exhibition wall follows the selection in the full-size showroom.
  const display= new T.Group();gallery.add(display);
  display.position.set(1.29,2.33,-.88);
  box(display,4.22,2.41,.16,0,0,0,bronze,.051);
  box(display,4.19,2.38,.162,0,0,.014,slate,.044);
  const screen=mesh(display,new T.PlaneGeometry(4.11,2.31),new T.MeshBasicMaterial({color:'#101010',toneMapped:false}),0,0,.102);
  const poster=new T.TextureLoader();
  let selected='',wanted='',invalidate;
  function pick(event){wanted=event.detail;invalidate?.()}
  document.addEventListener('experience:project',pick);
  const route=new T.CatmullRomCurve3([vec(-2.3,1.31,10.3),vec(-1.46,1.57,7.35),vec(.12,1.84,5.09)]);
  function exhibit(cam,gaze,focus,t,portrait,wake){
    invalidate=wake;
    const src=wanted||document.querySelector('#pair-desktop img')?.getAttribute('src');
    if(src&&src!==selected){
      selected=src;
      poster.load(src,map=>{
        if(selected!==src){map.dispose();return}
        map.colorSpace=T.SRGBColorSpace;
        screen.material.map?.dispose();screen.material.map=map;
        screen.material.color.set(0xffffff);screen.material.needsUpdate=true;wake();
      })
    }
    display.scale.setScalar(1-portrait*.32);
    display.position.y=2.39+portrait*.72;
    display.position.x=1.32-portrait*.12;
    cam.position.copy(route.getPointAt(t));gaze.set(.12+portrait,2.04,-1.6);focus.copy(gaze);
    cam.fov=49+portrait*15;
  }
  return {gallery,entrance,exhibit,release:()=>document.removeEventListener('experience:project',pick)};
}
