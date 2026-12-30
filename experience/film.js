import {liveEdit} from './live-edit.js';
import {seat} from './actor-motion.js';
import {optics} from './film-lens.js';
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {designSequence} from './design-sequence.js';
import {buildSpaces} from './film-sets.js';

export function createStudio(canvas,wake,fail) {
let disposed=false;
canvas.addEventListener('webglcontextlost',fail,{once:true});
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.18:1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const lens=optics(renderer),edit=liveEdit(renderer);
let slow=0,lightweight=false,prevTime=0,warming=false;
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);room.dispose();pmrem.dispose();
const camera=new T.PerspectiveCamera(38,1,.04,45),portraitCamera=new T.PerspectiveCamera(30,.797,.04,20),target=new T.WebGLRenderTarget(innerWidth<650?224:320,innerWidth<650?280:400);target.texture.colorSpace=T.SRGBColorSpace;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tex=new T.TextureLoader();
const C={cream:'#f0e7d5',oak:'#b99062',ink:'#182126',blue:'#1254B8',pink:'#c96e87',green:'#245c47',yellow:'#F2B638'};
const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const M={cream:mat(C.cream),oak:mat(C.oak),stone:mat('#e2d9c9',.45),ink:mat(C.ink,.36,.35),blue:mat(C.blue,.42),pink:mat(C.pink,.9),green:mat(C.green),brass:mat('#b79a60',.32,.75),white:mat('#ded6c6',.95)};
// A fine original straight-grain finish suits joinery; the existing photographed board maps remain on floors only.
const grainCanvas=document.createElement('canvas');grainCanvas.width=grainCanvas.height=512;const gc=grainCanvas.getContext('2d');gc.fillStyle='#b49b7d';gc.fillRect(0,0,512,512);let seed=71;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let i=0;i<1200;i++){gc.strokeStyle=rnd()>.5?'#533c2514':'#fff2d317';gc.lineWidth=.3+rnd()*.9;const x=rnd()*512;gc.beginPath();gc.moveTo(x,0);gc.bezierCurveTo(x+6,150,x-6,350,x+2,512);gc.stroke()}const grain=new T.CanvasTexture(grainCanvas);grain.colorSpace=T.SRGBColorSpace;M.oak.map=grain;M.oak.bumpMap=grain;M.oak.bumpScale=.0018;M.oak.color.set('#e0d1ba');
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1.1,.58);grain.anisotropy=4;
const floorOak=M.oak.clone();floorOak.map=null;floorOak.bumpMap=null;

// Toned limestone with scattered shell fragments and a tightly woven wool seat.
function surface(woven){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d'),data=ctx.createImageData(512,512);
  const noise=Float32Array.from({length:4096},()=>rnd()-.5);
  const n=(x,y)=>noise[(x&63)+64*(y&63)];
  const wave=(x,y,k)=>{
    x/=k;y/=k;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    return (n(a,b)*(1-u)+n(a+1,b)*u)*(1-v)+(n(a,b+1)*(1-u)+n(a+1,b+1)*u)*v;
  };
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    let v=woven?208+18*Math.cos(x*Math.PI/2)+17*Math.sin((y+x%4)*Math.PI/2)+35*(rnd()-.5):
      225+wave(x,y,32)*22+wave(x,y,8)*14+15*(rnd()-.5);
    data.data.set([v,v,v,255],(y*512+x)*4);
  }
  ctx.putImageData(data,0,0);
  if(!woven)for(let i=0;i<7800;i++){
    ctx.fillStyle=rnd()<.6?'#49311830':'#fffbe882';
    ctx.beginPath();ctx.ellipse(rnd()*512,rnd()*512,rnd()*1.7,rnd()*.75,rnd()*3,0,Math.PI*2);ctx.fill()
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  t.repeat.setScalar(woven?4:1.35);return t
}
const boucle=surface(true),lime=surface(false);
Object.assign(M.stone,{map:lime,bumpMap:lime,bumpScale:.001,roughness:.39});
Object.assign(M.pink,{map:boucle,bumpMap:boucle,bumpScale:.0014});
M.pink.color.set('#d55f59');M.cream.color.set('#dfcbb3');
const actors=[];let width=0,height=0;
function scene(){const s=new T.Scene();s.background=new T.Color('#d0c6b5');s.environment=env.texture;s.environmentIntensity=.23;s.add(new T.HemisphereLight('#e9f1ff','#79523c',.43));return s}
function mesh(s,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;s.add(o);return o}
// Beveled cabinetry and furniture, authored at domestic scale rather than scaled unit cubes.
const geometryCache=new Map();function roundGeo(w,h,d,r=.025){const key=[w,h,d,r].join();if(geometryCache.has(key))return geometryCache.get(key);r=Math.min(r,w/4,h/4,d/3);const a=w/2-2*r,b=h/2-2*r,sh=new T.Shape();sh.moveTo(-a,-b-r);sh.lineTo(a,-b-r);sh.quadraticCurveTo(a+r,-b-r,a+r,-b);sh.lineTo(a+r,b);sh.quadraticCurveTo(a+r,b+r,a,b+r);sh.lineTo(-a,b+r);sh.quadraticCurveTo(-a-r,b+r,-a-r,b);sh.lineTo(-a-r,-b);sh.quadraticCurveTo(-a-r,-b-r,-a,-b-r);const g=new T.ExtrudeGeometry(sh,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,steps:1,curveSegments:5});g.translate(0,0,-d/2+r);
  // Project along the grain in metres, including the top of each slab.
  const {position,normal,uv}=g.attributes;
  for(let i=0;i<position.count;i++){
    const face=Math.abs(normal.getY(i))>.6;
    uv.setXY(i,face?position.getZ(i):position.getX(i)+position.getZ(i),face?position.getX(i):position.getY(i));
  }geometryCache.set(key,g);return g}
