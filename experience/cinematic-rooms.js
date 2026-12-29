import * as THREE from './vendor/three.module.js';

// Original agency geometry. No additional downloads or character replacements.
export function installCinematicRooms({scene,camera,renderer,canvas,display,homeScreen,phoneScreen,ideaTexture}) {
 const palette={cream:'#FFF7E7',ink:'#101010',blue:'#1254B8',sky:'#74D9DF',pink:'#EE7F9E',green:'#04895F',yellow:'#F2B638'};
 const mat=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new THREE.MeshStandardMaterial({color,roughness:k==='blue'?.38:.74,metalness:k==='blue'?.12:0})]));
 const timber=new THREE.MeshStandardMaterial({color:'#855c3e',roughness:.6});
 const metal=new THREE.MeshStandardMaterial({color:'#262d32',roughness:.32,metalness:.7});
 const glow=new THREE.MeshBasicMaterial({color:'#ffe7bc',toneMapped:false});
 const group=new THREE.Group();group.name='2B1 original cinematic environments';scene.add(group);
 const cube=new THREE.BoxGeometry(1,1,1);
 function box(w,h,d,x,y,z,m,parent=group){const o=new THREE.Mesh(cube,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function shape(points,depth,x,y,z,m){const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:16}),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);return o}
 function star(r){return Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;return[Math.cos(a)*rr,Math.sin(a)*rr]})}
 function label(text,w,h,x,y,z,background=palette.blue,color=palette.cream){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,1024,256);ctx.fillStyle=color;ctx.font='bold 68px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,128,960);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));o.position.set(x,y,z);group.add(o);return o}

 // Warm home: dimensional notebook pages, pencil, real cup handle, laptop base and soft curtains.
 box(1.15,.045,.8,58.4,1.34,-1.45,timber).rotation.y=-.12;
 for(let i=0;i<4;i++)box(1.08,.008,.75,58.4,1.37+i*.009,-1.45,mat.cream).rotation.y=-.12;
 const sketch=label('What if…',.85,.25,58.4,1.42,-1.45,palette.cream,palette.ink);sketch.rotation.x=-Math.PI/2;
 const pencil=box(.025,.025,.62,59.15,1.37,-1.5,mat.yellow);pencil.rotation.y=.4;
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.13,.032,8,20),mat.cream);handle.position.set(57.9,1.43,-1.5);group.add(handle);
 const coffee=new THREE.Mesh(new THREE.CircleGeometry(.143,24),new THREE.MeshStandardMaterial({color:'#25160e',roughness:.25}));coffee.rotation.x=-Math.PI/2;coffee.position.set(57.7,1.585,-1.5);group.add(coffee);
 box(2.65,.055,1.2,60,1.27,-1.94,metal);
 // Curtain folds are actual shallow curved geometry, not a flat image.
 for(const z of [-3.6,.8])for(let i=0;i<7;i++){const fold=new THREE.Mesh(new THREE.CylinderGeometry(.105,.14,4.8,10),mat.cream);fold.scale.x=.55;fold.position.set(54.35,3,z+i*.1);group.add(fold)}
 const homeRim=new THREE.PointLight('#ffd6a5',12,11,2);homeRim.position.set(56.5,4.8,-.2);group.add(homeRim);
 box(.05,5.8,12,66.8,3,.5,new THREE.MeshStandardMaterial({color:'#b8a187',roughness:1}));
 box(3.3,3.7,.07,64.55,3.45,-4.65,new THREE.MeshBasicMaterial({color:'#b6c9d2'}));
 for(const x of [62.85,64.55,66.25])box(.07,3.85,.14,x,3.45,-4.52,timber);
 for(const y of [1.52,3.45,5.38])box(3.5,.07,.14,64.55,y,-4.52,timber);
 box(3.6,.14,.5,64.5,1.5,-4.4,mat.cream);
 box(3.2,.12,.65,64.5,.98,-4.15,timber);
 for(const x of [63.1,65.9])box(.1,.95,.5,x,.48,-4.15,metal);
 for(let i=0;i<5;i++)box(.32,.09,.4,63.8,.12*i+1.12,-4.1,mat[['cream','blue','pink','yellow','cream'][i]]);

 // A separate agency interior with enough space to track around the retained seated actor.
 box(12,.2,15,84,-.03,.5,mat.blue);
 box(12,6,.18,84,3,-5.0,mat.cream);box(.18,6,14,89.8,3,1,mat.cream);
 box(12,.18,14,84,6,1,metal);
 for(let i=0;i<12;i++)box(.08,.14,12,78.5+i,5.86,.8,timber);
 for(const x of [79,84,89]){box(.05,.04,10,x,5.7,.7,glow);box(.1,5.6,.12,x,2.9,6,metal)}
 box(11,.1,.15,84,5.7,6,metal);
 const pane=new THREE.MeshPhysicalMaterial({color:'#bce6ef',transparent:true,opacity:.12,roughness:.1,metalness:.1,depthWrite:false});
 for(const x of [79.9,88.1])box(3.4,5.5,.04,x,2.8,6,pane);
 // Entrance leaves slide aside as the camera arrives, preserving the old physical doorway idea.
 const doors=[-1,1].map(side=>{const g=new THREE.Group();g.position.set(84+side*1.05,0,6);group.add(g);box(2.05,5.5,.05,0,2.8,0,pane,g);for(const x of [-1,1])box(.07,5.6,.10,x,2.8,0,mat.blue,g);box(2.1,.08,.1,0,5.6,0,mat.blue,g);return g});
 label('2B1 / CREATIVE HEADQUARTERS',6,.7,84,5.15,6.12);
 box(5.3,.025,4,84,.1,-2.2,new THREE.MeshStandardMaterial({color:'#dad0b7',roughness:1}));
 // Large editorial composition, green storage and sculptural glass pendants.
 shape([[-.8,-1.3],[.65,-1.3],[.8,-.7],[.68,-.1],[.8,.5],[.62,1.3],[-.8,1.26],[-.7,.5]],.055,82.1,3.35,-4.82,mat.sky).rotation.z=-.1;
 shape([[-.4,-1.4],[.1,-1.4],[.1,-.2],[.6,-.2],[.6,.28],[.1,.28],[.1,1.3],[-.4,1.3]],.10,84.2,3.5,-4.72,mat.blue).rotation.z=-.18;
 shape(star(.8),.15,85.9,4.0,-4.66,mat.yellow).rotation.z=-.15;
 shape([[-.7,-1],[.7,-1],[.7,.7],[.4,1],[-.6,.95]],.06,87.8,3.2,-4.78,mat.pink).rotation.z=.08;
 label('MAKE ROOM FOR THE UNEXPECTED',4.4,.45,84.5,5.25,-4.65,palette.cream,palette.ink);
 box(.8,1.15,4,89.15,.65,-2.5,mat.green);box(.92,.08,4.1,89.1,1.26,-2.5,mat.cream);
 for(let i=0;i<4;i++)box(.04,.055,.3,88.72,.97,-3.9+i,metal);
 for(const [x,y,z,c]of [[80.6,4.6,.4,'pink'],[87.4,4.9,-.8,'yellow'],[85.7,4.6,1.3,'sky']]){const o=new THREE.Mesh(new THREE.SphereGeometry(.42,24,16),new THREE.MeshPhysicalMaterial({color:palette[c],roughness:.2,metalness:.23,clearcoat:1}));o.position.set(x,y,z);o.castShadow=true;group.add(o);box(.018,6-y,.018,x,(6+y)/2,z,metal)}
 const studioKey=new THREE.SpotLight('#ffe7c3',110,22,.85,.7,1.4);studioKey.position.set(80,5.5,3);studioKey.target.position.set(84,1,-3);group.add(studioKey,studioKey.target);
 const studioFill=new THREE.PointLight('#b4dfe8',22,14,2);studioFill.position.set(88,4,-1);group.add(studioFill);

 // A fictional discovery-call interface: no third-party call or customer likeness is fabricated.
 const callCanvas=document.createElement('canvas');callCanvas.width=1024;callCanvas.height=600;const cc=callCanvas.getContext('2d');const callTexture=new THREE.CanvasTexture(callCanvas);callTexture.colorSpace=THREE.SRGBColorSpace;
 const call=new THREE.Mesh(new THREE.PlaneGeometry(1.86,1.08),new THREE.MeshBasicMaterial({map:callTexture,toneMapped:false}));call.position.set(84,2,-4.225);group.add(call);
 const miniIdea=new THREE.Mesh(new THREE.PlaneGeometry(.38,.5),new THREE.MeshBasicMaterial({map:ideaTexture}));miniIdea.position.set(83,2.8,-4.68);miniIdea.rotation.z=.13;group.add(miniIdea);
 let state='';function drawCall(pose){const key=pose.chapterIndex+':'+Math.floor(pose.local*5);if(state===key)return;state=key;const creation=pose.chapterIndex>=3,review=pose.chapterIndex===4;cc.fillStyle=palette.ink;cc.fillRect(0,0,1024,600);cc.fillStyle=palette.cream;cc.font='bold 34px Arial';cc.fillText(review?'2B1 / PRIVATE PREVIEW':creation?'2B1 / THE MAKING':'2B1 / DISCOVERY',40,52);
 cc.fillStyle=palette.blue;cc.fillRect(35,85,610,390);cc.fillStyle=palette.cream;cc.font='40px Georgia';cc.fillText(review?'Together, we make it yours.':creation?'A world taking shape.':'Your vision. Our direction.',65,170);cc.font='25px Arial';cc.fillText(review?(pose.local<.5?'Round 1 / consolidated direction':'Round 2 / final refinements'):creation?'Layout → Typography → Interaction':'Goals / Audience / Creative references',65,230);
 for(let i=0;i<4;i++){cc.fillStyle=[palette.sky,palette.pink,palette.yellow,palette.green][i];cc.fillRect(65+i*130,300,105,110-(i%2)*35)}
 cc.fillStyle='#353c44';cc.fillRect(675,85,310,390);cc.fillStyle=palette.sky;cc.beginPath();cc.arc(830,230,65,0,Math.PI*2);cc.fill();cc.fillStyle=palette.cream;cc.font='bold 38px Arial';cc.fillText(review?'REVIEW':'CLIENT',755,244);cc.font='20px Arial';cc.fillText(review?'Private project feedback':'Illustrative discovery call',690,410);cc.fillText(review?(pose.local>.7?'APPROVED FOR LAUNCH':'TWO CONSOLIDATED REVISION ROUNDS'):creation?'DESIGN IN PROGRESS':'VISION ALIGNED',45,550);callTexture.needsUpdate=true;}

 // Museum-like final room: actual project poster, phone, plinths and physical offer sign.
 for(const x of [-8.85,8.85])box(.08,5.7,16,x,2.9,-1,mat.cream);
 box(18,.035,18,0,.14,-1,new THREE.MeshStandardMaterial({color:'#172b49',roughness:.34,metalness:.16}));
 for(const x of [-7,7])box(.045,.04,15,x,.18,-.5,glow);
 box(3.4,.3,2.4,0,.35,-6,mat.blue);
 const phoneX=matchMedia('(max-width:760px)').matches?3.1:5.85;
 const showPhone=phoneScreen.clone();showPhone.material=phoneScreen.material.clone();showPhone.scale.setScalar(2.4);showPhone.position.set(phoneX,2.8,-8.3);group.add(showPhone);
 box(1.2,2.4,.15,phoneX,2.8,-8.4,metal);box(1.6,1.4,1.5,phoneX,.85,-8.3,mat.cream);
 const offer=label('THE EXPERIENCE / $1,500',5,.38,0,5.75,-8.9,palette.blue,palette.cream);
 shape(star(.95),.18,-6.1,2.5,-8.8,mat.yellow).rotation.y=.25;
 box(2,1.2,1.7,-6.1,.7,-8.6,mat.cream);
 // Camera-space *geometry* masks only the location swaps. No white flashes or photograph cuts.
 const wipe=new THREE.Group();camera.add(wipe);scene.add(camera);wipe.position.z=-.65;
 const wipeMats=[palette.blue,palette.cream,palette.pink].map(color=>new THREE.MeshBasicMaterial({color,depthTest:false,depthWrite:false,toneMapped:false}));
 const panels=wipeMats.map((m,i)=>{const s=new THREE.Shape();s.moveTo(-2,-2);s.lineTo(2,-2);for(let j=0;j<16;j++)s.lineTo(2-j*.267,2+(j%2?.04:-.035));s.closePath();const o=new THREE.Mesh(new THREE.ShapeGeometry(s),m);o.position.z=i*.008;o.renderOrder=100+i;wipe.add(o);return o});
 let phoneMap;
 return {tick(pose){drawCall(pose);doors.forEach((d,i)=>d.position.x=84+(i?1:-1)*(1.05+2.1*Math.max(0,Math.min(1,(pose.progress-.30)/.06))));
 wipe.visible=pose.wipe>.001;panels.forEach((panel,i)=>{panel.position.x=(1-pose.wipe)*(i%2?-5:5);panel.rotation.z=pose.transition==='paper'?(i-1)*.045:0;panel.material.color.set(pose.transition==='portal'?palette.blue:[palette.blue,palette.cream,palette.pink][i])});
 if(phoneScreen.material.map&&phoneMap!==phoneScreen.material.map){phoneMap=phoneScreen.material.map;showPhone.material.map=phoneMap;showPhone.material.color.set('white');showPhone.material.needsUpdate=true}
 call.visible=pose.room==='studio';canvas.dataset.room=pose.room;canvas.dataset.transition=pose.wipe.toFixed(3);canvas.dataset.cinematic='original-3d';
 renderer.toneMappingExposure=pose.room==='home'?.82:pose.room==='studio'?.86:.85;
 },offer,showPhone};
}
