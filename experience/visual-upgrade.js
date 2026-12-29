import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

// Original 2B1 room detailing + self-hosted MIT Rocketbox humans / CC0 Poly Haven wood.
// Provenance, modifications and checksums: /docs/ASSET-LICENSES.json.
export function installVisualUpgrade({scene,renderer,canvas,wood,blue,black,placeholders,mixers,invalidate,mobile}) {
  let disposed=false,loaded=0,failed=false;
  const actors=[],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const textureLoader=new THREE.TextureLoader();
  canvas.dataset.assetState='loading';
  const cream=new THREE.MeshStandardMaterial({color:'#e8dfcd',roughness:.93});
  const plaster=new THREE.MeshStandardMaterial({color:'#c9c3b7',roughness:.95});
  const linen=new THREE.MeshStandardMaterial({color:'#afa18c',roughness:1});
  const brass=new THREE.MeshStandardMaterial({color:'#9a7c45',roughness:.36,metalness:.72});
  const green=new THREE.MeshStandardMaterial({color:'#274c37',roughness:.8,side:THREE.DoubleSide});
  function cuboid(w,h,d,x,y,z,material){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
  }
  function rounded(w,h,d,x,y,z,material,r=.06){
    const shape=new THREE.Shape(),a=w/2,b=h/2;
    shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);
    shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r);
    shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,steps:1,curveSegments:5});
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z-d/2);m.castShadow=m.receiveShadow=true;scene.add(m);return m;
  }
  const floorMaterial=wood.clone();floorMaterial.color.set('#dfcbb0');
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(15,16),floorMaterial);floor.rotation.x=-Math.PI/2;floor.position.set(60,.112,1);floor.receiveShadow=true;scene.add(floor);
  // Existing room shells are retained; these thin finishes give home and studio distinct materials.
  cuboid(8.6,5.8,.04,57.9,3,-4.84,cream);
  cuboid(5.9,5.8,.04,64.8,3,-4.82,plaster);
  cuboid(15,.12,.12,60,.2,-4.76,wood);
  cuboid(.1,5.8,7.2,54,3,-1.3,cream);
  cuboid(5.2,.04,3.4,59.8,.14,1.5,linen);
  // A real window recess, frame, sill and exterior depth; no photographic room backdrop.
  const sky=new THREE.MeshBasicMaterial({color:'#bdcdd4'});
  cuboid(.03,3.9,3.6,54.08,3.3,-1.4,sky);
  for(const z of [-3.25,-1.4,.45])cuboid(.15,4.1,.07,54.16,3.3,z,wood);
  for(const y of [1.27,5.33])cuboid(.19,.09,3.8,54.18,y,-1.4,wood);
  cuboid(.42,.12,4,54.23,1.23,-1.4,wood);
  // Cobalt portal ties the adjacent studio workstation into the same architectural space.
  for(const x of [62.35,66.6])cuboid(.18,5.5,.2,x,2.85,-4.62,blue);
  cuboid(4.5,.18,.22,64.5,5.52,-4.62,blue);
  for(let i=0;i<14;i++)cuboid(.07,2,.1,62.5+i*.29,4.35,-4.55,wood);
  cuboid(2.8,.09,.62,56.6,2.35,-4.43,wood);
  const accents=['#1254B8','#EE7F9E','#F2B638','#04895F','#ded4bd'];
  for(let i=0;i<9;i++){
    const m=new THREE.MeshStandardMaterial({color:accents[i%5],roughness:.84});
    const book=cuboid(.13,.42+(i%3)*.06,.32,55.45+i*.19,2.63,-4.39,m);book.rotation.z=i===7?-.13:0;
  }
  // Original brand artwork. Text stays in the accessible HTML narrative.
  const art=document.createElement('canvas');art.width=768;art.height=1024;const ctx=art.getContext('2d');
  ctx.fillStyle='#FFF7E7';ctx.fillRect(0,0,768,1024);ctx.fillStyle='#1254B8';ctx.fillRect(70,60,550,720);
  ctx.fillStyle='#EE7F9E';ctx.beginPath();ctx.arc(520,510,180,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#F2B638';ctx.lineWidth=18;ctx.beginPath();for(let i=0;i<11;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?72:170;ctx.lineTo(310+Math.cos(a)*r,350+Math.sin(a)*r)}ctx.stroke();
  ctx.fillStyle='#101010';ctx.font='bold 76px sans-serif';ctx.fillText('MAKE ROOM',62,880);ctx.font='italic 64px Georgia';ctx.fillText('for an idea.',62,956);
  const artTexture=new THREE.CanvasTexture(art);artTexture.colorSpace=THREE.SRGBColorSpace;
  cuboid(1.8,2.4,.09,56.3,3.95,-4.67,wood);
  const artwork=new THREE.Mesh(new THREE.PlaneGeometry(1.68,2.25),new THREE.MeshStandardMaterial({map:artTexture,roughness:.85}));artwork.position.set(56.3,3.95,-4.61);scene.add(artwork);
  // Upholstered backs, five-star bases and armrests improve the existing chair blocking.
  for(const [x,z] of [[60,-.45],[64,-2.4]]){
    rounded(.88,.74,.14,x,1.23,z+.35,linen,.12);
    rounded(.89,.14,.8,x,.81,z,linen,.06);
    for(const side of [-1,1]){rounded(.12,.08,.62,x+side*.48,1.03,z,black,.03);cuboid(.045,.26,.05,x+side*.48,.89,z+.2,black)}
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,spoke=cuboid(.055,.055,.7,x+Math.sin(a)*.2,.14,z+Math.cos(a)*.2,black);spoke.rotation.y=a;
      const wheel=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),black);wheel.position.set(x+Math.sin(a)*.55,.12,z+Math.cos(a)*.55);scene.add(wheel);
    }
  }
  // Keyboards, desk accessories, lamp and real geometric foliage provide close-up detail.
  const keyMatrices=[];
  for(const [x,z] of [[60,-.85],[64,-2.95]]){
    rounded(1.25,.045,.4,x,1.29,z,black,.025);
    for(let row=0;row<4;row++)for(let col=0;col<12;col++)keyMatrices.push(new THREE.Matrix4().compose(new THREE.Vector3(x+(x===64?20:0)-.52+col*.094,1.326,z-.12+row*.08),new THREE.Quaternion(),new THREE.Vector3(.073,.012,.058)));
    const mouse=new THREE.Mesh(new THREE.SphereGeometry(.11,16,10),cream);mouse.scale.set(.8,.36,1.3);mouse.position.set(x+.9,1.32,z);scene.add(mouse);
  }
  const keys=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),cream,keyMatrices.length);keyMatrices.forEach((matrix,i)=>keys.setMatrixAt(i,matrix));scene.add(keys);
  cuboid(.025,1.4,.025,57.8,1.95,-2.9,brass);
  const lamp=new THREE.Mesh(new THREE.ConeGeometry(.32,.32,32,1,true),black);lamp.position.set(57.8,2.68,-2.9);scene.add(lamp);
  const deskGlow=new THREE.PointLight('#ffd8a2',5,3.4,2);deskGlow.position.set(57.8,2.48,-2.9);scene.add(deskGlow);
  const sculpture=new THREE.Mesh(new THREE.TorusKnotGeometry(.38,.1,80,10),blue);sculpture.position.set(65.85,1.65,-3.7);sculpture.castShadow=true;scene.add(sculpture);
  // A single tight shadow frustum covers both actual character workspaces.
  const daylight=new THREE.DirectionalLight('#ffebd2',2.6);daylight.position.set(54,8,3);daylight.target.position.set(61,0,-2);daylight.castShadow=true;
  daylight.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);Object.assign(daylight.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.1,far:25});
  daylight.shadow.bias=-.00015;daylight.shadow.normalBias=.025;scene.add(daylight,daylight.target);
  scene.environmentIntensity=.65;
  // Load only the selected quality level, with embedded WebP and meshopt-compressed geometry.
  const lod=mobile||navigator.connection?.saveData?'low':'mid';
  const directory='/experience/assets/people/';
  async function loadPerson(id,gender,x,z,index){
    try{
      const [human,animation]=await Promise.all([loader.loadAsync(directory+id+'.'+lod+'.glb'),loader.loadAsync(directory+'rocketbox-anims-'+gender+'.glb')]);
      if(disposed)return;
      const root=human.scene,scale=1.5;root.scale.setScalar(scale);root.rotation.y=Math.PI;scene.add(root);
      root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;for(const m of [].concat(o.material)){if(m.transparent){m.alphaTest=.04;o.renderOrder=1}}}});
      const clip=animation.animations.find(c=>c.name==='sit_table_idle')||animation.animations[0];
      const mixer=new THREE.AnimationMixer(root);mixer.clipAction(clip).play();mixer.setTime(0);root.updateMatrixWorld(true);
      // Match the animated pelvis to the chair rather than assuming a source rig origin.
      let hips;root.traverse(o=>{if(o.isBone&&/pelvis/i.test(o.name))hips=o});
      const hip=hips?hips.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(0,.9*scale,0);
      root.position.set(x-hip.x,.88-hip.y,z-.1-hip.z);
      root.updateMatrixWorld(true);
      actors.push({root,mixer,hips});mixers.push(mixer);
      placeholders[index].root.visible=false;placeholders[index].mixer.stopAllAction();
      const at=mixers.indexOf(placeholders[index].mixer);if(at>=0)mixers.splice(at,1);
      loaded++;canvas.dataset.humans=String(loaded);canvas.dataset.characterLod=lod;
      canvas.dataset.assetState=failed?'partial':loaded===2?'ready':'loading';renderer.shadowMap.needsUpdate=true;invalidate();
    }catch(error){failed=true;canvas.dataset.assetState='partial';console.warn('3D character unavailable; labeled geometry fallback retained.',error);invalidate()}
  }
  async function loadPlant(){
    try{
      const gltf=await loader.loadAsync('/experience/assets/plant/potted-plant.gltf');if(disposed)return;
      const plant=gltf.scene,bounds=new THREE.Box3().setFromObject(plant),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
      plant.position.set(-center.x,-bounds.min.y,-center.z);
      const pot=new THREE.Group();pot.add(plant);pot.scale.setScalar(1.35/size.y);pot.position.set(86.2,.12,-.15);scene.add(pot);
      plant.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      const deskPot=pot.clone(true);deskPot.scale.setScalar(.42/size.y);deskPot.position.set(56.5,2.4,-4.35);scene.add(deskPot);
      canvas.dataset.plant='ready';renderer.shadowMap.needsUpdate=true;invalidate();
    }catch(error){canvas.dataset.plant='unavailable';console.warn('Optional plant asset unavailable.',error)}
  }
  async function loadOriginalSculpture(){
    try{
      const gltf=await loader.loadAsync('/experience/assets/custom/idea-star.glb');if(disposed)return;
      const original=gltf.scene;original.scale.setScalar(.52);original.position.set(85.85,1.245,-3.7);original.rotation.y=-.25;
      cuboid(.95,1.13,1.05,85.85,.68,-3.7,cream);
      original.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(original);sculpture.visible=false;
      canvas.dataset.originalAsset='idea-star';renderer.shadowMap.needsUpdate=true;invalidate();
    }catch(error){canvas.dataset.originalAsset='unavailable';console.warn('Original sculpture preview unavailable; prior abstract object retained.',error)}
  }
  const start=()=>{loadPerson('Female_Adult_01','female',60,-.45,0);loadPerson('Male_Adult_01','male',84,-2.4,1);loadPlant();loadOriginalSculpture()};
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start()}},{rootMargin:'250px'});
  observer.observe(canvas);
  const maps={};
  for(const [kind,key] of [['color','map'],['normal','normalMap'],['rough','roughnessMap']]){
    textureLoader.load('/experience/assets/materials/wood-'+kind+'.webp',texture=>{
      if(disposed){texture.dispose();return}texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(4,4);texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      if(kind==='color')texture.colorSpace=THREE.SRGBColorSpace;
      floorMaterial[key]=texture;floorMaterial.needsUpdate=true;maps[kind]=texture;
      if(kind==='normal')floorMaterial.normalScale.set(.35,.35);
      if(kind==='color'){const desk=texture.clone();desk.repeat.set(.7,.7);desk.needsUpdate=true;wood.map=desk;wood.color.set('#c8ac88');wood.needsUpdate=true}
      invalidate();
    },undefined,()=>{canvas.dataset.materialFallback='true'});
  }
  return {
    tick(time){
      if(actors[0]?.hips)canvas.dataset.humanPose=actors[0].hips.quaternion.toArray().map(n=>n.toFixed(4)).join(',');
      sculpture.rotation.y=time*.13;
    },
    dispose(){disposed=true;observer.disconnect();actors.forEach(a=>a.mixer.stopAllAction())}
  };
}