function box(s,w,h,d,x,y,z,m,r=.02){return mesh(s,roundGeo(w,h,d,r),m,x,y,z)}
function cylinder(s,r1,r2,h,x,y,z,m){return mesh(s,new T.CylinderGeometry(r1,r2,h,32),m,x,y,z)}
function line(s,points,r,m){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(s,new T.TubeGeometry(curve,32,r,8,false),m,0,0,0)}
function vessel(s,x,y,z,r=.12,h=.22,m=M.cream){const points=[[0,0],[r*.75,0],[r,.02],[r,h*.75],[r*.9,h],[r*.78,h],[r*.86,h*.72],[r*.64,.03]].map(p=>new T.Vector2(...p));return mesh(s,new T.LatheGeometry(points,40),m,x,y,z)}
function print(s,w,h,x,y,z,draw){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const ctx=c.getContext('2d');draw(ctx,c.width,c.height);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return mesh(s,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)}
function contact(s,x,z,sx,sz,y=.007){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,8,64,64,63);g.addColorStop(0,'#0006');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,128,128);const o=mesh(s,new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,y,z);o.castShadow=false;o.rotation.x=-Math.PI/2}
function light(s,studio=false){
  const sun=new T.DirectionalLight(studio?'#ffdcaa':'#ffdfad',studio?2.1:3.65);
  sun.position.set(-4.2,3.65,studio?1.65:-.95);
  sun.target.position.set(.9,1.05,.35);sun.castShadow=true;
  sun.shadow.mapSize.setScalar(innerWidth<650?1024:1536);
  Object.assign(sun.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.1,far:14});
  sun.shadow.bias=-.00016;sun.shadow.normalBias=.0035;sun.shadow.radius=5;s.add(sun,sun.target);
  function local(color,power,range,x,y,z){
    const l=new T.PointLight(color,power,range,2);l.position.set(x,y,z);s.add(l)
  }
  local(studio?'#93c9ff':'#ffdbc3',studio?1.8:1.45,4,1.6,1.95,-.43);
  local(studio?'#ffc171':'#fff5ce',studio?2.4:2.8,3,.55,2.2,1.5);
  local('#ffba6d',studio?1.7:.65,3,1.3,studio?2.75:1.59,studio?-1.65:2.67);
}
function furniture(s,x,z,studio=false){const top=box(s,studio?2.15:2.65,.075,studio?.86:1.05,x,.79,z,studio?M.oak:M.stone,.025);for(const dx of [-.92,.92])box(s,.045,.75,.63,x+dx,.38,z,M.ink,.016);if(!studio){box(s,2.35,.68,.78,x,.385,z+.03,M.oak);for(let i=0;i<34;i++)box(s,.018,.64,.026,x-1.12+i*.068,.4,z-.385,M.oak,.006)}contact(s,x,z,3,1.5)}
function chair(s,x,z){
  line(s,[[x-.19,.27,z-.16],[x,.27,z-.16],[x+.19,.27,z-.16]],.012,M.brass);
  const seat=box(s,.47,.077,.45,x,.622,z,M.pink,.04);const back=box(s,.47,.38,.065,x,.844,z+.21,M.pink,.045);back.rotation.x=-.1;for(const dx of [-.19,.19])for(const dz of [-.17,.17]){const leg=box(s,.028,.59,.028,x+dx,.295,z+dz,M.ink,.008);leg.rotation.z=dx*.15}contact(s,x,z,.8,.8)}
