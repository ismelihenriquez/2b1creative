import * as T from './vendor/three.module.js';
// One depth-aware lens pass. Main subjects stay sharp. Do not blur screen textures in the call portrait.
export function optics(renderer){
  if(!renderer.extensions.has('EXT_color_buffer_float')||innerWidth<650)return null;
  const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:2});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={beauty:{value:rt.texture},depth:{value:rt.depthTexture},pixel:{value:new T.Vector2()},focus:{value:2},aperture:{value:1}};
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 uv0;
    uniform sampler2D beauty,depth;
    uniform vec2 pixel;
    uniform float focus,aperture;
    float distanceAt(vec2 p){return 1.8/(45.-texture2D(depth,p).r*44.96);}
    void main(){
      float center=distanceAt(uv0);
      float blur=aperture*smoothstep(.12,.62,abs(center-focus)/focus);
      vec3 color=texture2D(beauty,uv0).rgb;
      float sum=1.,occlusion=0.;
      float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.283;
      for(int i=0;i<16;i++){
        float f=(float(i)+.5)/16.;
        float a=phase+float(i)*2.39996;
        vec2 offset=vec2(sin(a),cos(a))*pixel;
        float delta=center-distanceAt(uv0+offset*(1.+f*f*29./center));
        occlusion+=smoothstep(.006,.045,delta)*(1.-smoothstep(.055,.24,delta));
        if(blur>.05){
          vec2 sampleUV=uv0+offset*sqrt(f)*blur;
          float weight=1.-smoothstep(.08,.45,center-distanceAt(sampleUV));
          color+=texture2D(beauty,sampleUV).rgb*weight;sum+=weight;
        }
      }
      vec2 v=uv0-.5;
      color=color/sum*(1.-.052*occlusion)*(1.-.73*dot(v,v));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(phase-3.14)*.0019;
    }`
  })));
  const draw=(s,cam,distance,amount)=>{
    const {width:w,height:h}=renderer.domElement;
    rt.setSize(w,h);uniforms.pixel.value.set(1/w,1/h);
    uniforms.focus.value=distance;uniforms.aperture.value=amount*h/720;
    renderer.setRenderTarget(rt);renderer.render(s,cam);
    const count=renderer.info.render.triangles;
    renderer.setRenderTarget(null);renderer.render(scene,camera);
    return count;
  };
  draw.target=rt;
  draw.dispose=()=>{rt.dispose();scene.children[0].geometry.dispose();scene.children[0].material.dispose()};return draw;
}
