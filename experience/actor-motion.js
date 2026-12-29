import * as T from './vendor/three.module.js';
const vec=(...a)=>new T.Vector3(...a);
const pos=b=>b.getWorldPosition(vec());
const world=b=>b.getWorldQuaternion(new T.Quaternion());
const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const sin=Math.sin, smooth=T.MathUtils.smoothstep;
function orient(b,q){
  b.quaternion.copy(world(b.parent).invert().multiply(q));
  b.updateMatrixWorld(true);
}
function turn(b,x,y,z){orient(b,rot(x,y,z).multiply(world(b)))}
function aim(b,end,dest){
  const p=pos(b);
  const q=new T.Quaternion().setFromUnitVectors(pos(end).sub(p).normalize(),dest.clone().sub(p).normalize());
  orient(b,q.multiply(world(b)));
}
function basis(forward,side){
  const z=forward.normalize(), y=vec().crossVectors(z,side).normalize(),x=vec().crossVectors(y,z);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
}
// Exact two-link reach with a down/out elbow pole. Keep shoulder and wrist scales intact.
function reach(b,side,goal,lift,taps,t){
  const sign=side==='R'?1:-1,get=name=>b[side+'_'+name];
  const upper=get('UpperArm'),fore=get('Forearm'),hand=get('Hand'),start=pos(upper);
  const a=start.distanceTo(pos(fore)),c=pos(fore).distanceTo(pos(hand));
  const axis=goal.clone().sub(start), d=Math.min(a+c-.002,axis.length());axis.normalize();
  const pole=vec(sign*.52,-1,.36);
  pole.addScaledVector(axis,-axis.dot(pole)).normalize();
  const along=(d*d+a*a-c*c)/(2*d);
  const elbow=start.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  aim(upper,fore,elbow);aim(fore,hand,goal);
  const palm=basis(pos(get('Finger2')).sub(pos(hand)),pos(get('Finger1')).sub(pos(get('Finger4'))));
  const wanted=basis(vec(-sign*(.2+.42*lift),-.03+1.15*lift,-1),vec(-sign,.08+1.22*lift,.15));
  const wrist=wanted.multiply(palm.invert()).multiply(world(hand));
  // Spread pronation over the forearm instead of twisting just the wrist skin.
  fore.rotateX(-sign*(.62-.42*lift));fore.updateMatrixWorld(true);
  orient(hand,wrist);
  for(let i=1;i<=4;i++){
    const press=taps*Math.pow(Math.max(0,sin(t*14+sign*2+i*1.55)),4);
    turn(get('Finger'+i),-.09-.14*press+.33*lift,(2.5-i)*lift*.134,0);
    turn(get('Finger'+i+'1'),-.14-.12*press+.55*lift,0,0);
    turn(get('Finger'+i+'2'),.34*lift,0,0);
  }
}
export function seat(Troot,clips,customer,x,z){
  const b={};
  Troot.traverse(o=>{if(o.isBone)b[o.name.replace('Bip01_','')]=o});
  const mixer=new T.AnimationMixer(Troot);
  const seated=mixer.clipAction(clips.find(c=>c.name==='sit_table_idle'));
  // Take the relaxed finger curl from a neutral frame, before the seated hands clasp.
  const relaxed=mixer.clipAction(clips.find(c=>c.name==='talk'));
  relaxed.play();mixer.setTime(0);
  const fingers=Object.entries(b).filter(([n])=>n.includes('Finger')).map(([,o])=>[o,o.quaternion.clone()]);
  relaxed.stop();seated.play();mixer.setTime(0);Troot.updateMatrixWorld(true);
  const rest=Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);
  const anchor=vec(x,customer?.745:.733,z);
  return function pose(p,call,approval=0,clock=0){
    // Always rebuild from one seated pose so reverse scrubbing cannot accumulate rotations.
    for(const [o,v,q] of rest){o.position.copy(v);o.quaternion.copy(q)}
    for(const [o,q] of fingers)o.quaternion.copy(q);
    Troot.position.set(0,0,0);Troot.updateMatrixWorld(true);
    Troot.position.copy(anchor.clone().sub(pos(b.Pelvis)));Troot.updateMatrixWorld(true);
    const t=p*12.5, pulse=(at,w)=>Math.exp(-(((t-at)/w)**2));
    const breath=sin(clock*1.67+t*1.67+(customer?0:1.7));
    const gesture=customer?0:smooth(t,2.5,3.65)*(1-smooth(t,5.1,6.35))+.68*pulse(9.35,.87);
    const reading=pulse(4.5,1.5)+pulse(10.1,1.1);
    const listening=pulse(1.3,.27)+.65*pulse(1.96,.26)+pulse(7.3,.28);
    const nod=customer?pulse(4.7,.32)+pulse(5.42,.3)+pulse(10.3,.43):listening;
    turn(b.Spine,customer?-.395+.12*approval+.051*reading+.018*breath:-.024+.039*gesture+.014*breath,0,0);
    turn(b.Spine2,.017*breath,customer?.046*sin(t*.9):-.095*gesture,.025*sin(t*.76));
    if(customer){
      turn(b.Head,(call?.336:.02)+(call?.036:.12)*reading-.098*nod,.065*sin(t*1.1)+.102*reading,.028+.051*sin(t*.82));
    }else{
      turn(b.Head,.012-.113*nod-.07*gesture,-.28+.42*gesture+.052*sin(t),-.047*sin(t*1.4));
    }
    const typing=customer&&!call?(1-smooth(t,3,3.55)+smooth(t,5.6,6.2)-smooth(t,8.85,9.6)):0;
    for(const side of ['L','R']){
      const sign=side==='R'?1:-1, up=side==='R'?gesture:0;
      const beat=sin(t*12+clock*9+sign)*typing;
      const wrist=customer?
        vec(x+sign*(.105+.009*sin(t*3.1)*typing),.919+.003*beat,.351+.01*beat):
        vec(x+sign*(.135+.075*up),.92+up*(.24+.035*sin(t*5)),.37-.072*up);
      reach(b,side,wrist,up,typing,t+clock*.73);
    }
    // The face rig's head-local +X is up. A listening beat precedes each reply.
    const restingBlink=Math.exp(-(((clock%4.9-(customer?3.2:2.3))/.087)**2));
    const blink=Math.max(restingBlink,customer?pulse(2.17,.081)+pulse(5.54,.092)+pulse(9.84,.08):pulse(1.13,.082)+pulse(5.98,.085)+pulse(8.36,.09));
    const smile=customer?(call?.55+.45*pulse(5.4,.96):.28+.4*pulse(9.7,.92)+approval*.65):.44;
    const talking=call?(customer?pulse(1.1,1.18)+pulse(7.45,.93):gesture):0;
    for(const side of ['L','R']){
      const top=b[side+'EyeBlinkTop'],bottom=b[side+'EyeBlinkBottom'];
      if(top&&bottom){
        top.position.x-=.0016+.009*blink;bottom.position.x+=.0027*blink;
      }
      const mouth=b[side+'MouthCorner'],brow=b[side+'InnerEyebrow'];
      if(mouth){mouth.position.x+=.0055*smile;mouth.position.z*=(1+.065*smile)}
      if(brow)brow.position.x+=.0015+.0018*nod+.001*talking;
    }
    if(b.MJaw)turn(b.MJaw,-talking*(.05+.034*sin(t*19)+.017*sin(t*27)),0,0);
    return b;
  };
}