function keyboard(parent,count,w,h,d,x,y,z,dx,dz,material){
  const keys=new T.InstancedMesh(roundGeo(w,h,d,.002),material,5*count);
  for(let i=0;i<5;i++)for(let j=0;j<count;j++)keys.setMatrixAt(i*count+j,new T.Matrix4().makeTranslation(x+j*dx,y,z+i*dz));
  keys.receiveShadow=true;parent.add(keys);
}
const matKey=mat('#717373',.51,.21);
function laptop(s,x,z){const group=new T.Group();group.scale.setScalar(.72);group.position.set(x,.835,z);s.add(group);box(group,.62,.018,.42,0,0,0,M.ink,.012);const lid=box(group,.62,.39,.018,0,.205,-.19,mat("#888989",.31,.64),.012);lid.rotation.x=-.13;
  const mark=mesh(group,new T.TorusGeometry(.022,.003,8,32),M.brass,0,.205,-.202);
  mark.rotation.x=-.13;keyboard(group,12,.042,.006,.032,-.259,.012,-.089,.047,.038,matKey);box(group,.18,.003,.065,0,.012,.13,matKey,.005);const screen=print(group,.575,.34,0,.205,-.174,(c,w,h)=>{c.fillStyle='#fff7e7';c.fillRect(0,0,w,h);c.fillStyle=C.blue;c.fillRect(0,0,w,h*.14);c.fillStyle=C.ink;c.font='bold 52px Arial';c.fillText('Bring your idea.',55,150);c.font='italic 48px Georgia';c.fillText('Build your world.',55,215);for(let i=0;i<4;i++){c.fillStyle=[C.blue,C.pink,C.green,C.yellow][i];c.fillRect(55+i*220,285,180,160)}c.fillStyle=C.ink;c.font='24px Arial';c.fillText('BRAND / AUDIENCE / CREATIVE DIRECTION',55,520)});screen.rotation.x=-.13;return screen}
function mug(s,x,z){vessel(s,x,.828,z,.052,.106,milk);const h=mesh(s,new T.TorusGeometry(.031,.007,10,24),milk,x+.055,.886,z);const coffee=mesh(s,new T.CircleGeometry(.043,32),mat('#38261a',.25),x,.923,z);coffee.rotation.x=-Math.PI/2}
function notebook(s,x,z){box(s,.26,.018,.34,x,.841,z,M.green,.008);for(let i=0;i<3;i++)box(s,.245,.003,.325,x,.851+i*.003,z,M.cream,.001);const o=print(s,.23,.31,x,.859,z,(c,w,h)=>{c.fillStyle='#f4eddd';c.fillRect(0,0,w,h);c.strokeStyle='#8c9b9c';c.lineWidth=2;for(let y=120;y<h;y+=80){c.beginPath();c.moveTo(50,y);c.lineTo(w-50,y);c.stroke()}c.fillStyle='#333';c.font='italic 62px Georgia';c.fillText('An idea…',80,230);c.strokeStyle=C.blue;c.lineWidth=12;c.strokeRect(110,360,500,300);c.lineWidth=6;c.strokeRect(685,360,190,300);
  c.fillStyle=C.blue;c.fillRect(110,820,270,280);c.strokeStyle='#f2b638';c.lineWidth=20;c.beginPath();
  for(let i=0;i<6;i++){const a=i*Math.PI*.8-1.57;c.lineTo(245+107*Math.cos(a),960+107*Math.sin(a))}c.stroke()});o.rotation.x=-Math.PI/2;o.castShadow=false;const pen=box(s,.009,.009,.21,x+.161,s===home?.833:.843,z,M.brass,.003);pen.rotation.y=.3}

