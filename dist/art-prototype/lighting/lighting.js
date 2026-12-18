// Original round-driven environment lighting. Z up. Works with position/RGB prototype meshes.
// Colors are display-space RGB factors: this preserves the existing low-poly baked shading.
export const LIGHTING_PRESETS=Object.freeze({
 morning:{name:'Morning',ambient:[.67,.67,.73],sun:[.49,.37,.23],direction:[-.82,.42,.39],sky:[.72,.80,.84],lamp:.0,shadow:.37},
 afternoon:{name:'Afternoon',ambient:[.73,.77,.77],sun:[.40,.37,.30],direction:[-.28,.25,.93],sky:[.67,.79,.84],lamp:.0,shadow:.32},
 sunset:{name:'Sunset',ambient:[.60,.52,.59],sun:[.64,.37,.16],direction:[.86,.40,.27],sky:[.86,.63,.49],lamp:.56,shadow:.38},
 night:{name:'Night',ambient:[.43,.49,.64],sun:[.09,.13,.22],direction:[.22,-.55,.81],sky:[.16,.22,.34],lamp:1,shadow:.12}
});
const clampLight=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerpLight=(a,b,t)=>a+(b-a)*t;
const lightUnit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
export function blendLighting(from,to,t){
 t=clampLight(t);const f=typeof from==='string'?LIGHTING_PRESETS[from]:from,g=typeof to==='string'?LIGHTING_PRESETS[to]:to;if(!f||!g||!Number.isFinite(t))throw Error('Invalid lighting blend');
 const mix=k=>f[k].map((v,i)=>lerpLight(v,g[k][i],t));
 return {name:t===0?f.name:t===1?g.name:f.name+' → '+g.name,ambient:mix('ambient'),sun:mix('sun'),direction:lightUnit(mix('direction')),sky:mix('sky'),lamp:lerpLight(f.lamp,g.lamp,t),shadow:lerpLight(f.shadow,g.shadow,t)};
}
export function timelineLighting(progress){
 if(!Number.isFinite(progress))throw Error('Invalid timeline position');
 const stops=[[0,'morning'],[.5,'afternoon'],[.76,'sunset'],[1,'night']],p=clampLight(progress);
 for(let i=1;i<stops.length;i++)if(p<=stops[i][0]){
  const [a,f]=stops[i-1],[b,g]=stops[i];return blendLighting(f,g,(p-a)/(b-a));
 }
 return blendLighting('night','night',0);
}
// One-indexed. Three rounds = morning / afternoon / night. Single round = afternoon.
export function roundLighting(round,total){
 if(!Number.isInteger(round)||!Number.isInteger(total)||total<1||round<1||round>total)throw Error('Invalid round');
 return timelineLighting(total===1?.5:(round-1)/(total-1));
}
// Prepare once, reuse on changes. Vertices are position + RGB; normals are flat per triangle.
// Winding is respected; the old source meshes already include mild baked shading.
export function prepareLightingMesh(data,{ground=false,emissive=false}={}){
 if(!data||data.length%18)throw Error('Expected interleaved triangles with RGB');
 const normals=new Float32Array(data.length/6*3);
 for(let i=0;i<data.length;i+=18){
  const ax=data[i+6]-data[i],ay=data[i+7]-data[i+1],az=data[i+8]-data[i+2],bx=data[i+12]-data[i],by=data[i+13]-data[i+1],bz=data[i+14]-data[i+2];
  const n=lightUnit([ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx]);
  for(let j=0;j<3;j++)normals.set(n,i/2+j*3);
 }
 return {data,normals,ground,emissive};
}
// Recolor source geometry without modifying it. Point lights and optional approximate footprint shadows.
// lamps: {position:[x,y,z], radius, color:[r,g,b], intensity}; casters: {x,y,radius,height}.
export function shadeLightingMesh(prepared,profile,{lamps=[],casters=[]}={}){
 const {data,normals,ground,emissive}=prepared,output=new Float32Array(data),dir=lightUnit(profile.direction);
 const shadows=ground?casters.map(s=>{const length=Math.min(4,s.height/Math.max(.24,dir[2])*.62),dx=-dir[0]*length,dy=-dir[1]*length;return {...s,dx,dy,length:Math.hypot(dx,dy)};}):[];
 for(let i=0;i<data.length;i+=6){
  const x=data[i],y=data[i+1],z=data[i+2],n=i/2;
  const incidence=ground?dir[2]:Math.max(0,normals[n]*dir[0]+normals[n+1]*dir[1]+normals[n+2]*dir[2]);
  let shadow=0;
  for(const s of shadows){
   let vx=x-s.x,vy=y-s.y,den=s.dx*s.dx+s.dy*s.dy,t=den>0?clampLight((vx*s.dx+vy*s.dy)/den):0;
   const dist=Math.hypot(vx-s.dx*t,vy-s.dy*t),a=clampLight(1-dist/(s.radius+.13+t*.22));shadow=Math.max(shadow,a*a*(1-.35*t));
  }
  const local=[0,0,0];
  for(const l of lamps){
   const d=Math.hypot(x-l.position[0],y-l.position[1],z-l.position[2]);const a=clampLight(1-d/l.radius);
   if(a>0)for(let k=0;k<3;k++)local[k]+=l.color[k]*l.intensity*profile.lamp*a*a;
  }
  for(let k=0;k<3;k++){
   const scene=(profile.ambient[k]+profile.sun[k]*(.24+.76*incidence))*(1-profile.shadow*shadow);
   const lit=data[i+3+k]*(scene+local[k])+local[k]*.095;
   output[i+3+k]=clampLight(emissive?lerpLight(lit,data[i+3+k],profile.lamp*.94):lit);
  }
 }
 return output;
}
