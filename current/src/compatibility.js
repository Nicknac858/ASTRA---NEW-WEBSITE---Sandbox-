// An animated Canvas2D compatibility view, explicitly reported as such. It shares
// the centreline and chapter cameras with the WebGL installation, not a video.
import * as THREE from 'three';

const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export function currentPoint(t,family,lane,time,gather,motion){
  const a=t*TAU,phase=family*2.35,r=3.05+.46*Math.cos(a*3+phase),angle=family<.5?.63:-.74;
  const x=r*Math.cos(a),y=2.02*Math.sin(a);
  let px=Math.cos(angle)*x+Math.sin(angle)*y,py=-Math.sin(angle)*x+Math.cos(angle)*y,pz=1.2*Math.sin(2*a+phase*.7)+(family<.5?-.28:.36);
  const b=(Math.sin(a*3-time*.6+phase)*.13+Math.sin(a*5+time*.32)*.045)*(motion?1:0),breath=1+.018*Math.sin(time*.43)*(motion?1:0);
  px=(px+Math.sin(a+phase)*b)*breath+Math.cos(a)*lane*.66;
  py=(py+Math.cos(a)*b)*breath+Math.sin(a)*lane*.66;
  pz=(pz+Math.sin(a*2)*b)*breath+Math.sin(a*3+phase)*.25*lane*.66;
  const endX=(t*2-1)*3.4,endY=(1-Math.abs(t*2-1))*1.95+family*1.03-1.3+lane*.34,endZ=.1*Math.cos(t*Math.PI)+lane*.1;
  return [px*(1-gather)+endX*gather,py*(1-gather)+endY*gather,pz*(1-gather)+endZ*gather];
}