const home=scene();light(home);
box(home,9,.08,8,0,-.05,0,floorOak);box(home,9,3.4,.12,0,1.7,3.2,M.cream);box(home,.12,3.4,8,4.4,1.7,0,M.cream);
// Kitchen run: recessed plinth, inset doors, shadow reveals, handles and continuous stone slab.
box(home,5.7,.12,.56,.3,.1,2.78,M.ink);box(home,5.7,.72,.64,.3,.48,2.78,M.oak);
for(let i=0;i<9;i++){const x=-2.18+i*.62;box(home,.602,.70,.035,x,.49,2.435,i<3?M.green:M.oak,.012);box(home,.19,.014,.023,x,.72,2.405,M.brass,.005)}
box(home,5.85,.055,.77,.3,.87,2.73,M.stone,.018);box(home,5.7,.65,.025,.3,1.22,3.11,M.stone,.008);
for(let i=0;i<5;i++){box(home,.62,.91,.34,.8+i*.65,2.08,3.0,M.cream,.015);box(home,.61,.90,.02,.8+i*.65,2.08,2.82,M.cream,.012)}
// Staggered ceramics, wood and a stack of shallow stoneware on floating rails.
const glaze=mat('#708b81',.24),milk=mat('#fff2d9',.31),clay=mat('#ae623d',.64);
for(const [j,y]of [1.72,2.24].entries()){
  box(home,2.5,.043,.32,-1.25,y,2.9,M.oak,.013);
  for(let i=0;i<3+j;i++){
    const x=-2.24+i*.202;
    vessel(home,x,y+.023,2.89,.078,.17+.07*Math.sin(i+j),[glaze,milk,clay,milk][i]);
    cylinder(home,.064,.066,.014,x,y+.028+.17+.07*Math.sin(i+j),2.89,M.oak);
  }
  for(let i=0;i<4;i++)vessel(home,-1.25,y+.023+i*.024,2.875,.128,.056,i===3?glaze:milk);
  for(let i=0;i<3;i++){
    const h=.16+.033*i;
    box(home,.054,h,.19,-.9+.057*i,y+.022+h*.5,2.88,[M.green,clay,milk][i],.004);
  }
  vessel(home,-.36,y+.022,2.885,.093,.215-j*.06,j?clay:glaze)
}
// Window has depth and light-cutting mullions. Slatted sunlight comes from real geometry.
const sky=mat('#d1e0db',.9);sky.emissive=new T.Color('#8aaba3');sky.emissiveIntensity=2.25;
box(home,.06,2.7,4.7,-3.6,1.7,.3,sky).castShadow=false;for(const z of [-2.1,.2,2.55])box(home,.12,2.9,.055,-3.5,1.7,z,M.oak);for(const y of [.25,3.15])box(home,.18,.06,4.8,-3.48,y,.3,M.oak);
for(let i=0;i<15;i++)box(home,.19,.035,4.55,-3.34,2.3+i*.055,.3,M.cream,.007);
furniture(home,1,0);chair(home,1,.6982);const display=laptop(home,1,.185);mug(home,1.425,.136);notebook(home,.56,.175);
contact(home,1,.185,.76,.48,.828);contact(home,1.425,.136,.21,.19,.828);contact(home,.56,.175,.48,.52,.828);
const bronze=mat('#a4794f',.26,.7);
line(home,[[1.77,.9,2.95],[1.77,1.23,2.95],[1.77,1.27,2.71],[1.77,1.18,2.64]],.017,bronze);
box(home,.68,.012,.38,1.77,.904,2.65,M.ink,.005);
for(let i=0;i<3;i++){
  const board=box(home,.245,.31+.078*i,.023,.38+.18*i,1.055+.039*i,3.045-.047*i,M.oak,.01);
  board.rotation.x=.12;board.rotation.z=.04-i*.09;
}
for(let i=0;i<9;i++)box(home,.085,.025,4.6,-3.38,.49+i*.194,.3,M.cream,.005).rotation.z=.31;
for(const z of [-1.88,.05,2.29])box(home,.013,2.82,.015,-3.365,1.69,z,M.oak,.002);


// Island pendants, ceramic bowl and fruit create restrained lifestyle detail.
for(const x of [.0,2.25]){line(home,[[x,3.5,0],[x,2.4,0]],.007,M.ink);const shade=mesh(home,new T.SphereGeometry(.21,32,20,0,Math.PI*2,0,Math.PI*.5),M.cream,x,2.32,0);shade.scale.y=.65}
vessel(home,-1,.9,2.6,.19,.08,M.cream);for(let i=0;i<3;i++)mesh(home,new T.SphereGeometry(.065,20,12),mat('#c18b28'),-1+i*.08,.99,2.6);

