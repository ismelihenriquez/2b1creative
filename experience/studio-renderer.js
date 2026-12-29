import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { Reflector } from './vendor/Reflector.js';
import { installVisualUpgrade } from './visual-upgrade.js';
import { installCinematicRooms } from './cinematic-rooms.js';

// Scroll-controlled architecture with locally hosted, licensed character and material upgrades.
export function createStudio(canvas, invalidate, onFailure) {
  const mobile = matchMedia('(max-width:760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'low-power', alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.35 : 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#cbd4d8');
  scene.fog = new THREE.Fog('#cbd4d8', 48, 110);
  const camera = new THREE.PerspectiveCamera(47, 1, .08, 140);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environmentTarget = pmrem.fromScene(environment, .04);
  scene.environment = environmentTarget.texture;
  scene.environmentIntensity = .45;
  environment.dispose();
  pmrem.dispose();

  let seed = 143;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function surface(base, grout = false) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
    const data = ctx.getImageData(0, 0, 512, 512);
    for (let i = 0; i < data.data.length; i += 4) {
      const noise = (random() - .5) * 17;
      for (let channel = 0; channel < 3; channel++) data.data[i + channel] += noise;
    }
    ctx.putImageData(data, 0, 0);
    if (grout) {
      ctx.strokeStyle = '#79766b50'; ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 510, 510);
      ctx.strokeStyle = '#fff4'; ctx.lineWidth = 1; ctx.strokeRect(4, 4, 506, 506);
    } else {
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = random() > .5 ? '#ffffff05' : '#00000006';
        ctx.fillRect(random() * 512, 0, 1 + random() * 3, 512);
      }
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const stoneMap = surface('#c5b9a1', true); stoneMap.repeat.set(40, 50);
  const wallMap = surface('#514c46'); wallMap.repeat.set(4, 2);
  const timberMap = surface('#756049'); timberMap.repeat.set(2, 14);
  const stone = new THREE.MeshStandardMaterial({ color: '#e9decb', map: stoneMap, roughness: .63, metalness: .06, bumpMap: stoneMap, bumpScale: .045 });
  const charcoal = new THREE.MeshStandardMaterial({ color: '#9d9690', map: wallMap, roughness: .85, bumpMap: wallMap, bumpScale: .035 });
  const black = new THREE.MeshStandardMaterial({ color: '#151b1e', roughness: .3, metalness: .65 });
  const wood = new THREE.MeshStandardMaterial({ color: '#c3ab89', map: timberMap, roughness: .55 });
  const blue = new THREE.MeshPhysicalMaterial({ color: '#1254B8', roughness: .23, metalness: .15, clearcoat: .55 });
  const pink = new THREE.MeshStandardMaterial({ color: '#EE7F9E', roughness: .63 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#b8d0d2', metalness: .18, roughness: .06, transparent: true, opacity: .15, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  const warm = new THREE.MeshBasicMaterial({ color: '#ffcc8e', toneMapped: false });
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  function box(w, h, d, x, y, z, material, shadow = true, parent = scene) {
    const mesh = new THREE.Mesh(boxGeometry, material);
    mesh.scale.set(w, h, d); mesh.position.set(x, y, z);
    mesh.castShadow = shadow; mesh.receiveShadow = true;
    parent.add(mesh); return mesh;
  }
  // One continuous stone courtyard and interior slab; the camera crosses the real doorway.
  box(70, .2, 85, 0, -.17, 10, stone, false);
  box(19, .16, 20, 0, .015, -1, stone, false);
  // A restrained planar reflection under a translucent stone surface, not a mirror floor.
  const reflection = new Reflector(new THREE.PlaneGeometry(18, 18), {
    textureWidth: mobile ? 256 : 512, textureHeight: mobile ? 256 : 512,
    color: 0xa69e8d, clipBias: .003, multisample: 0
  });
  reflection.rotation.x = -Math.PI / 2; reflection.position.set(0, .106, -1);
  scene.add(reflection);
  const floorTexture = stoneMap.clone(); floorTexture.repeat.set(10, 10);
  const floorFinish = stone.clone(); floorFinish.map = floorTexture; floorFinish.bumpMap = floorTexture;
  floorFinish.transparent = true; floorFinish.opacity = .79; floorFinish.depthWrite = false;
  const floorSkin = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), floorFinish);
  floorSkin.rotation.x = -Math.PI / 2; floorSkin.position.set(0, .109, -1); floorSkin.receiveShadow = true; scene.add(floorSkin);
  box(19, 6.5, .4, 0, 3.2, -10, charcoal);
  box(.4, 6.5, 19, 9.2, 3.2, -.5, charcoal);
  box(24, 1.35, 1.0, 0, 6.0, 8.05, charcoal);
  box(5.2, 5.35, .65, -9.4, 2.65, 8.1, charcoal);
  box(5.2, 5.35, .65, 9.4, 2.65, 8.1, charcoal);
  box(24.2, .28, 20, 0, 6.72, -.8, charcoal);
  box(18, .16, 18, 0, 6.15, -.8, new THREE.MeshStandardMaterial({ color: '#30291f', roughness: .85 }));

  // Shared instanced timber slats keep the ceiling rich without dozens of draw calls.
  const slats = new THREE.InstancedMesh(boxGeometry, wood, 64);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 64; i++) {
    matrix.compose(new THREE.Vector3(-8.7 + i * .277, 6.03, -.8), new THREE.Quaternion(), new THREE.Vector3(.13, .18, 17.7));
    slats.setMatrixAt(i, matrix);
  }
  slats.castShadow = true; slats.receiveShadow = true; scene.add(slats);
  // Glazed side wall and black mullions, open views to the courtyard planting.
  for (let z = -8; z <= 7; z += 3) {
    box(.1, 5.7, .1, -9.03, 3, z, black);
    box(.025, 5.5, 2.92, -9.03, 3, z + 1.48, glass, false);
  }
  box(.12, .12, 19, -9.03, 5.83, -.5, black);
  box(.12, .12, 19, -9.03, .2, -.5, black);
  // Fixed sidelights around the sliding central doors.
  for (const side of [-1, 1]) {
    box(3.4, 5.2, .025, side * 5.1, 2.73, 8.17, glass, false);
    for (const x of [3.37, 6.8]) box(.09, 5.45, .14, side * x, 2.73, 8.2, black);
  }
  box(13.7, .1, .2, 0, 5.45, 8.2, black);
  const doors = [-1, 1].map(side => {
    const group = new THREE.Group(); group.position.set(side * 1.67, 0, 8.28); scene.add(group);
    box(3.25, 5.3, .025, 0, 2.74, 0, glass, false, group);
    for (const x of [-1.65, 1.65]) box(.075, 5.4, .12, x, 2.73, 0, black, true, group);
    for (const y of [.1, 5.4]) box(3.37, .075, .12, 0, y, 0, black, true, group);
    box(.035, .85, .075, -side * 1.43, 2.55, .09, black, true, group);
    return group;
  });
  // Physical brand sign, drawn in native text rather than generated marketing claims.
  const signCanvas = document.createElement('canvas'); signCanvas.width = 2048; signCanvas.height = 180;
  const signContext = signCanvas.getContext('2d');
  const signTexture = new THREE.CanvasTexture(signCanvas); signTexture.colorSpace = THREE.SRGBColorSpace;
  function drawSign() {
    signContext.clearRect(0, 0, 2048, 180); signContext.fillStyle = '#e9d5bf';
    signContext.font = '500 94px Inter, Arial, sans-serif'; signContext.textAlign = 'center'; signContext.textBaseline = 'middle';
    signContext.fillText('2 B 1   C R E A T I V E', 1024, 90); signTexture.needsUpdate = true; invalidate();
  }
  drawSign(); document.fonts.ready.then(drawSign);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.5, .75), new THREE.MeshBasicMaterial({ map: signTexture, transparent: true, toneMapped: false }));
  sign.position.set(0, 6.04, 8.57); scene.add(sign);

  // TEMPORARY spatial blocking: one home office reused for the opening and return.
  box(15,.2,16,60,0,1,stone,false);
  box(15,6,.25,60,3,-5,charcoal);
  box(.25,6,16,67,3,1,charcoal);
  box(4.9,.16,2.8,60,1.15,-2,wood);
  for(const x of [57.95,62.05]) box(.15,1.2,2.8,x,.55,-2,black);
  box(2.55,1.48,.12,60,2.05,-2.5,black);
  box(.18,.5,.18,60,1.5,-2.5,black);box(1.1,.08,.6,60,1.27,-2.3,black);
  box(1.1,.04,.8,58,1.3,-1.6,stone);
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.19,.15,.33,24),stone);cup.position.set(57.7,1.42,-1.5);scene.add(cup);
  const paper=box(.7,.018,.9,58.1,1.34,-1.5,blue);paper.rotation.y=-.2;
  const starCanvas=document.createElement('canvas');starCanvas.width=starCanvas.height=256;
  const sc=starCanvas.getContext('2d');sc.fillStyle='#1254B8';sc.fillRect(0,0,256,256);sc.strokeStyle='#F2B638';sc.lineWidth=9;sc.beginPath();
  for(let i=0;i<11;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?35:85;sc.lineTo(128+Math.cos(a)*rr,128+Math.sin(a)*rr)}sc.stroke();
  const ideaTexture=new THREE.CanvasTexture(starCanvas);ideaTexture.colorSpace=THREE.SRGBColorSpace;
  const ideaMaterial=new THREE.MeshBasicMaterial({map:ideaTexture});
  const idea=new THREE.Mesh(new THREE.PlaneGeometry(.65,.85),ideaMaterial);idea.rotation.x=-Math.PI/2;idea.position.set(58.1,1.36,-1.5);scene.add(idea);
  const moodboard=box(3,2,.12,-4,2.8,-8.8,wood);
  const studioIdea=new THREE.Mesh(new THREE.PlaneGeometry(.65,.85),ideaMaterial);studioIdea.position.set(-4,2.9,-8.7);scene.add(studioIdea);
  box(5,.15,2,3,1.2,-7,wood);box(2.8,1.6,.15,3,2.2,-7.6,black);
  const homeLight=new THREE.PointLight('#ffe1af',35,18,2);homeLight.position.set(56,5,1);scene.add(homeLight);
  const screenCanvas=document.createElement('canvas');screenCanvas.width=1280;screenCanvas.height=720;
  const screenContext=screenCanvas.getContext('2d');const homeTexture=new THREE.CanvasTexture(screenCanvas);homeTexture.colorSpace=THREE.SRGBColorSpace;
  const homeScreen=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.35),new THREE.MeshBasicMaterial({map:homeTexture,toneMapped:false}));homeScreen.position.set(60,2.05,-2.42);scene.add(homeScreen);
  let screenState='';
  function drawHome(pose){const key=pose.chapterIndex+':'+Math.floor(pose.local*4);if(key===screenState)return;screenState=key;
    const c=screenContext;c.fillStyle='#FFF7E7';c.fillRect(0,0,1280,720);c.fillStyle='#101010';c.font='bold 42px Arial';c.fillText('2B1 Creative',70,80);c.font='54px Georgia';
    const labels=['An idea worth exploring.','Tell us what you imagine.','A shared creative direction.','Watch your world take shape.','Your private preview is ready.','Your world is live.'];
    c.fillText(labels[pose.chapterIndex]||'Creative direction',70,210);c.font='28px Arial';
    const notes=pose.chapterIndex===0?['Illustrative purchase only — no payment','Project secured · story simulation']:pose.chapterIndex===1?['Business → Audience → Vision','Creative preferences selected']:pose.chapterIndex===4?[pose.local<.5?'Round 1: direction and feedback':'Round 2: consolidated refinements',pose.local>.8?'Final approval':'Private preview review']:['Your idea. Your identity. Your experience.'];
    notes.forEach((n,i)=>c.fillText(n,70,310+i*65));c.fillStyle='#1254B8';c.fillRect(70,520,Math.min(1100,240+pose.local*850),40);homeTexture.needsUpdate=true;
  }

  // Original temporary articulated mannequins: actual meshes and AnimationMixer tracks.
  const skin=new THREE.MeshStandardMaterial({color:'#bd8d70',roughness:.8});
  const shirt=new THREE.MeshStandardMaterial({color:'#1254B8',roughness:.8});
  const trousers=new THREE.MeshStandardMaterial({color:'#252a31',roughness:.9});
  const mixers=[]; const animatedArms=[];
  function mannequin(x,z){
    const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
    function part(geometry,material,px,py,pz,parent=root){const m=new THREE.Mesh(geometry,material);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
    part(new THREE.BoxGeometry(.65,.75,.32),shirt,0,1.35,0);
    const head=new THREE.Group();head.name='head';head.position.set(0,1.94,0);root.add(head);
    part(new THREE.SphereGeometry(.23,20,16),skin,0,0,0,head);
    part(new THREE.SphereGeometry(.235,20,12,0,Math.PI*2,0,Math.PI*.48),trousers,0,.035,0,head);
    part(new THREE.SphereGeometry(.06,10,8),skin,0,-.025,-.22,head);
    for(const side of [-1,1]){
      const arm=new THREE.Group();arm.name=side<0?'armL':'armR';arm.position.set(side*.39,1.65,0);arm.rotation.x=.75;root.add(arm);
      part(new THREE.CapsuleGeometry(.095,.3,4,10),shirt,0,-.22,0,arm);
      const fore=new THREE.Group();fore.name=side<0?'foreL':'foreR';fore.position.y=-.44;fore.rotation.x=.8;arm.add(fore);animatedArms.push(fore);
      part(new THREE.CapsuleGeometry(.075,.28,4,10),skin,0,-.2,0,fore);part(new THREE.SphereGeometry(.09,10,8),skin,0,-.42,0,fore);
      part(new THREE.BoxGeometry(.23,.22,.55),trousers,side*.19,.88,-.2);part(new THREE.CapsuleGeometry(.11,.55,4,10),trousers,side*.19,.45,-.47);
      part(new THREE.BoxGeometry(.25,.13,.43),black,side*.19,.13,-.57);
    }
    box(.85,.12,.85,x,.78,z,black);box(.12,.72,.12,x,.36,z,black);
    const tracks=[new THREE.NumberKeyframeTrack('foreL.rotation[x]',[0,.6,1.2,1.8,2.4],[.8,.93,.79,.9,.8]),new THREE.NumberKeyframeTrack('foreR.rotation[x]',[0,.6,1.2,1.8,2.4],[.92,.8,.91,.79,.92]),new THREE.NumberKeyframeTrack('head.rotation[y]',[0,1.2,2.4],[.08,-.09,.08])];
    const mixer=new THREE.AnimationMixer(root);mixer.clipAction(new THREE.AnimationClip('Seated typing',2.4,tracks)).play();mixers.push(mixer);return {root,mixer};
  }
  const placeholders=[mannequin(60,-.45),mannequin(64,-2.4)];
  box(3,.16,1.8,64,1.15,-3.7,wood);box(2,1.2,.12,64,2,-4.3,black);
  box(.6,5,.6,62,2.5,1,charcoal);
  box(3,2,.12,65,2.8,-4.9,wood);
  const boardIdea=new THREE.Mesh(new THREE.PlaneGeometry(.6,.8),ideaMaterial);boardIdea.position.set(64.3,2.7,-4.81);scene.add(boardIdea);
  const fill=new THREE.PointLight('#74D9DF',35,12,2);fill.position.set(65,4,-2);scene.add(fill);
  for(let i=0;i<4;i++)box(.5,.7,.15,56.5+i*.7,2.7,-4.78,i%2?pink:blue);
  scene.add(new THREE.AmbientLight('#fff1dd',.25));
  const cameraPath=new THREE.CatmullRomCurve3([new THREE.Vector3(54.7,3.4,5),new THREE.Vector3(55.8,2.6,.8),new THREE.Vector3(58,2.7,-.5),new THREE.Vector3(60.8,3.1,2.8),new THREE.Vector3(63.2,2.7,1.8),new THREE.Vector3(66,2.8,1.2),new THREE.Vector3(64.5,2.3,-1),new THREE.Vector3(62,2.9,2),new THREE.Vector3(59,2.8,3.7)]);
  const lookPath=new THREE.CatmullRomCurve3([new THREE.Vector3(60,1.6,-.5),new THREE.Vector3(60,1.8,-.3),new THREE.Vector3(60,1.8,-1),new THREE.Vector3(62,2,-3),new THREE.Vector3(64,1.8,-4.5),new THREE.Vector3(64,1.7,-2.8),new THREE.Vector3(64,1.8,-3.5),new THREE.Vector3(60,2.3,-2),new THREE.Vector3(60,2.2,-2.4)]);
  const creationGroup=new THREE.Group();creationGroup.position.set(64,1.85,-3.7);scene.add(creationGroup);
  const modelGeometry=new THREE.IcosahedronGeometry(.45,1);
  const finalMaterial=new THREE.MeshStandardMaterial({color:'#74D9DF',metalness:.35,roughness:.25,transparent:true,opacity:0});
  const finishedModel=new THREE.Mesh(modelGeometry,finalMaterial);finishedModel.castShadow=true;creationGroup.add(finishedModel);
  const wireMaterial=new THREE.MeshBasicMaterial({color:'#F2B638',wireframe:true,transparent:true});
  creationGroup.add(new THREE.Mesh(modelGeometry,wireMaterial));
  const phoneOutline=new THREE.Shape();
  phoneOutline.moveTo(-.17,-.47);phoneOutline.lineTo(.17,-.47);phoneOutline.quadraticCurveTo(.225,-.47,.225,-.415);
  phoneOutline.lineTo(.225,.415);phoneOutline.quadraticCurveTo(.225,.47,.17,.47);phoneOutline.lineTo(-.17,.47);phoneOutline.quadraticCurveTo(-.225,.47,-.225,.415);
  phoneOutline.lineTo(-.225,-.415);phoneOutline.quadraticCurveTo(-.225,-.47,-.17,-.47);
  const phoneBody=new THREE.Mesh(new THREE.ExtrudeGeometry(phoneOutline,{depth:.055,bevelEnabled:false,curveSegments:8}),black);
  phoneBody.position.set(61.75,1.76,-2.3);phoneBody.castShadow=true;scene.add(phoneBody);
  box(.38,.04,.22,61.75,1.28,-2.35,black);
  const phoneScreen=new THREE.Mesh(new THREE.PlaneGeometry(.39,.84),new THREE.MeshBasicMaterial({color:'#111111',toneMapped:false}));phoneScreen.position.set(61.75,1.76,-2.24);scene.add(phoneScreen);
  const deviceCache=new Map();let desktopSource='',phoneSource='';
  function updatePortfolioScreens(){
    for(const [kind,mesh] of [['desktop',homeScreen],['mobile',phoneScreen],['desktop',display]]){
      const image=document.querySelector('#pair-'+kind+' img');if(!image)continue;const src=image.getAttribute('src');
      if(!src||deviceCache.get(mesh.uuid)===src)continue;deviceCache.set(mesh.uuid,src);
      new THREE.TextureLoader().load(src,t=>{t.colorSpace=THREE.SRGBColorSpace;if(mesh.material.map&&mesh.material.map!==homeTexture)mesh.material.map.dispose();mesh.material.map=t;mesh.material.color.set(0xffffff);mesh.material.needsUpdate=true;invalidate();});
    }
  }


  // The project display is part of the room, using the user's actual supplied artwork.
  box(mobile?6.8:9.65, mobile?3.85:5.48, .25, mobile?-1.1:0, 3.12, -9.65, black);
  box(10, .055, .2, 0, .32, -9.4, warm, false);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 5.29), new THREE.MeshBasicMaterial({ color: '#171d25', toneMapped: false }));
  display.position.set(0, 3.12, -9.5); scene.add(display);
  if(mobile){display.scale.setScalar(.7);display.position.x=-1.1;}
  const loader = new THREE.TextureLoader();
  loader.load('/experience/media/mazerance-desktop.jpg', texture => {
    texture.colorSpace = THREE.SRGBColorSpace; display.material.map = texture; display.material.color.set('#ffffff'); display.material.needsUpdate = true; invalidate();
  }, undefined, () => { /* The accessible project gallery remains available. */ });
  // Low sculptural cobalt seating and a rose half-disc on a limestone plinth.
  const seat = new THREE.Mesh(new THREE.TorusGeometry(1.4, .38, 12, 48, Math.PI * 1.55), blue);
  seat.rotation.x = -Math.PI / 2; seat.rotation.z = .4; seat.position.set(-4.6, .5, -2.3); seat.castShadow = seat.receiveShadow = true; scene.add(seat);
  box(1.55, 2.05, 1.35, -6.8, 1.08, 12, blue);
  box(5.4, .75, 1.6, 7.2, .43, 13, blue);
  box(2.6, .5, 1.7, 5.8, .35, -6.1, stone);
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(0, 3.4); shape.absarc(0, 1.7, 1.7, Math.PI / 2, -Math.PI / 2, true);
  const sculpture = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .24, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .035, bevelThickness: .035, curveSegments: 36 }), pink);
  sculpture.position.set(5.2, .62, -6.2); sculpture.rotation.y = -.2; sculpture.castShadow = sculpture.receiveShadow = true; scene.add(sculpture);
  // Long slim lights and recessed spots are restrained architectural details.
  for (const x of [-6, 6]) box(.045, .04, 13, x, 5.91, -.8, warm, false);
  for (const x of [-4, 0, 4]) for (const z of [-7, 0, 6]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .06, 12), warm); spot.position.set(x, 5.91, z); scene.add(spot);
  }
  // Garden planters and image-based foliage provide detail at a low geometry cost.
  box(3.6, .6, 12, -11.5, .18, 15, stone);
  box(3.6, .6, 12, 11.5, .18, 15, stone);
  const soil = new THREE.MeshStandardMaterial({ color: '#30372b', roughness: 1 });
  box(3.35, .07, 11.75, -11.5, .51, 15, soil, false);
  box(3.35, .07, 11.75, 11.5, .51, 15, soil, false);
  // Legacy photographic foliage is not loaded for the active 3D narrative.


  scene.add(new THREE.HemisphereLight('#dfebff', '#7b654a', .65));
  const sun = new THREE.DirectionalLight('#ffdfb5', .65);
  sun.position.set(-12, 14, 19); sun.target.position.set(2, 0, -3); scene.add(sun, sun.target);
  sun.castShadow = false; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 65 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 3;
  const interior = new THREE.PointLight('#ffd3a0', 45, 22, 2); interior.position.set(0, 4.8, -4); scene.add(interior);
  const screenLight = new THREE.PointLight('#a3bbff', 15, 12, 2); screenLight.position.set(0, 3, -8); scene.add(screenLight);
  renderer.shadowMap.needsUpdate = true;
  const visualUpgrade=installVisualUpgrade({scene,renderer,canvas,wood,blue,black,placeholders,mixers,invalidate,mobile});
  // Move the existing agency workstation and its retained actor into a distinct room.
  // Home remains at x=60; the studio is x=84; the existing entrance becomes our showroom.
  for(const object of scene.children){
    if(object.position.x>=62&&object.position.x<=66.8&&object!==sun.target){object.position.x+=20;}
    if(Math.abs(object.position.x)>2.5&&Math.abs(object.position.x)<5&&object.position.z<-6&&object.position.y<4)object.visible=false;
    if(object.isMesh&&object.position.x>82&&object.position.x<86&&object.material.color?.getHexString()==='afa18c'){object.material=object.material.clone();object.material.color.set('#EE7F9E');}
    if(object.isMesh&&Math.abs(object.position.x-84)<.1&&Math.abs(object.position.y-1.15)<.02){object.material=new THREE.MeshStandardMaterial({color:'#FFF7E7',roughness:.65});}
  }
  const rooms=installCinematicRooms({scene,camera,renderer,canvas,display,homeScreen,phoneScreen,ideaTexture});
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); onFailure(); });
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let width = 0, height = 0, lastDoor = -1, previousFrame=0, frameTotal=0, frameCount=0, qualityDrops=0;
  return {
    hitDisplay(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.set((clientX - rect.left) / rect.width * 2 - 1, -((clientY - rect.top) / rect.height * 2 - 1));
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(display, false).length > 0;
    },
    render(pose, pointer = [0, 0]) {
      const now=performance.now(),elapsed=now-previousFrame;previousFrame=now;
      if(elapsed>0&&elapsed<200){frameTotal+=elapsed;frameCount++}
      if(frameCount>=90){
        const average=frameTotal/frameCount;canvas.dataset.frameMs=average.toFixed(1);
        if(average>35&&qualityDrops<2){renderer.setPixelRatio(Math.max(.85,renderer.getPixelRatio()*.8));qualityDrops++;width=0}
        canvas.dataset.renderScale=renderer.getPixelRatio().toFixed(2);frameTotal=0;frameCount=0;
      }
      const nextWidth = canvas.clientWidth, nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;
      if (width !== nextWidth || height !== nextHeight) {
        width = nextWidth; height = nextHeight; renderer.setSize(width, height, false);
        camera.aspect = width / height; camera.updateProjectionMatrix();
      }
      const fov = width < 760 ? 50 + pose.progress * 20 : 47;
      if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      if(pose.spatialProof){camera.position.set(...pose.position);camera.lookAt(...pose.look);mixers.forEach(m=>m.setTime(pose.animationTime||0));canvas.dataset.jointAngle=animatedArms[0].rotation.x.toFixed(4);canvas.dataset.cameraPosition=camera.position.toArray().map(n=>n.toFixed(2)).join();reflection.visible=false;renderer.shadowMap.needsUpdate=true;}
      else {camera.position.set(...pose.position);camera.lookAt(...(pose.look||[0,2.85,-9.5]));}
      const build=Math.max(0,Math.min(1,(pose.progress-.50)*6));
      creationGroup.rotation.y=(pose.animationTime||0)*.25;finalMaterial.opacity=build;wireMaterial.opacity=1-build;
      creationGroup.visible=pose.room==='studio'&&pose.progress>.49;
      if(pose.chapterIndex===5){updatePortfolioScreens();}else{if(homeScreen.material.map&&homeScreen.material.map!==homeTexture)homeScreen.material.map.dispose();homeScreen.material.map=homeTexture;homeScreen.material.needsUpdate=true;deviceCache.clear();drawHome(pose);}
      visualUpgrade.tick(pose.animationTime||0);
      rooms.tick(pose);
      canvas.dataset.creationProgress=build.toFixed(2);
      doors.forEach((door, index) => { const side = index === 0 ? -1 : 1; door.position.x = side * (1.67 + pose.door * 3.3); });
      if (Math.abs(lastDoor - pose.door) > .03) { renderer.shadowMap.needsUpdate = true; lastDoor = pose.door; }
      renderer.render(scene, camera);canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);
    },
    dispose() {
      visualUpgrade.dispose();
      const geometries = new Set(), materials = new Set(), textures = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
      });
      materials.forEach(material => { for (const value of Object.values(material)) if (value?.isTexture) textures.add(value); material.dispose(); });
      textures.forEach(texture => texture.dispose()); geometries.forEach(geometry => geometry.dispose());
      reflection.getRenderTarget().dispose(); environmentTarget.dispose(); renderer.dispose();
    }
  };
}
