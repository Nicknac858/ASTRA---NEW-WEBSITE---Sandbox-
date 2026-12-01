import * as THREE from 'three';
import { filamentMaterial,photonMaterial,floorMaterial } from './materials.js';

function cableGeometry(){
  const seg=288,radial=7,vertices=[],uvs=[],indices=[];
  for(let i=0;i<=seg;i++)for(let j=0;j<=radial;j++){vertices.push(0,0,0);uvs.push(i/seg,j/radial);}
  for(let i=0;i<seg;i++)for(let j=0;j<radial;j++){const a=i*(radial+1)+j,b=a+radial+1;indices.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);
  const tube=[],tint=[];
  for(let f=0;f<2;f++)for(let j=0;j<22;j++){
    const lane=(j-10.5)/10.5;const armor=j===0||j===21||j===10;
    tube.push(f,lane,armor?.064:.009+(j%4)*.0025,(j*.137+f*.31)%1);
    const c=new THREE.Color(f===0?0x367cff:0xa034ef);if(j%7===0)c.lerp(new THREE.Color(0xd7d5ff),.7);tint.push(c.r,c.g,c.b);
  }
  g.instanceCount=tube.length/4;g.setAttribute('aTube',new THREE.InstancedBufferAttribute(new Float32Array(tube),4));g.setAttribute('aTint',new THREE.InstancedBufferAttribute(new Float32Array(tint),3));return g;
}

export function buildSculpture({scene,reflection,quality}){
  const root=new THREE.Group();scene.add(root);
  const uniforms={uTime:{value:0},uGather:{value:0},uMotion:{value:1},uPixelRatio:{value:1}};
  const cables=new THREE.Mesh(cableGeometry(),filamentMaterial(uniforms));cables.frustumCulled=false;root.add(cables);
  const n=quality.cheap?300:720;const g=new THREE.BufferGeometry();const flow=[];
  for(let i=0;i<n;i++){const r=(Math.sin(i*97.31)*13597.31)%1;flow.push((i*.61803398875)%1,i%2,Math.sin(i*31.7)*.94,Math.abs(r));}
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aFlow',new THREE.Float32BufferAttribute(flow,4));
  const photons=new THREE.Points(g,photonMaterial(uniforms));photons.frustumCulled=false;root.add(photons);
  const core=new THREE.Group();root.add(core);
  const chrome=new THREE.MeshStandardMaterial({color:0x111422,metalness:1,roughness:.19});
  const luminous=new THREE.MeshStandardMaterial({color:0x8a69ff,emissive:0x6633dd,emissiveIntensity:1.3,metalness:.65,roughness:.14});
  const stone=new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshPhysicalMaterial({color:0x9498e8,metalness:.75,roughness:.075,clearcoat:1,clearcoatRoughness:.04,emissive:0x4531aa,emissiveIntensity:.4}));stone.rotation.set(.1,.35,.1);core.add(stone);
  const rings=[];
  for(let i=0;i<3;i++){
    const ring=new THREE.Group();ring.rotation.set(i*.9,.4+i*.8,i*.55);core.add(ring);rings.push(ring);
    const shell=new THREE.Mesh(new THREE.TorusGeometry(.86+i*.15,.038,10,96),chrome);ring.add(shell);
    const edge=new THREE.Mesh(new THREE.TorusGeometry(.875+i*.15,.007,6,96),luminous);edge.position.z=.025;ring.add(edge);
  }
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.16,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(2.8,3.,4.)}));core.add(lens);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),floorMaterial(reflection));floor.rotation.x=-Math.PI/2;floor.position.y=-3.35;scene.add(floor);
  const hall=new THREE.Group();scene.add(hall);
  // Monumental, quiet architectural ribs give the moving camera physical scale.
  const ribMat=new THREE.MeshStandardMaterial({color:0x151c2d,metalness:.85,roughness:.24});
  for(let i=0;i<13;i++){
    const a=Math.PI*(.03+i*.078);const x=Math.cos(a)*12,z=-5-Math.sin(a)*8;
    const rib=new THREE.Mesh(new THREE.BoxGeometry(.09,13,.14),ribMat);rib.position.set(x,2.6,z);hall.add(rib);
    const strip=new THREE.Mesh(new THREE.BoxGeometry(.009,10.4,.01),new THREE.MeshBasicMaterial({color:i%3===0?0x7f54cb:0x20436d}));strip.position.set(x-.05,2,z+.1);hall.add(strip);
  }
  for(let i=0;i<3;i++){
    const points=[];for(let j=0;j<=110;j++){const a=Math.PI*j/110;points.push(new THREE.Vector3(Math.cos(a)*(10+i*.6),4.8+i*.6,-7-Math.sin(a)*(9+i*.5)));}
    const arch=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),110,.018,5,false),ribMat);hall.add(arch);
  }
  const lineMat=new THREE.LineBasicMaterial({color:0x1a213a,transparent:true,opacity:.5});
  for(let i=-3;i<=3;i++){
    const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(i*3,-3.345,10),new THREE.Vector3(i*3,-3.345,-20)]);hall.add(new THREE.Line(geo,lineMat));
  }
  const ambient=new THREE.HemisphereLight(0x687fba,0x080310,1.2);scene.add(ambient);
  const key=new THREE.DirectionalLight(0xb8ceff,4.5);key.position.set(-4,7,8);scene.add(key);
  const violet=new THREE.PointLight(0x9941ff,65,20,2);violet.position.set(4,1,3);scene.add(violet);
  const blue=new THREE.PointLight(0x206dff,75,20,2);blue.position.set(-4,1,2);scene.add(blue);
  return {root,core,stone,rings,floor,photons,uniforms,update(time,gather,motion){uniforms.uTime.value=time;uniforms.uGather.value=gather;uniforms.uMotion.value=motion?1:0;core.scale.setScalar(1-gather);core.rotation.y=time*.11;stone.rotation.z=time*.09;rings.forEach((r,i)=>{r.rotation.z=i*.55+time*(i%2?.055:-.04);});root.rotation.y=Math.sin(time*.16)*.07*(motion?1:0);root.rotation.z=Math.sin(time*.12)*.025*(motion?1:0);}};
}