const studio=scene();light(studio,true);studio.environmentIntensity=.195;
box(studio,10,.08,9,0,-.05,0,floorOak);box(studio,10,3.7,.12,0,1.85,-2.5,mat("#566860",.88));box(studio,.12,3.7,8,4.2,1.85,.5,M.oak);
// Realistic furniture and textiles carry the palette; no oversized geometric wall sculptures.
const firstProp=studio.children.length;
furniture(studio,.8,0,true);chair(studio,.8,.765);box(studio,1.9,.008,.64,.8,.834,.05,new T.MeshStandardMaterial({map:boucle,bumpMap:boucle,bumpScale:.0006,color:'#283439',roughness:.94}),.015);
keyboard(studio,14,.035,.009,.024,.54,.85,.13,.04,.03,M.ink);
box(studio,.055,.39,.05,.8,1.04,-.483,M.ink);box(studio,.4,.025,.24,.8,.85,-.34,M.ink);
box(studio,1.28,.75,.048,.8,1.4,-.43,M.ink,.025);
// Video pane displays the actual customer render; the rest of the screen is a designed moodboard.
const board=print(studio,1.21,.68,.8,1.4,-.4,(c,w,h)=>{
  c.fillStyle='#f5eddc';c.fillRect(0,0,w,h);
  c.fillStyle=C.ink;c.font='bold 20px Arial';c.fillText('2B1    /    ART DIRECTION',30,45);
  c.fillRect(601,0,423,h);c.fillStyle='#f7f4e9';c.font='18px Arial';c.fillText('●   Discovery call',639,39);
  c.fillStyle='#244b3a';c.fillRect(25,78,283,343);
  c.fillStyle='#f6d998';c.beginPath();c.arc(166,202,92,0,Math.PI*2);c.fill();
  c.fillStyle='#e29a6f';c.fillRect(25,216,283,205);
  c.fillStyle='#244b3a';
  for(let i=0;i<9;i++){
    c.beginPath();c.ellipse(67+i*16,264-i*17,56,9,-1.3+i*.14,0,Math.PI*2);c.fill()
  }
  c.fillStyle='#fff7e7';c.font='italic 64px Georgia';c.fillText('Solana',65,380);
  c.fillStyle='#bd7c56';c.fillRect(323,78,248,155);c.fillStyle='#f4ca9c';
  for(let i=0;i<9;i++){c.beginPath();c.arc(447,218,25+11*i,Math.PI,2*Math.PI);c.lineWidth=4;c.strokeStyle='#f1cda4';c.stroke()}
  c.fillStyle='#dbceac';c.fillRect(323,248,248,173);c.fillStyle='#26493a';c.font='italic 116px Georgia';c.fillText('Aa',377,367);
  for(let i=0;i<5;i++){c.fillStyle=['#244b3a','#83a187','#f6d998','#e29a6f','#ac664d'][i];c.fillRect(25+i*111,445,104,73)}
  c.font='bold 17px Arial';c.fillStyle=C.ink;c.fillText('BOTANICAL    /    WARM    /    TACTILE',25,552);
  for(let i=0;i<3;i++){c.fillStyle=i===2?'#ef7159':'#374442';c.beginPath();c.arc(750+62*i,543,23,0,Math.PI*2);c.fill()}
  c.strokeStyle='white';c.lineWidth=4;c.beginPath();c.roundRect(745,530,10,17,5);c.moveTo(740,543);c.arc(750,543,10,Math.PI,0,true);c.stroke();
  c.strokeRect(800,537,17,13);c.beginPath();c.arc(874,550,13,3.8,5.65);c.stroke();
});
const call=mesh(studio,new T.PlaneGeometry(.43,.54),new T.MeshBasicMaterial({map:target.texture,toneMapped:false}),1.17,1.4,-.392);
box(studio,.085,.04,.05,.8,1.80,-.43,M.ink,.012);mesh(studio,new T.CircleGeometry(.008,16),mat('#222d35'),.8,1.801,-.398);
box(studio,.052,.41,.055,-.23,1.035,-.42,M.ink);box(studio,.3,.02,.19,-.23,.851,-.34,M.ink);
const second=box(studio,.72,.63,.04,-.28,1.38,-.34,M.ink,.02);second.rotation.y=.18;
const brief=print(studio,.66,.56,-.275,1.38,-.309,(c,w,h)=>{c.fillStyle='#f4f0e6';c.fillRect(0,0,w,h);c.fillStyle=C.ink;c.font='bold 70px Arial';c.fillText('THE BRIEF',65,130);c.font='italic 81px Georgia';c.fillText('Solana',65,248);c.fillStyle='#275645';c.fillRect(65,300,880,8);
  c.font='43px Arial';['A botanical identity','Sun-washed colours','An editorial storefront'].forEach((t,i)=>c.fillText(t,65,421+i*110));c.strokeStyle='#a5a198';for(let i=0;i<10;i++){c.beginPath();c.moveTo(65,800+i*40);c.lineTo(900,800+i*40);c.stroke()}});brief.rotation.y=.18;
notebook(studio,1.5,.19);mug(studio,.046,.2);
contact(studio,.8,.205,.86,.26,.8385);contact(studio,1.5,.19,.45,.45,.839);
const halo=mat('#ffdb97');halo.emissive.set('#ffaf50');halo.emissiveIntensity=3;
cylinder(studio,.134,.134,.006,1.68,1.451,-.28,halo);
vessel(studio,.287,.84,-.12,.058,.116,M.green);
for(let j=0;j<6;j++)cylinder(studio,.005,.005,.19+j*.008,.256+j*.012,.97,-.12, j%2?M.brass:M.ink).rotation.z=.2-j*.075;

