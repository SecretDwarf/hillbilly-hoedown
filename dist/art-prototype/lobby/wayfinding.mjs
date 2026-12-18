import {RANCH_PRACTICE} from './ranch-practice.mjs';
// Route labels for the farm notice board; only already-wired activities are playable.
export const STOP_INFO=Object.freeze({
 bake:{name:'Bake shed',icon:'🥧',detail:'Pie Cookin’ practice',playable:true,post:[-6.9,-2.75]},
 coop:{name:'Hen house',icon:'🐔',detail:'Hen Roundup',playable:true,post:[5.2,-3.35]},
 granny:{name:'Granny’s porch',icon:'🏡',detail:'Gift pie and a visit',playable:false,mapOffset:[-1,-3]},
 field:{name:'Crop beds',icon:'🌱',detail:'Explore the garden',playable:false,mapOffset:[0,2]},
 ...Object.fromEntries(RANCH_PRACTICE.map(stop=>[stop.id,{name:stop.place[0].toUpperCase()+stop.place.slice(1),icon:stop.icon,detail:stop.title+' practice',playable:true,mapOffset:({feed:[3.2,-2.8],barn:[2,0],hay:[1,-2],pull:[-1,-1]})[stop.id]}])),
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

// The physical arrows point along the main east-west path before each turn.
export const CROSSROADS_SIGN=Object.freeze([-1.86,1.47,0]);
export const CROSSROADS_ARROWS=Object.freeze([
 {id:'bake',word:'PIE',x:-1,z:.82,paint:[.54,.20,.15]},
 {id:'coop',word:'HENS',x:1,z:.49,paint:[.25,.39,.23]},
].map(Object.freeze));
export const CROSSROADS_COLLIDERS=Object.freeze([-.56,.56].map(x=>Object.freeze({
 kind:'circle',x:CROSSROADS_SIGN[0]+x,y:CROSSROADS_SIGN[1],r:.13,
})));

const GLYPHS=Object.freeze({
 A:['010','101','111','101','101'], C:['111','100','100','100','111'],
 E:['111','100','110','100','111'], H:['101','101','111','101','101'],
 I:['111','010','010','010','111'], N:['101','111','111','101','101'],
 P:['110','101','110','100','100'], R:['110','101','110','101','101'],
 S:['111','100','111','001','111'],
});
export function crossroadsSignMesh(){
 const data=[];
 const wood=[.40,.27,.16],trim=[.78,.58,.31],cream=[.98,.91,.72],carved=[.22,.34,.28];
 const tri=(a,b,c,col)=>{for(const p of [a,b,c])data.push(...p,...col);};
 function polygon(points,depth,col){
  const lo=points.map(([x,z])=>[x,-depth/2,z]),hi=points.map(([x,z])=>[x,depth/2,z]);
  for(let i=1;i<points.length-1;i++){tri(lo[0],lo[i],lo[i+1],col);tri(hi[0],hi[i+1],hi[i],col);}
  for(let i=0;i<points.length;i++){const k=(i+1)%points.length;tri(lo[i],hi[i],lo[k],col);tri(hi[i],hi[k],lo[k],col);}
 }
 function box(x,z,w,h,depth,col){polygon([[x-w/2,z],[x+w/2,z],[x+w/2,z+h],[x-w/2,z+h]],depth,col);}
 function mark(word,z,center,scale,col,offset){
  const count=word.length*4-1;
  for(const [i,ch] of [...word].entries())for(const [row,line] of GLYPHS[ch].entries())for(const [j,on] of [...line].entries())if(on==='1'){
   for(const face of [-1,1]){
    const x=center-face*(i*4+j-(count-1)/2)*scale,y=offset*face,a=z+(4-row)*scale;
    const l=[x-scale*.501,y,a],r=[x+scale*.501,y,a],u=[x+scale*.501,y,a+scale*1.001],v=[x-scale*.501,y,a+scale*1.001];
    if(face===1){tri(l,u,r,col);tri(l,v,u,col);}else{tri(l,r,u,col);tri(l,u,v,col);}
   }
  }
 }
 for(const x of [-.56,.56]){
  box(x,0,.16,1.68,.17,wood);
  box(x,.018,.24,.16,.23,[.49,.43,.34]);
  box(x,1.61,.2,.11,.21,trim);
 }
 box(0,1.19,1.43,.42,.18,wood);box(0,1.232,1.325,.334,.193,trim);
 box(0,1.26,1.252,.28,.200,carved);
 mark('RANCH',1.298,0,.054,cream,.102);
 for(const {word,x,z,paint} of CROSSROADS_ARROWS){
  polygon([[-.87*x,z],[.64*x,z],[.91*x,z+.13],[.64*x,z+.26],[-.87*x,z+.26]],.20,wood);
  polygon([[-.82*x,z+.031],[.62*x,z+.031],[.83*x,z+.13],[.62*x,z+.229],[-.82*x,z+.229]],.212,paint);
  mark(word,z+.036,-x*.09,.038,cream,.108);
 }
 return {data:new Float32Array(data)};
}
