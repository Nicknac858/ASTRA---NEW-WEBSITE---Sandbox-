import * as THREE from 'three';
import { EffectComposer,RenderPass,EffectPass,BloomEffect,ToneMappingEffect,ToneMappingMode,VignetteEffect,SMAAEffect,SMAAPreset } from 'postprocessing';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GlassPass,paneGeometry,glassMaterial } from './glass.js';
import { createReflection } from './reflection.js';
import { detectQuality,Governor } from './quality.js';
import { buildSculpture } from './sculpture.js';
import { fogUniforms } from './materials.js';
import webImage from './media/fold.webp';
import mediaImage from './media/soundcheck.webp';
import eventImage from './media/rehearsal.webp';
import { startCompatibility } from './compatibility.js';

const params=new URLSearchParams(location.search),html=document.documentElement;
html.classList.remove('no-js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width: 760px)');
const sections=[...document.querySelectorAll('main>section')];
const motionButton=document.getElementById('motion'),dialog=document.getElementById('index'),diagnostics=document.getElementById('diagnostics');
const reduceMotion=()=>reduced.matches||params.has('reduced');
let paused=reduceMotion(),renderRequest=()=>{},tops=[],currentProgress=0;
const indexButton=document.getElementById('open-index');
indexButton.addEventListener('click',()=>dialog.showModal());
document.getElementById('close-index').addEventListener('click',()=>dialog.close());
dialog.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('close',()=>indexButton.focus({preventScroll:true}));
function syncMotion(){html.classList.toggle('paused',paused);motionButton.textContent=paused?'Play motion':'Pause motion';motionButton.setAttribute('aria-pressed',String(paused));renderRequest();}
motionButton.addEventListener('click',()=>{paused=!paused;syncMotion();});
reduced.addEventListener('change',()=>{paused=reduceMotion();syncMotion();});
document.getElementById('reset').addEventListener('click',()=>{window.scrollTo({top:0,behavior:'instant'});history.replaceState(null,'',location.pathname+location.search);renderRequest(true);});
function measure(){tops=sections.map(s=>s.getBoundingClientRect().top+scrollY);renderRequest();}
function progress(){
  const y=scrollY;for(let i=1;i<tops.length;i++)if(y<tops[i])return i-1+THREE.MathUtils.clamp((y-tops[i-1])/Math.max(1,tops[i]-tops[i-1]),0,1);
  return 4;
}
function updateDOM(T){document.querySelector('.progress i').style.transform=`scaleX(${T/4})`;currentProgress=T;html.dataset.chapter=sections[Math.min(4,Math.round(T))].id;}
const observer=new ResizeObserver(measure);sections.forEach(s=>observer.observe(s));
addEventListener('resize',measure);addEventListener('scroll',()=>{updateDOM(progress());renderRequest();},{passive:true});measure();syncMotion();
if(params.has('poster'))html.classList.add('capture');
if(params.has('stats')||location.hash==='#stats')diagnostics.hidden=false;

const cameraShots=[
  {p:[1.3,1.35,16.8],t:[-.6,.1,0]},
  {p:[7.7,2.5,12.3],t:[.6,0,0]},
  {p:[-5.8,1.4,12.9],t:[.6,.1,0]},
  {p:[-8.1,3.7,15.4],t:[0,-.2,0]},
  {p:[.5,2.2,16.5],t:[-.6,0,0]},
];
const portraitShots=[
  {p:[.9,2.2,21.5],t:[0,.45,0]},
  {p:[7.5,4,18],t:[0,2.1,0]},
  {p:[-5,4,18],t:[0,2.1,0]},
  {p:[-6,4,20],t:[0,2,0]},
  {p:[1,4.4,22],t:[0,2.3,0]},
];
const smooth=x=>x*x*(3-2*x),clamp=x=>THREE.MathUtils.clamp(x,0,1);
function fallback(reason){html.classList.remove('live');html.classList.add('no-gl');html.dataset.rendering=reason;diagnostics.textContent=`Still edition · ${reason}`;renderRequest=()=>updateDOM(progress());updateDOM(progress());}
function compatibility(reason){startCompatibility({canvas:document.getElementById('world'),progress,updateDOM,paused:()=>paused,reduced:reduceMotion,narrow:()=>narrow.matches,shots:cameraShots,portraitShots,maps:[webImage,mediaImage,eventImage],diagnostics,reason,onReady:request=>{renderRequest=request;syncMotion();}});}

