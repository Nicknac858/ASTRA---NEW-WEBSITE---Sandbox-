import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { currentPoint } from '../src/compatibility.js';

// A reproducible vector still from the actual analytic installation. This is a
// fallback illustration, not a screenshot or evidence of WebGL rendering.
const width=1600,height=1000,camera=new THREE.PerspectiveCamera(38,width/height,.1,160);
camera.position.set(1.3,1.35,16.8);camera.lookAt(-.6,.1,0);camera.updateMatrixWorld();
const project=p=>{const v=new THREE.Vector3(p[0]+1.65,p[1]+.45,p[2]).project(camera);return [(v.x*.5+.5)*width,(-v.y*.5+.5)*height];};
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none"><defs><radialGradient id="h"><stop stop-color="#131833"/><stop offset="1" stop-color="#03050c"/></radialGradient><filter id="g"><feGaussianBlur stdDeviation="2.3"/></filter></defs><path fill="url(#h)" d="M0 0h1600v1000H0z"/>`];
for(let f=0;f<2;f++)for(let lane=0;lane<20;lane++){
  const points=[];for(let i=0;i<=160;i++){const p=project(currentPoint(i/160,f,(lane-9.5)/9.5,6,0,true));points.push(p.map(x=>x.toFixed(1)).join(','));}
  const color=lane%6===0?'#cfdaff':f?'#b078f7':'#589eff';
  svg.push(`<polyline id="p${f}-${lane}" points="${points.join(' ')}" stroke="${color}" stroke-width="1.1" opacity=".83"/><use href="#p${f}-${lane}" opacity=".16" stroke-width="4" filter="url(#g)"/>`);
}
const center=project([0,0,0]),top=project([0,.57,0]),left=project([-.46,0,0]),right=project([.46,0,0]),bottom=project([0,-.57,0]);
[[top,left,center],[top,center,right],[bottom,left,center],[bottom,center,right]].forEach((p,i)=>svg.push(`<polygon points="${p.map(p=>p.join(',')).join(' ')}" fill="${['#a5b2e4','#525aa6','#53517c','#8576c1'][i]}"/>`));
svg.push('</svg>');writeFileSync(new URL('../src/poster.svg',import.meta.url),svg.join(''));
console.log('Wrote reproducible vector fallback, 1600 × 1000.');