const callDesk=studio.children.slice(firstProp);
// Shelving, framed tactile originals and pinboard set foreground/middle/background depth.
box(studio,3.4,.55,.45,1.55,.36,-2.1,M.green);box(studio,3.48,.035,.48,1.55,.655,-2.1,M.oak);
for(let i=0;i<4;i++){box(studio,.81,.51,.02,.28+i*.85,.37,-1.86,M.green,.012);box(studio,.13,.012,.02,.28+i*.85,.55,-1.84,M.brass,.003)}
for(let i=0;i<3;i++){const x=-.8+i*1.3;box(studio,1.08,1.35,.035,x,2.1,-2.4,M.oak,.008);print(studio,1.0,1.27,x,2.1,-2.375,(c,w,h)=>{c.fillStyle='#fff7e7';c.fillRect(0,0,w,h);c.fillStyle=[C.blue,C.pink,C.green][i];c.fillRect(80,80,w-160,h*.55);c.save();c.beginPath();c.rect(80,80,w-160,h*.55);c.clip();
  c.fillStyle=[C.yellow,C.blue,'#74D9DF'][i];
  for(let j=0;j<6;j++){
    c.beginPath();c.ellipse(180+138*j,h*(.25+.02*j),96,i===1?355:248,-.52+j*.18,0,Math.PI*2);c.fill()
  }
  c.fillStyle='#fff7e7';c.font='italic 210px Georgia';c.fillText(['Play','Story','2B1'][i],200,590);c.restore();c.fillStyle=C.ink;c.font='bold 70px Arial';c.fillText(['MAKE ROOM','STAY CURIOUS','2B1 / IDEAS'][i],65,h*.78);c.font='italic 55px Georgia';c.fillText('for something different.',65,h*.86)})}
for(const y of [1.0,1.55,2.1,2.65])box(studio,.9,.035,.32,3.62,y,-2.12,M.oak);
for(let i=0;i<10;i++)box(studio,.055,.25+(i%3)*.04,.18,3.3+i*.057,1.7,-2.13,mat([C.blue,C.cream,C.pink,C.green][i%4]),.003);
// Lamp has a modeled gooseneck, spun shade and local warm light.
cylinder(studio,.11,.12,.022,1.74,.845,-.25,M.ink);line(studio,[[1.74,.85,-.25],[1.75,1.2,-.25],[1.68,1.62,-.28]],.012,M.brass);mesh(studio,new T.ConeGeometry(.14,.18,32,1,true),M.ink,1.68,1.54,-.28);const practical=new T.PointLight('#ffc487',1.17,2,2);practical.position.set(1.68,1.418,-.28);studio.add(practical);
for(const z of [-2.4,0,2.4]){box(studio,.1,3.5,.07,-3,1.75,z,M.ink);box(studio,.03,3.4,2.3,-3.03,1.75,z+1.15,sky).castShadow=false}
for(let j=0;j<12;j++)box(studio,.038,3.62,.13,-2.61+.118*j,1.81,-2.36,M.oak,.008);
for(let i=0;i<8;i++)box(studio,.085,.045,4.77,-2.95,.78+i*.34,0,M.ink,.005).rotation.z=.32;
for(let i=0;i<9;i++)box(studio,.07,.1,7,-2.5+i*.8,3.55,.5,M.oak);

async function person(id,gender,s,x,z){const [g,a]=await Promise.all([loader.loadAsync('/experience/assets/people/'+id+(innerWidth<650?'.low.glb':'.mid.glb')),loader.loadAsync('/experience/assets/people/rocketbox-anims-'+gender+'.glb')]);const root=g.scene;root.rotation.y=Math.PI;s.add(root);root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});actors.push({s,root,pose:seat(root,a.animations,gender==='female',x,z)});return root}
let assetsReady=false;
async function assets(){const [woman,man,plant]=await Promise.all([person('Female_Adult_01','female',home,1,.698),person('Male_Adult_01','male',studio,.8,.74),loader.loadAsync('/experience/assets/plant/potted-plant.gltf')]);const source=plant.scene,bounds=new T.Box3().setFromObject(source),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());source.position.set(-center.x,-bounds.min.y,-center.z);for(const [s,x,y,z,h]of [[home,-2.5,.9,2.8,.45],[home,2.52,.9,2.68,.69],[home,-.11,.9,2.62,.49],[studio,1.89,.02,-1.33,1.18],[studio,2.7,.68,-2.1,.65],[studio,-1.9,0,-1.8,1.3]]){const g=new T.Group();g.add(source.clone(true));g.scale.setScalar(h/size.y);g.position.set(x,y,z);s.add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})}assetsReady=true;canvas.dataset.assetState="ready";wake();}
for(const [kind,key]of [['color','map'],['normal','normalMap'],['rough','roughnessMap']])tex.load('/experience/assets/materials/wood-'+kind+'.webp',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.45,.45);if(kind==='color'){t.colorSpace=T.SRGBColorSpace;floorOak.color.set('#c4b9a6')}floorOak[key]=t;if(kind==='normal')floorOak.normalScale.set(.12,.12);floorOak.needsUpdate=true;wake()});

