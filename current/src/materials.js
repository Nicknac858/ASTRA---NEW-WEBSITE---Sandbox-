import * as THREE from 'three';
export const fogUniforms={uFogColor:{value:new THREE.Color(0x03050c)},uFogDensity:{value:.018}};

// The same analytical centreline drives tubes and photons. Every shader operation
// stays finite on ANGLE/D3D: positive pow bases, guarded divisions and smoothsteps.
export const FIELD=/* glsl */`
uniform float uTime, uGather, uMotion;
const float TAU=6.28318530718;
vec3 currentPath(float t,float family,float lane){
  float a=t*TAU;
  float phase=family*2.35;
  float r=3.05+.46*cos(a*3.+phase);
  vec3 p=vec3(r*cos(a),2.02*sin(a),1.2*sin(2.*a+phase*.7));
  float angle=family<.5 ? .63 : -.74;
  p.xy=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xy;
  p.z+=family<.5 ? -.28 : .36;
  float b=sin(a*3.-uTime*.6+phase)*.13+sin(a*5.+uTime*.32)*.045;
  p+=vec3(sin(a+phase),cos(a),sin(a*2.))*b*uMotion;
  p*=1.+.018*sin(uTime*.43)*uMotion;
  vec3 tangent=vec3(-sin(a),cos(a),.4*cos(a*2.));
  p+=vec3(cos(a),sin(a),sin(a*3.+phase)*.25)*lane*.66;
  float x=(t*2.-1.)*3.4;
  vec3 finish=vec3(x,(1.-abs(t*2.-1.))*1.95+family*1.03-1.3,0.1*cos(t*3.14159265)+lane*.1);
  finish.y+=lane*.34;
  return mix(p,finish,uGather);
}
`;

export function floorMaterial(reflection){return new THREE.ShaderMaterial({
  uniforms:{uTexMatrix:{value:reflection.textureMatrix},tReflection:{value:reflection.sharp},tBlur:{value:reflection.blurred}},
  vertexShader:`uniform mat4 uTexMatrix; varying vec4 vMirror; varying vec3 vWorld; varying vec3 vView; void main(){vMirror=uTexMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vView=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D tReflection,tBlur;varying vec4 vMirror;varying vec3 vWorld,vView;void main(){vec2 uv=vMirror.xy/max(vMirror.w,.0001);float grain=fract(sin(dot(vWorld.xz,vec2(27.13,91.7)))*43758.5453);vec3 r=mix(texture2D(tReflection,uv).rgb,texture2D(tBlur,uv).rgb,.38+grain*.12);float f=1.-clamp(normalize(vView).y,0.,1.);float fade=exp(-length(vWorld.xz)*.035);vec3 col=vec3(.004,.006,.014)+r*(.13+.36*f*f)*fade;float seam=1.-smoothstep(0.,.014,abs(fract(vWorld.x*.085)-.5));col+=vec3(.025,.033,.055)*seam*.25;gl_FragColor=vec4(max(col,vec3(0.)),1.);}`
});}

export function filamentMaterial(uniforms){return new THREE.ShaderMaterial({
  uniforms,side:THREE.DoubleSide,
  vertexShader:/* glsl */`
    ${FIELD}
    attribute vec4 aTube;
    attribute vec3 aTint;
    varying vec3 vNormal,vView,vTint;
    varying vec4 vTube;
    varying float vArc,vDist;
    void main(){
      float t=uv.x;float angle=uv.y*TAU;
      vec3 p=currentPath(t,aTube.x,aTube.y);
      vec3 d=currentPath(t+.0003,aTube.x,aTube.y)-currentPath(t-.0003,aTube.x,aTube.y);
      vec3 tangent=d/max(length(d),.00001);
      vec3 axis=abs(tangent.y)>.92 ? vec3(1.,0.,0.) : vec3(0.,1.,0.);
      vec3 b=normalize(cross(tangent,axis));
      vec3 n=normalize(cross(b,tangent));
      vec3 normal=n*cos(angle)+b*sin(angle);
      p+=normal*aTube.z;
      vec4 wp=modelMatrix*vec4(p,1.);
      vNormal=normalize(mat3(modelMatrix)*normal);vView=cameraPosition-wp.xyz;
      vArc=t;vTube=aTube;vTint=aTint;vDist=length(vView);
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
  fragmentShader:/* glsl */`
    uniform float uTime,uMotion,uGather;
    varying vec3 vNormal,vView,vTint;
    varying vec4 vTube;varying float vArc,vDist;
    float train(float arc,float time,float speed,float phase){
      float d=abs(fract(arc-time*speed+phase)-.5);
      return exp(-d*d*1900.)+exp(-d*d*180.)*.23;
    }
    void main(){
      vec3 N=normalize(vNormal),V=normalize(vView);
      float ndv=abs(dot(N,V));float f=1.-ndv;
      float pulse=train(vArc,uTime,.13,vTube.w)+train(vArc,uTime,-.09,vTube.w*.37)*.65;
      float spec=pow(max(dot(reflect(-normalize(vec3(-2.,4.,7.)),N),V),0.),48.);
      float soft=pow(max(dot(N,normalize(vec3(-.4,.8,.7))),0.),5.);
      float armor=step(.045,vTube.z);
      vec3 luminous=vTint*(.42+f*f*.55+pulse*4.8)+vec3(.9,.94,1.)*pulse*.65;
      vec3 chrome=vec3(.012,.018,.036)+vTint*(soft*.2+f*f*f*.28)+vec3(.62,.74,1.)*spec*1.4;
      vec3 col=mix(luminous,chrome,armor);
      col+=vec3(.7,.85,1.)*spec*.25;
      col*=exp(-vDist*.005);
      gl_FragColor=vec4(max(col,vec3(0.)),1.);
    }`
});}

export function photonMaterial(uniforms){return new THREE.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:/* glsl */`${FIELD}
    uniform float uPixelRatio;attribute vec4 aFlow;varying vec3 vColor;varying float vAlpha;
    void main(){float t=fract(aFlow.x+uTime*(.06+aFlow.w*.09));vec3 p=currentPath(t,aFlow.y,aFlow.z);
    vec4 mv=modelViewMatrix*vec4(p,1.);vColor=mix(vec3(.22,.5,1.),vec3(.8,.36,1.),aFlow.y);vColor=mix(vColor,vec3(.82,.93,1.),aFlow.w*.7);vAlpha=.4+aFlow.w*.6;
    gl_PointSize=clamp((16.+aFlow.w*24.)*uPixelRatio/max(-mv.z,1.),1.,6.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vColor;varying float vAlpha;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=exp(-d*d*6.)*vAlpha;gl_FragColor=vec4(vColor*3.,a);}`
});}
