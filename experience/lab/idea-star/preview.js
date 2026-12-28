import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {MeshoptDecoder} from '../../vendor/meshopt_decoder.module.js';
import {RoomEnvironment} from '../../vendor/RoomEnvironment.js';
const canvas=document.getElementById('asset-canvas'),status=document.getElementById('status'),angle=document.getElementById('angle'),button=document.getElementById('rotate');
let renderer,model,rotating=false,frame=0,last=0,visible=true;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function failure(){status.textContent='Interactive 3D is unavailable on this device. The rendered asset preview remains visible.';button.disabled=true;angle.disabled=true;rotating=false;cancelAnimationFrame(frame);frame=0}
try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#ebe4d5');
  const camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(3.2,2.65,5.1);camera.lookAt(0,1.2,0);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.9;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#ffffff','#78694e',1));
  const key=new THREE.DirectionalLight('#fff0d8',3);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3,right:3,top:4,bottom:-3,near:.1,far:15});key.shadow.normalBias=.02;scene.add(key);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:'#ddd4c1',roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;scene.add(floor);
  function draw(now){frame=0;if(document.hidden||!visible){last=0;return}const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
    if(canvas.width!==Math.round(width*renderer.getPixelRatio())||canvas.height!==Math.round(height*renderer.getPixelRatio())){renderer.setSize(width,height,false);camera.aspect=width/height;camera.position.set(width<600?3.5:3.2,2.65,width<600?7:5.1);camera.updateProjectionMatrix();camera.lookAt(0,1.2,0)}
    if(model&&rotating&&!reduced.matches){model.rotation.y+=dt*.25;angle.value=Math.round(((THREE.MathUtils.radToDeg(model.rotation.y)+180)%360+360)%360-180)}
    renderer.render(scene,camera);if(rotating&&!reduced.matches)frame=requestAnimationFrame(draw);
  }
  function wake(){if(!frame)frame=requestAnimationFrame(draw)}
  new ResizeObserver(wake).observe(canvas);new IntersectionObserver(es=>{visible=es[0].isIntersecting;last=0;wake()}).observe(canvas);
  angle.addEventListener('input',()=>{if(model){model.rotation.y=THREE.MathUtils.degToRad(Number(angle.value));wake()}});
  function stop(){rotating=false;button.textContent='Start rotation';button.setAttribute('aria-pressed','false');wake()}
  button.addEventListener('click',()=>{if(reduced.matches){status.textContent='Reduced motion is enabled. Use the view-angle slider to inspect the sculpture.';stop();return}rotating=!rotating;button.textContent=rotating?'Pause rotation':'Start rotation';button.setAttribute('aria-pressed',String(rotating));last=0;wake()});
  reduced.addEventListener('change',stop);document.addEventListener('visibilitychange',()=>{last=0;wake()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure()});
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);loader.load('/experience/assets/custom/idea-star.glb',gltf=>{model=gltf.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(model);document.getElementById('fallback').hidden=true;status.textContent='Original GLB loaded. Use the slider or optional rotation to inspect its shape.';canvas.dataset.asset='idea-star';wake()},undefined,failure);
  wake();
}catch(error){console.warn(error);failure()}