const vec=(...v)=>new T.Vector3(...v);
const paths={
  kitchen:new T.CatmullRomCurve3([vec(2.63,1.41,-1.65),vec(2.32,1.33,-1.19),vec(2.5,1.35,-.54),vec(2.62,1.51,.43),vec(1.63,1.58,1.39)]),
  studio:new T.CatmullRomCurve3([vec(2.56,1.61,1.54),vec(2.15,1.6,1.76),vec(1.71,1.56,1.82),vec(1.47,1.53,1.65)])
};

const stage={renderer,chair,scene,mesh,box,mat,print,contact,vessel,line,cylinder,M,C,home,studio,board,call,display,vec,light,env};
const {gallery,entrance,exhibit}=buildSpaces(stage);
const design=designSequence(stage);
const smooth=T.MathUtils.smoothstep;
let lastCall=-1;
let glance={x:0,y:0};
function render({progress,animationTime,still,reducedMotion=false,pointer=glance}){
  if(disposed||!assetsReady||!canvas.clientWidth||!canvas.clientHeight)return;
  // Measure frames, not the two renders within a transition. A resolution
  // change between the two views would misalign the captured buffers.
  const now=performance.now(),delta=now-prevTime;prevTime=now;
  if(!warming&&!lightweight&&delta>85&&delta<320&&++slow>=7){
    lightweight=true;
    renderer.setPixelRatio(Math.min(.95,1220/canvas.clientWidth));canvas.dataset.quality='adaptive';
  }
  glance=pointer;
  const {first,second,edit:index,mix}=window.CinematicJourney.shots(progress,reducedMotion);
  const clock={animationTime,still};
  draw({...first,...clock});
  if(second){
    edit.capture('a');
    draw({...second,...clock});
    edit.capture('b');
    edit.composite(index,mix);
  }
}
function draw({shot,local,progress,camera:p,door,animationTime:time,still}){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w!==width||h!==height){
    width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;
  }
  const portrait=smooth(1.35-camera.aspect,0,.85);
  const kitchen=shot===0||shot===1||shot===5;
  const making=shot===4;
  const room=shot===6?gallery:kitchen?home:studio;
  if(room===studio)for(const prop of callDesk)prop.visible=!making;
  const pan=kitchen?p:shot===3?p:0;
  camera.position.copy(paths[kitchen?'kitchen':'studio'].getPointAt(pan));
  const gaze=kitchen?vec(1.47-.47*portrait,1.113,.49).lerp(vec(1,1.068,.322),smooth(pan,.21,.99)):
    vec(.78,1.285,.01).lerp(vec(.926,1.328,-.137),pan);
  const profile=Math.exp(-Math.pow((pan-.56)/.25,2));
  if(kitchen)gaze.y+=.092*profile+.068*Math.exp(-Math.pow((pan-.81)/.109,2))-.07*portrait*(1-pan);
  camera.fov=(kitchen?29+6.6*profile:33)+(kitchen?9:25)*portrait;
  if(!kitchen)gaze.x+=portrait*(.053-.065*pan);
  const focus=kitchen?vec(1,1.29,.57).lerp(vec(1,1,.165),smooth(pan,.64,.98)):vec(.88,1.4,-.23);
  if(shot===3){
    // Continue the lateral track through the call, looking towards the next bay.
    camera.position.x-=.36*smooth(p,.64,1);
    gaze.x-=.28*smooth(p,.65,1);
  }
  if(shot===2)entrance(camera,gaze,focus,p,door,portrait);
  if(shot===6)exhibit(camera,gaze,focus,p,portrait,wake);
  if(shot===0){const near=smooth(progress,.135,.18);camera.fov+=portrait*15*near;gaze.z-=portrait*.104*near}
  if(shot===1){
    const closer=smooth(local,.046,.98);
    camera.position.lerp(vec(1.294,1.279,.806),closer);
    gaze.lerp(vec(1,1.004,.092),closer);
    camera.fov+=portrait*(15+13*closer);
    gaze.z-=portrait*.104;
  }
  if(shot===5){
    const closer=1-smooth(local,.29,.675);
    camera.position.lerp(vec(1.29,1.27,.81),closer);
    gaze.lerp(vec(1,1.004,.092),closer);
    camera.fov+=portrait*(13+11*closer)*smooth(local,0,.14)*(1-smooth(local,.48,.77));
    gaze.z-=portrait*.095*(1-smooth(local,.48,.77));
  }
  if(room!==gallery){
    const approval=shot===5?smooth(local,.54,.83):0;
    // Body acting continues through rests. Scrubbing directs the larger actions.
    const acting=shot===3?local:shot===2?0:shot===5?.7+.26*local:shot===4?.46+.33*local:progress/.30;
    for(const a of actors){
      if(a.s===studio&&kitchen)continue;
      if(a.s===home&&making)continue;
      a.pose(acting,room===studio&&!making,approval,time);
      if(a.s===studio)a.root.position.x+=making?-1.68:0;
    }
    design.update(shot,local,camera,gaze,focus,portrait);
    // Cross the plane of the designer's screen and back out through the client's laptop.
    if(making||shot===5){
      const match=making?smooth(local,.707,1):1-smooth(local,0,.207);
      const plane=making?vec(-.92,1.399,-.312):vec(1,.9826,.05972);
      const normal=making?vec(0,0,1):vec(0,.129634,.99156);
      // Keep the same region of the design in frame on both screens. On narrow
      // phones follow the bottle at x=792 of 1024 instead of cropping into blank space.
      const screenWidth=making?1.17:.414;
      const offset=Math.min(1-Math.min(1,camera.aspect/1.65),.54);
      plane.x+=screenWidth*.5*offset*smooth(1.35-camera.aspect,0,.55);
      const distance=screenWidth*.803/Math.max(1,camera.aspect/1.65);
      camera.position.lerp(plane.clone().addScaledVector(normal,distance),match);
      gaze.lerp(plane,match);focus.lerp(plane,match);
      camera.fov+=(36-camera.fov)*match;
    }
    if(room===studio&&!making&&(lastCall<0||Math.abs(time-lastCall)>.055||still||Math.abs(progress-(lastProgress??0))>.003)){
      portraitCamera.position.set(1.047,1.384,-.58);portraitCamera.lookAt(1,1.274,.6);
      renderer.setRenderTarget(target);renderer.render(home,portraitCamera);renderer.setRenderTarget(null);lastCall=time;
    }
  }
  lastProgress=progress;
  // Raise the focal subject above the mobile caption and leave room for the offer.
  const shift=shot===0?.202-.075*smooth(progress,.056,.173):shot===6?0:.127;
  camera.setViewOffset(w,h,0,h*portrait*shift*(making?1-smooth(local,.707,1):shot===5?smooth(local,0,.207):1),w,h);
  // The visitor leans a little; the subject stays where it is.
  camera.position.x+=glance.x*.05;camera.position.y-=glance.y*.03;
  camera.lookAt(gaze);camera.updateMatrixWorld();
  const focal=-focus.applyMatrix4(camera.matrixWorldInverse).z;
  if(lens&&!lightweight)lens(room,camera,focal,kitchen?5.6:shot===6?1.3:3.1);
  else renderer.render(room,camera);
  canvas.dataset.scene=['idea','vision','entry','discovery','making','approval','showroom'][shot];
}
let lastProgress;
// Compile every material and draw every shot and cut once while the loading screen
// is up. Doing this on first sight is what used to freeze the scroll for 1.7 s.
const frame=()=>new Promise(done=>requestAnimationFrame(done));
async function warm(step=()=>{}){
  await loaded;
  const targets=[lens?.target??null,target];
  let done=0;const total=11+targets.length*3;
  for(const buffer of targets)for(const s of [home,studio,gallery]){
    renderer.setRenderTarget(buffer);const ready=renderer.compileAsync(s,camera);renderer.setRenderTarget(null);
    await ready;step(++done/total);
  }
  warming=true;
  // The showroom goes first and last: its poster arrives in between.
  for(const progress of [.95,.09,.23,.30,.36,.46,.52,.6,.74,.81,.96]){
    if(disposed)return;
    render({progress,animationTime:0,still:true});step(++done/total);await frame();
  }
  warming=false;lastCall=-1;
}
const loaded=assets();
loaded.catch(e=>{console.error(e);fail()});
function dispose(){
  disposed=true;canvas.removeEventListener('webglcontextlost',fail);
  for(const s of [home,studio,gallery])s.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  edit.dispose();lens?.dispose();env.dispose();target.dispose();renderer.dispose();
}
return {render,warm,dispose};
}