async function boot(){
  if(params.has('nogl'))return fallback('requested');
  const q=detectQuality(params);if(!q.ok)return compatibility(q.reason);
  // Live software rendering is available for review, at a deliberately small budget.
  if(q.software)Object.assign(q,{cheap:true,profile:'light',dpr:.8,msaa:0,refl:.24,reflEvery:3,bloomScale:.4,targetMs:35});
  if(q.profile==='light'||q.cheap)html.classList.add('light');
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas:document.getElementById('world'),antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:params.has('export')});}catch(e){return compatibility('WebGL unavailable');}
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.setClearColor(0x03050c,1);
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x03050c,.018);
  const environment=new RoomEnvironment();const generator=new THREE.PMREMGenerator(renderer);const envTarget=generator.fromScene(environment,.05);scene.environment=envTarget.texture;environment.dispose();generator.dispose();
  const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,160);
  const bufferType=renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType;
  const reflection=createReflection(renderer,{type:bufferType});
  const installation=buildSculpture({scene,reflection,quality:q});
  const glassScene=new THREE.Scene();
  const glassPass=new GlassPass(glassScene,camera,{type:bufferType,liveBlur:!q.cheap&&q.tier>1});
  const loader=new THREE.TextureLoader();const maps=await Promise.all([webImage,mediaImage,eventImage].map(url=>loader.loadAsync(url)));
  maps.forEach(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());});
  const SW=6.45,SH=SW*9/16,r=.072,corner=.16;
  const panes=maps.map(map=>{const material=glassMaterial({map,W:SW,H:SH,r,corner,accent:0x9a65ff,shared:glassPass.uniforms});material.uniforms.uSheen.value=.035;const mesh=new THREE.Mesh(paneGeometry(SW,SH,r,corner),material);mesh.frustumCulled=false;mesh.visible=false;glassScene.add(mesh);return mesh;});
  const composer=new EffectComposer(renderer,{frameBufferType:bufferType,multisampling:q.cheap?0:2});composer.addPass(new RenderPass(scene,camera));composer.addPass(glassPass);
  const bloom=new BloomEffect({mipmapBlur:true,luminanceThreshold:1.12,luminanceSmoothing:.35,intensity:.62,radius:.62,levels:6,resolutionScale:q.bloomScale});
  composer.addPass(new EffectPass(camera,bloom,new ToneMappingEffect({mode:ToneMappingMode.ACES_FILMIC}),new VignetteEffect({offset:.24,darkness:.55})));
  if(!q.software)composer.addPass(new EffectPass(camera,new SMAAEffect({preset:SMAAPreset.MEDIUM})));
  const vPos=new THREE.Vector3(),vLook=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),forward=new THREE.Vector3();
  const rotation=new THREE.Matrix3(),viewWorld=new THREE.Matrix3(),paneView=new THREE.Vector3();
  let pendingResize=true,lastT=0,velocity=0,clock=6,lastStamp=0,frame=0,raf=0,pointerX=0,pointerY=0,px=0,py=0;
  const governor=new Governor(()=>{pendingResize=true;},q.targetMs);
  const pointerMedia=matchMedia('(pointer: fine)');
  addEventListener('pointermove',e=>{if(paused||!pointerMedia.matches)return;px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;renderRequest();},{passive:true});
  function resize(){
    const w=innerWidth,h=innerHeight,dpr=q.dpr*governor.current.res;
    renderer.setPixelRatio(dpr);composer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    reflection.setSize(w*dpr,h*dpr,q.refl*governor.current.refl);installation.uniforms.uPixelRatio.value=dpr;pendingResize=false;
  }
  addEventListener('resize',()=>{pendingResize=true;renderRequest();});
  function placeCamera(T,dt){
    const keys=narrow.matches?portraitShots:cameraShots;
    const i=Math.min(3,Math.floor(T)),k=smooth(clamp(T-i));
    vPos.fromArray(keys[i].p).lerp(new THREE.Vector3(...keys[i+1].p),k);vLook.fromArray(keys[i].t).lerp(new THREE.Vector3(...keys[i+1].t),k);
    pointerX+=(px-pointerX)*(1-Math.exp(-dt*4));pointerY+=(py-pointerY)*(1-Math.exp(-dt*4));
    if(!paused){vPos.x+=pointerX*.27;vPos.y-=pointerY*.13;}
    camera.position.copy(vPos);camera.lookAt(vLook);camera.updateMatrixWorld();
  }
  function placePanes(T){
    camera.getWorldDirection(forward);right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);viewWorld.setFromMatrix4(camera.matrixWorld);
    panes.forEach((mesh,i)=>{
      const local=T-(i+1),visible=Math.abs(local)<.66;mesh.visible=visible;if(!visible)return;
      const entrance=clamp((local+.58)/.4),exit=clamp((local-.24)/.38);
      const enterEase=smooth(entrance),exitEase=smooth(exit);
      const dist=narrow.matches?8.4:10.2;
      const horizontal=narrow.matches?0:2.45;
      const movement=(1-enterEase)*7-exitEase*8;
      const vertical=narrow.matches?-1.9:.05;
      mesh.position.copy(camera.position).addScaledVector(forward,dist).addScaledVector(right,horizontal+movement).addScaledVector(up,vertical+(1-enterEase)*.5-exitEase*.6);
      mesh.quaternion.copy(camera.quaternion);
      if(!paused){mesh.rotateY((1-enterEase)*1.4-exitEase*1.4+Math.sin(entrance*8)*Math.exp(-entrance*5)*.045);mesh.rotateZ(THREE.MathUtils.clamp(velocity*.02,-.07,.07));}
      mesh.scale.setScalar(narrow.matches?.48:1);
      mesh.updateMatrixWorld();rotation.setFromMatrix4(new THREE.Matrix4().extractRotation(new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)));
      paneView.copy(mesh.position).applyMatrix4(camera.matrixWorldInverse);
      const u=mesh.material.uniforms;u.uObjToView.value.copy(rotation);u.uViewToWorld.value.copy(viewWorld);u.uPaneView.value.copy(paneView);u.uScale.value=narrow.matches?.48:1;u.uReveal.value=1;u.uFocus.value=1;u.uOpacity.value=paused?1:Math.min(enterEase*2,1)*(1-smooth(clamp((exit-.6)/.4)));
    });
  }
  function render(stamp,reset=false){
    raf=0;if(document.hidden)return;
    const rawDt=Math.max(.001,lastStamp?(stamp-lastStamp)/1000:.016),dt=Math.min(.06,rawDt);lastStamp=stamp;
    if(pendingResize)resize();
    const T=progress();velocity=THREE.MathUtils.lerp(velocity,(T-lastT)/dt,.12);lastT=T;
    if(reset){clock=6;pointerX=0;pointerY=0;px=0;py=0;}
    if(!paused)clock+=Math.min(rawDt,.5);
    // Reduced motion uses stable chapter poses; manually paused motion freezes ambient
    // time while native scrolling still gives direct access to all chapters.
    const poseT=reduceMotion()&&!params.has('motion')?Math.round(T):T;
    placeCamera(poseT,dt);const gather=smooth(clamp((poseT-3.15)/.78));
    installation.root.position.set(narrow.matches?0:1.65,narrow.matches?-.65:.45,0);
    installation.update(clock,gather,!reduceMotion());placePanes(poseT);scene.updateMatrixWorld(true);
    if(frame%q.reflEvery===0||paused||Math.abs(velocity)>.06)reflection.update(scene,camera,installation.floor,[installation.photons]);
    composer.render(dt);frame++;updateDOM(T);
    if(!html.classList.contains('live')){html.classList.add('live');html.dataset.rendering='WebGL2';}
    if(!diagnostics.hidden)diagnostics.textContent=`Current · ${q.profile}\n${q.gpu}\n${renderer.domElement.width} × ${renderer.domElement.height}\nChapter ${T.toFixed(2)} · clock ${clock.toFixed(3)}\n${paused?'Paused':'Playing'} · ${Math.round(1/dt)} fps (instant)\n${renderer.info.render.triangles.toLocaleString()} triangles`;
    // Slow software and integrated renderers reduce resolution, rather than changing
    // the design or asking every frame to allocate another target.
    if(!paused&&!q.software&&frame>30)governor.sample(rawDt*1000,stamp);
    if(!paused)raf=requestAnimationFrame(render);
  }
  renderRequest=(reset=false)=>{if(raf)return;raf=requestAnimationFrame(t=>render(t,reset));};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{lastStamp=0;renderRequest();}});
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;fallback('Graphics context lost');});
  renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());
  if(params.has('export')){
    const link=document.createElement('a');link.textContent='Save scene';link.className='scene-export';link.style.cssText='position:fixed;right:20px;bottom:20px;z-index:99;padding:12px;background:#201337';link.download='current-scene.png';
    link.addEventListener('click',()=>{link.href=renderer.domElement.toDataURL('image/png');});document.body.append(link);
  }
  syncMotion();renderRequest();
}
boot().catch(error=>{console.error(error);fallback('Could not initialise graphics');});
