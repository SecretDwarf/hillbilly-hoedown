// Route labels for the farm notice board; only already-wired activities are playable.
export const STOP_INFO=Object.freeze({
 bake:{name:'Bake shed',icon:'🥧',detail:'Pie Cookin’ practice',playable:true,post:[-6.9,-2.75]},
 coop:{name:'Hen house',icon:'🐔',detail:'Hen Roundup',playable:true,post:[5.2,-3.35]},
 granny:{name:'Granny’s porch',icon:'🏡',detail:'Gift pie and a visit',playable:false,mapOffset:[-1,-3]},
 pond:{name:'Pond',icon:'🐟',detail:'See the landing and moored melon raft',playable:false},
 field:{name:'Crop beds',icon:'🌱',detail:'Explore the garden',playable:false,mapOffset:[0,2]},
 feed:{name:'Feed store',icon:'🌾',detail:'Pickup counter and cart',playable:false,mapOffset:[3.2,-2.8]},
 awards:{name:'Awards stage',icon:'🏆',detail:'Visit the trophy stage',playable:false}
});
export function pinPosition([x,y]){
 const clamp=n=>Math.max(7,Math.min(93,n));
 return [clamp(50+x*3),clamp(50+y*3)];
}
export function availableStops(points){return points.filter(p=>Object.hasOwn(STOP_INFO,p.id)).map(p=>({...STOP_INFO[p.id],id:p.id,position:p.position}));}

export function farmSignMesh(icon){
 const wood=[.41,.27,.14],board=[.8,.61,.35],cream=[.97,.88,.61],paint=icon==='bake'?[.62,.25,.17]:[.30,.42,.25],v=[];
 function box(x,y,z,w,d,h,color){
  const a=[x-w/2,y-d/2,z],b=[x+w/2,y-d/2,z],c=[x+w/2,y+d/2,z],e=[x-w/2,y+d/2,z],at=[a[0],a[1],z+h],bt=[b[0],b[1],z+h],ct=[c[0],c[1],z+h],et=[e[0],e[1],z+h];
  for(const q of [[a,b,bt,at],[b,c,ct,bt],[c,e,et,ct],[e,a,at,et],[at,bt,ct,et]])for(const p of [q[0],q[1],q[2],q[0],q[2],q[3]])v.push(...p,...color);
 }
 box(0,0,0,.12,.13,1.26,wood);box(0,0,.91,.92,.14,.42,wood);box(0,.01,.96,.83,.135,.33,board);
 for(const [x,z,w,h] of icon==='bake'?[[-.01,1.022,.48,.07],[0,1.096,.40,.06],[0,1.156,.26,.055]]:[[.015,1.01,.27,.15],[.145,1.115,.14,.10],[.21,1.14,.08,.045],[-.12,1.10,.11,.06]]){
  box(x,.087,z,w,.026,h,paint);box(x,-.087,z,w,.026,h,cream);
 }
 return {data:new Float32Array(v)};
}
