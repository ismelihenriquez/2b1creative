import * as T from './vendor/three.module.js';

// The studio's pen mark, the same stroke as on the page: a quick underline that doubles back.
export function underline(ctx,x,y,width,weight){
  const s=width/240;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  Object.assign(ctx,{strokeStyle:'#f2b638',lineWidth:weight/s,lineCap:'round',lineJoin:'round'});
  ctx.stroke(new Path2D('M6 21 C58 10 142 7 229 12 C239 13 236 20 222 22 C160 29 92 32 47 43 C38 46 43 50 54 49 C104 43 152 41 191 46'));ctx.restore();
}

export function designSequence({studio,home,board,call,display,vec,mat,M,C,box,cylinder,mesh,line,print,contact,renderer,chair}){
  const smooth=T.MathUtils.smoothstep;
  // Remote design sprint. The camera slides past the designer to the prototype bay.
  const bay=new T.Group();studio.add(bay);
  const black=mat('#172028',.37,.34),jade=mat('#135448',.18,.32),gold=mat('#dea75a',.21,.82);
  const strip=new T.MeshStandardMaterial({color:'#81eaff',emissive:'#48ccff',emissiveIntensity:2});
  chair(bay,-.88,.765);
  box(bay,2.42,.069,.88,-1.10,.792,0,black);
  for(const x of [-2.16,-.37])box(bay,.062,.77,.72,x,.38,0,M.oak);
  box(bay,.45,.015,.16,-.92,.85,-.321,black);
  box(bay,.066,.52,.05,-.92,1.105,-.389,black);
  box(bay,1.22,.70,.045,-.92,1.399,-.34,black);
  const monitor=print(bay,1.17,.65,-.92,1.399,-.312,()=>{});
  box(bay,1.37,.018,.021,-.93,1.781,-.34,strip,.005);
  box(bay,.59,.014,.172,-.88,.838,.206,black);
  const keys=new T.InstancedMesh(new T.BoxGeometry(.032,.011,.023),mat('#424654',.6),75);
  for(let i=0;i<75;i++)keys.setMatrixAt(i,new T.Matrix4().makeTranslation(-1.143+i%15*.037,.851,.15+.029*Math.floor(i/15),));
  bay.add(keys);
  box(bay,3.11,3.2,.1,-1.25,1.6,-1.32,black);
  for(let i=0;i<17;i++)box(bay,.03,2.8,.04,-2.68+i*.178,1.49,-1.24,i%6===0?strip:black,.004);
  const glow=new T.PointLight('#5fd4ff',2.9,3,2);glow.position.set(-1.54,1.84,.42);bay.add(glow);
  const key=new T.PointLight('#ffab74',2,2.5,2);key.position.set(-2.22,1.55,-.126);bay.add(key);
  // A shaped serum bottle with a stepped shoulder, collar, pipette and printed label.
  const model=new T.Group(),draft=new T.Group();bay.add(model,draft);
  const profile=[[0,0],[.082,0],[.09,.006],[.092,.02],[.092,.24],[.087,.255],[.069,.269],[.043,.279],[.04,.3],[0,.3]];
  mesh(model,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48),jade,0,0,0);
  cylinder(model,.047,.047,.052,0,.319,0,gold);
  cylinder(model,.031,.031,.086,0,.382,0,black);
  mesh(model,new T.SphereGeometry(.031,24,16),black,0,.425,0);
  const label=print(model,.15,.157,0,.14,.092,(c,w,h)=>{
    c.fillStyle='#efe2c1';c.fillRect(0,0,w,h);c.fillStyle='#164336';c.textAlign='center';
    c.font='italic 314px Georgia';c.fillText('Solana',w/2,460);
    c.font='54px Arial';c.fillText('B O T A N I C A L S',w/2,610);c.fillText('01     /     SERUM',w/2,932)
  });
  label.geometry.dispose();label.geometry=new T.CylinderGeometry(.093,.093,.155,40,1,true,-1.016,2.032);label.position.z=0;
  for(const item of model.children)if(item!==label){
    const edge=new T.LineSegments(new T.WireframeGeometry(item.geometry),new T.LineBasicMaterial({color:'#85eef5',transparent:true}));
    edge.position.copy(item.position);draft.add(edge)
  }
  cylinder(bay,.287,.31,.033,-1.794,.849,.096,black);
  cylinder(bay,.27,.27,.009,-1.794,.869,.096,strip);
  cylinder(bay,.269,.269,.018,-1.794,.882,.096,black);
  contact(bay,-1.794,.096,.48,.43,.893);
  const lightRing=mesh(bay,new T.TorusGeometry(.306,.005,12,80),strip,-1.794,1.145,-.114);
  const c=monitor.material.map.image.getContext('2d');
  const handoff=display.material.map.image.getContext('2d');
  const palette=['#244b3a','#83a187','#f6d998','#e29a6f','#ac664d'];
  const cards=[];
  for(let i=0;i<5;i++){
    const o=box(home,.069,.089,.002,1,.98,.127,mat(palette[i]),.0006);
    cards.push(o)
  }
  const paper=print(home,.125,.132,1,.99,.14,(p,w,h)=>{
    p.fillStyle=C.blue;p.fillRect(0,0,w,h);underline(p,w*.14,h*.42,w*.72,44)
  });
  let last='';
  function paint(ctx,mode,t){
    const h=ctx.canvas.height;
    const rect=(fill,x,y,w,height)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,height)};
    const type=(s,x,y,font,color)=>{ctx.fillStyle=color;ctx.font=font;ctx.fillText(s,x,y)};
    const green='#164237',cream='#fff3db',peach='#ffa979';
    const making=mode===4||mode===5&&t<.09,vision=mode<2;
    const lined=mode===4&&t<.46;
    rect(lined?'#192c36':cream,0,0,1024,h);
    rect(vision?C.blue:green,0,0,1024,76);
    type(vision?'2B1    /    THE EXPERIENCE':making?'SOLANA    /    DESIGN STUDIO':'SOLANA    /    PRIVATE PREVIEW',39,49,'bold 26px Arial',cream);
    if(vision){
      const form=mode===1&&t>.19;
      type(form?'Meet Solana.':'Be an experience.',48,206,'italic 93px Georgia',green);
      type(form?'Botanical skincare    /    A warmer storefront':'Interactive websites     •     $1,500',51,270,'32px Arial',green);
      for(let j=0;j<5;j++){
        rect(palette[j],50+185*j,323,170,127);
        if(form&&j<Math.floor(t*10))type('✓',111+185*j,412,'bold 60px Arial',j<2?cream:green)
      }
      type(form?(t>.64?'Brief sent   ↗':'Choose your creative direction'):'Book a project   ↗',50,539,'bold 38px Arial',C.blue);
    }else{
      const done=!making&&t>.59, warm=done||!making&&t>.34;
      rect(lined?'#2b424c':warm?'#f6d5ab':'#d8e1c1',0,76,1024,h-76);
      const ink=lined?'#b6eee8':green;
      if(lined)for(let x=0;x<1024;x+=48)rect('#426166',x,76,1,h);
      type('Solana',47,245,'italic 139px Georgia',ink);type('A ritual in every drop.',52,310,'33px Arial',ink);
      rect(ink,51,355,282,64);type('Explore the serum',77,397,'bold 25px Arial',lined?green:cream);
      // Matching artwork travels from the designer’s display to the private preview.
      ctx.save();
      if(!making){
        const resize=smooth(t,.45,.575)*.12;
        ctx.translate(790,285);ctx.scale(1+resize,1+resize);ctx.translate(-790,-285);
      }
      ctx.fillStyle=lined?'#3a6275':peach;ctx.beginPath();ctx.arc(792,289,190,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=ink;ctx.lineWidth=4;
      for(const [x,y,w,d,col] of [[728,207,131,201,green],[761,161,65,50,'#ba873a'],[775,112,37,50,'#242221'],[729,263,128,95,cream]]){
        if(lined)ctx.strokeRect(x,y,w,d);else{ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,d,11);ctx.fill()}
      }
      if(!lined)type('Solana',741,321,'italic 37px Georgia',green);
      ctx.restore();
      if(!making){
        const stage=t<.18?'Your preview is ready':t<.39?'01   /   Warmer tones, please':t<.56?'02   /   Bring the product closer':'Approved   ✓';
        rect(done?green:'#ffffff',25,h-106,952,83);type(stage,48,h-49,'bold 38px Arial',done?cream:green);
      }
    }
    ctx.canvas===c.canvas?monitor.material.map.needsUpdate=true:display.material.map.needsUpdate=true;
  }
  const track=new T.CatmullRomCurve3([vec(-2.61,1.64,1.76),vec(-2.17,1.47,1.49),vec(-1.71,1.39,1.32),vec(-1.41,1.31,1.21)]);
  function update(shot,t,cam,gaze,focus,portrait){
    const making=shot===4;
    bay.visible=making;
    const progress=shot===1?smooth(t,.46,.97):0;
    for(const [i,card] of cards.entries()){
      const u=smooth(progress,i*.08,.65+i*.08);card.visible=u>0;
      card.position.set(.87+.065*i+(.074*i-.15)*u, .966+u*(.14+.08*Math.sin(2*i)),.127+u*(.23+.044*i));
      card.rotation.set(-.16+.3*u,.38*u,(-.74+i*.36)*u);card.scale.setScalar(.64+u*.58)
    }
    paper.visible=progress>.07;paper.position.set(.96+.145*progress,.977+.171*progress,.164+.34*progress);
    paper.rotation.z=.26*progress;paper.scale.setScalar(progress*1.36);
    if(making){
      cam.position.copy(track.getPoint(t));
      gaze.set(-1.18-.37*t-.16*portrait,1.184,.094-.13*t);focus.copy(gaze);
      cam.fov=40+portrait*24;
      const fill=smooth(t,.35,.575);
      for(const obj of [model,draft]){
        obj.position.set(-1.794,.894+.013*Math.sin(t*Math.PI),.096);
        obj.rotation.y=.085+2.85*(1-smooth(t,0,.74));obj.scale.setScalar(.01+.99*smooth(t,.03,.37))
      }
      model.scale.multiplyScalar(fill);model.visible=fill>0;draft.visible=fill<1;
      for(const part of draft.children)part.material.opacity=.64*(1-fill);
      lightRing.scale.setScalar(.72+.33*smooth(t,0,.35))
    }
    const state=shot+'-'+(shot===0?0:Math.floor(t*100));
    if(state!==last&&(making||shot===5||shot<2)){paint(making?c:handoff,shot,t);last=state}
  }
  return {update};
}
