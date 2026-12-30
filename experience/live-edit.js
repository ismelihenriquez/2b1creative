import * as T from './vendor/three.module.js';

// The buffers exist only to composite two current WebGL views, with identical colour handling
// on the fast mobile path and the desktop lens path. No video sequence or downloaded frames.
export function liveEdit(renderer){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={a:{value:null},b:{value:null},phase:{value:0},kind:{value:0},aspect:{value:1}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D a,b;
      uniform float phase, aspect;
      uniform int kind;
      float noise(float x){return fract(sin(x*98.721)*856.132);}
      void main(){
        vec3 before=texture2D(a,v).rgb,after=texture2D(b,v).rgb;
        float d,edge;
        vec3 trim;
        if(kind==0){
          // The blue stationery tears across from the laptop towards the door reveals.
          float rag=.005*noise(floor(v.y*97.))+.002*noise(floor(v.y*670.));
          d=v.x+phase*1.48-1.24+.12*(v.y-.5)+rag+.014*sin(v.y*17.);
          edge=1.-smoothstep(.027,.029,abs(d));
          trim=mix(vec3(.07,.29,.66),vec3(1.,.96,.84),smoothstep(.021,.026,abs(d)));
        }else if(kind==1){
          // A close oak mullion passes the lens between neighbouring workstations.
          d=phase*1.56-.28-v.x;
          edge=1.-smoothstep(.052,.162,abs(d));
          trim=mix(vec3(.057,.067,.082),vec3(.52,.32,.171),smoothstep(-.043,.094,d));
          trim+=vec3(.31,.22,.09)*(1.-smoothstep(.003,.016,abs(d-.042)));
        }else{
          // Match the final aperture to the bronze rings at the exhibition entrance.
          vec2 q=(v-vec2(.55,.51))*vec2(aspect,1.);
          float radius=length(vec2(aspect*.56,.53));
          d=phase*(radius+.27)-.135-length(q);
          edge=(1.-smoothstep(.002,.085,abs(d)))*.45;
          trim=vec3(1.,.68,.36);
        }
        float width=kind==0?.008:kind==1?.06:.117;
        vec3 colour=mix(before,after,smoothstep(-width,width,d));
        gl_FragColor=vec4(mix(colour,trim,edge),1.);
      }`
  }));
  scene.add(quad);
  function capture(key){
    const {width,height}=renderer.domElement;
    let tex=uniforms[key].value;
    if(!tex||tex.image.width!==width||tex.image.height!==height){
      tex?.dispose();
      tex=uniforms[key].value=new T.FramebufferTexture(width,height);
    }
    renderer.copyFramebufferToTexture(tex);
    uniforms.aspect.value=width/height;
  }
  return {
    capture,
    composite(edit,t){
      uniforms.kind.value=edit;uniforms.phase.value=t;
      renderer.render(scene,cam);
    },
    dispose(){
      for(const key of ['a','b'])uniforms[key].value?.dispose();
      quad.geometry.dispose();quad.material.dispose();
    }
  };
}