export function startCompatibility(opts){
  const {canvas,progress,updateDOM,paused,reduced,narrow,shots,portraitShots,diagnostics}=opts;
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx){document.documentElement.classList.add('no-gl');return;}
  const camera=new THREE.PerspectiveCamera(38,1,.1,160),v=new THREE.Vector3();
  const images=opts.maps.map(url=>{const image=new Image();image.src=url;image.onload=()=>request();return image;});
  let w=0,h=0,dpr=1,raf=0,last=0,time=6,pendingSize=true,frame=0;
  const mobile=()=>narrow();
  const root=()=>[mobile()?0:1.65,mobile()?-.65:.45,0];
  function project(p,mirror=false){const origin=root();v.set(p[0]+origin[0],mirror?-6.7-p[1]-origin[1]:p[1]+origin[1],p[2]);v.applyMatrix4(camera.matrixWorldInverse);const z=-v.z;if(z<.1)return null;const scale=h/(2*Math.tan(38*Math.PI/360)*z);return{x:w*.5+v.x*scale,y:h*.5-v.y*scale,z,s:scale};}
  function world(p){v.fromArray(p).project(camera);return{x:(v.x*.5+.5)*w,y:(-.5*v.y+.5)*h};}
  function stroke(a,b,color,width){if(!a||!b)return;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  function drawHall(){
    ctx.lineWidth=1;
    for(let i=0;i<13;i++){const a=Math.PI*(.03+i*.078),x=Math.cos(a)*12,z=-5-Math.sin(a)*8;stroke(world([x,-3.35,z]),world([x,8.5,z]),i%3===0?'rgba(117,77,182,.16)':'rgba(53,86,137,.17)',1.2);}
    for(let i=-3;i<=3;i++)stroke(world([i*3,-3.34,15]),world([i*3,-3.34,-25]),'rgba(67,79,129,.13)',1);
    for(let i=0;i<3;i++){ctx.beginPath();for(let j=0;j<=90;j++){const a=Math.PI*j/90,p=world([Math.cos(a)*(10+i*.6),4.8+i*.6,-7-Math.sin(a)*(9+i*.5)]);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.strokeStyle='rgba(95,107,145,.12)';ctx.lineWidth=1;ctx.stroke();}
  }
  function cables(gather,mirror=false){
    const segs=96,records=[];
    for(let f=0;f<2;f++)for(let i=0;i<segs;i++){
      const t=(i+.5)/segs,p=project(currentPoint(t,f,0,time,gather,!reduced()),mirror);if(p)records.push({f,i,z:p.z});
    }
    records.sort((a,b)=>b.z-a.z);
    ctx.lineCap='round';
    for(const {f,i} of records){
      const a=i/segs,b=(i+1)/segs;
      const ca=project(currentPoint(a,f,0,time,gather,!reduced()),mirror),cb=project(currentPoint(b,f,0,time,gather,!reduced()),mirror);if(!ca||!cb)continue;
      const alpha=mirror?.18:1;
      for(let j=0;j<18;j++){
        const lane=(j-8.5)/8.5,pa=project(currentPoint(a,f,lane,time,gather,!reduced()),mirror),pb=project(currentPoint(b,f,lane,time,gather,!reduced()),mirror);
        if(!pa||!pb)continue;
        const d=Math.abs(((a-time*.13+j*.137+f*.31)%1+1)%1-.5),pulse=Math.exp(-d*d*1900)+Math.exp(-d*d*180)*.23;
        const armor=j===0||j===17||j===8;
        if(armor){stroke(pa,pb,`rgba(7,10,20,${alpha})`,Math.max(1.7,pa.s*.07));stroke(pa,pb,`rgba(${f?103:58},${f?68:91},${f?151:155},${alpha})`,Math.max(1.2,pa.s*.045));stroke(pa,pb,`rgba(165,181,235,${alpha*.6})`,.6);}
        else {
          const white=j%6===0,red=f?189:80,green=f?108:156,blue=255;
          stroke(pa,pb,`rgba(${red},${green},255,${alpha*.13})`,Math.max(2,pa.s*.05));
          stroke(pa,pb,`rgba(${white?211:red},${white?222:green},${blue},${alpha*.95})`,Math.max(.8,pa.s*.018));
          if(pulse>.15)stroke(pa,pb,`rgba(${195+Math.round(pulse*20)},${207+Math.round(pulse*20)},255,${Math.min(.95,pulse*.75)*alpha})`,Math.max(.6,pa.s*.018));
        }
      }
    }
  }
  function photons(gather){
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<150;i++){
      const rand=Math.abs(Math.sin(i*97.31)*13597.31)%1,t=(i*.61803398875+time*(.06+rand*.09))%1,p=project(currentPoint(t,i%2,Math.sin(i*31.7)*.94,time,gather,!reduced()));if(!p)continue;
      const radius=.6+rand*1.1;
      ctx.fillStyle=i%2?'rgba(178,112,255,.65)':'rgba(142,190,255,.75)';ctx.beginPath();ctx.arc(p.x,p.y,radius,0,TAU);ctx.fill();
      if(i%8===0){const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,13);glow.addColorStop(0,'rgba(131,160,255,.2)');glow.addColorStop(1,'rgba(75,75,255,0)');ctx.fillStyle=glow;ctx.fillRect(p.x-13,p.y-13,26,26);}
    }ctx.globalCompositeOperation='source-over';
  }
  function core(gather){
    if(gather>.99)return;ctx.globalAlpha=1-gather;
    for(let ring=0;ring<3;ring++){
      ctx.beginPath();for(let j=0;j<=100;j++){
        const a=j/100*TAU,r=.86+ring*.15,x=r*Math.cos(a),y=r*Math.sin(a),tilt=.3+ring*.85;
        const p=project([x*Math.cos(tilt),y*Math.cos(ring*.8),x*Math.sin(tilt)+y*Math.sin(ring*.8)]);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
      }ctx.strokeStyle=ring===1?'#927bce':'#485978';ctx.lineWidth=1.5;ctx.stroke();
    }
    const c=project([0,0,0]),top=project([0,.57,0]),left=project([-.46,0,0]),right=project([.46,0,0]),bottom=project([0,-.57,0]);
    const points=[[top,left,c],[top,c,right],[bottom,left,c],[bottom,c,right]],colors=['#a5b2e4','#525aa6','#53517c','#8576c1'];
    points.forEach((ps,i)=>{ctx.beginPath();ctx.moveTo(ps[0].x,ps[0].y);ctx.lineTo(ps[1].x,ps[1].y);ctx.lineTo(ps[2].x,ps[2].y);ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();});
    const glow=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,42);glow.addColorStop(0,'rgba(199,203,255,.5)');glow.addColorStop(.12,'rgba(157,134,255,.25)');glow.addColorStop(1,'rgba(87,49,255,0)');ctx.fillStyle=glow;ctx.fillRect(c.x-42,c.y-42,84,84);ctx.globalAlpha=1;
  }
  function pane(T){
    for(let i=0;i<3;i++){
      const local=T-(i+1);if(Math.abs(local)>.66)continue;
      const enter=ease((local+.58)/.4),exit=ease((local-.24)/.38),turn=paused()?0:(1-enter)*1.4-exit*1.4;
      const size=mobile()?Math.min(w*.9,350):Math.min(w*.46,700),pw=Math.max(4,size*Math.cos(turn)),ph=size*9/16;
      const cx=mobile()?w*.5:w*.695,cy=mobile()?h*.73:h*.495;
      const x=cx-pw/2+((1-enter)*w*.7-exit*w*.75),y=cy-ph/2;
      ctx.save();ctx.globalAlpha=Math.min(enter*2,1)*(1-ease((exit-.6)/.4));ctx.shadowColor='rgba(87,51,180,.4)';ctx.shadowBlur=22;ctx.fillStyle='rgba(17,20,38,.92)';ctx.beginPath();ctx.roundRect(x,y,pw,ph,12);ctx.fill();ctx.shadowBlur=0;
      if(images[i].complete&&images[i].naturalWidth){ctx.save();ctx.beginPath();ctx.roundRect(x+8,y+8,Math.max(1,pw-16),Math.max(1,ph-16),5);ctx.clip();ctx.drawImage(images[i],x+8,y+8,Math.max(1,pw-16),Math.max(1,ph-16));ctx.restore();}
      const sheen=ctx.createLinearGradient(x,y,x+pw,y+ph);sheen.addColorStop(0,'rgba(223,233,255,.5)');sheen.addColorStop(.3,'rgba(223,233,255,.06)');sheen.addColorStop(.8,'rgba(107,70,174,.1)');sheen.addColorStop(1,'rgba(179,140,255,.7)');ctx.strokeStyle=sheen;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(x,y,pw,ph,12);ctx.stroke();ctx.restore();
    }
  }
  function render(stamp,reset=false){
    raf=0;if(document.hidden)return;const delta=last?Math.min(.5,(stamp-last)/1000):.016;last=stamp;if(!paused())time+=delta;if(reset)time=6;
    if(pendingSize){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);camera.aspect=w/h;camera.updateProjectionMatrix();pendingSize=false;}
    const T=progress(),pose=reduced()?Math.round(T):T,keys=mobile()?portraitShots:shots,i=Math.min(3,Math.floor(pose)),k=ease(pose-i);
    camera.position.fromArray(keys[i].p).lerp(new THREE.Vector3(...keys[i+1].p),k);camera.lookAt(new THREE.Vector3(...keys[i].t).lerp(new THREE.Vector3(...keys[i+1].t),k));camera.updateMatrixWorld();
    const gather=ease((pose-3.15)/.78),center=project([0,0,0]);
    ctx.fillStyle='#03050c';ctx.fillRect(0,0,w,h);
    const haze=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,w*.55);haze.addColorStop(0,'#11132c');haze.addColorStop(.48,'#070c1b');haze.addColorStop(1,'#03050c');ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
    drawHall();cables(gather,true);cables(gather);core(gather);photons(gather);pane(pose);updateDOM(T);frame++;
    const html=document.documentElement;html.classList.add('live','compatibility');html.dataset.rendering='Canvas2D compatibility';
    if(!diagnostics.hidden)diagnostics.textContent=`Current · Canvas2D compatibility\nWebGL unavailable in this browser\n${canvas.width} × ${canvas.height}\nChapter ${T.toFixed(2)} · clock ${time.toFixed(3)}\n${paused()?'Paused':'Playing'} · frame ${frame}`;
    if(!paused())raf=requestAnimationFrame(render);
  }
  function request(reset=false){if(!raf)raf=requestAnimationFrame(t=>render(t,reset));}
  addEventListener('resize',()=>{pendingSize=true;request();});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{last=0;request();}});
  if(new URLSearchParams(location.search).has('export')){
    const a=document.createElement('a');a.textContent='Save scene';a.download='current-scene.png';a.style.cssText='position:fixed;right:20px;bottom:20px;z-index:99;padding:12px;background:#201337';a.addEventListener('click',()=>{a.href=canvas.toDataURL('image/png');});document.body.append(a);
  }
  opts.onReady(request);request();
}
