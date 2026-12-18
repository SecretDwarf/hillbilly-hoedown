import {terrainTileMesh} from '../terrain/terrain.js';
import {vegetationMesh} from '../vegetation/vegetation.js';
import {landscapeMesh} from '../landscape/landscape.js';
import {farmhouseMesh} from '../farmhouse/farmhouse.js';
import {simplifiedFarmer} from '../farmer.js';
import {prepareLightingMesh} from './lighting.js';
export function lightingDemo(){
 const pieces={ground:[],objects:[],emissive:[]};
 function place(data,x,y,z=0,group='objects',angle=0){
  const d=new Float32Array(data),s=Math.sin(angle),c=Math.cos(angle);
  for(let i=0;i<d.length;i+=6){let a=d[i],b=d[i+1];d[i]=a*c-b*s+x;d[i+1]=a*s+b*c+y;d[i+2]+=z;}pieces[group].push(d);
 }
 for(let x=-6;x<=6;x+=4)for(let y=-4;y<=4;y+=4){
  const tile=x===2?{type:'path',ports:5}:x===-2&&y===0?{type:'yard'}:x===6&&y===4?{type:'field'}:{type:'grass'};
  place(terrainTileMesh({...tile,seed:x*11+y*13}).data,x,y,0,'ground');
 }
 place(farmhouseMesh().data,-3,-2.7);
 place(vegetationMesh({type:'oak',seed:9}).data,6,-2.6);
 place(vegetationMesh({type:'apple',seed:5}).data,-6,3.6);
 place(vegetationMesh({type:'pine',seed:2}).data,6,-5);
 place(landscapeMesh({type:'stump'}).data,5.4,1.2);place(landscapeMesh({type:'stones'}).data,-5.5,2.0);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)place(vegetationMesh({type:'corn',seed:i+j*7}).data,5+i*.62,3+j*.62);
 place(simplifiedFarmer('red','cap','mustache').data,1.65,.65,0,'objects',-.25);
 place(simplifiedFarmer('blue','cap','beard').data,2.7,2.4,0,'objects',.25);
 // Simple temporary path-side lanterns provide a visible local-light source.
 function cube(cx,cy,z,w,h,color,group='objects'){
  const a=[cx-w/2,cy-w/2,z],b=[cx+w/2,cy-w/2,z],c=[cx+w/2,cy+w/2,z],d=[cx-w/2,cy+w/2,z],e=[a[0],a[1],z+h],f=[b[0],b[1],z+h],g=[c[0],c[1],z+h],k=[d[0],d[1],z+h],out=[];
  for(const q of [[a,b,f,e],[b,c,g,f],[c,d,k,g],[d,a,e,k],[e,f,g,k]])for(const p of [q[0],q[1],q[2],q[0],q[2],q[3]])out.push(...p,...color);pieces[group].push(new Float32Array(out));
 }
 const lamps=[];
 for(const [x,y] of [[.85,-1.3],[3.2,3.65],[-2.9,-.15]]){
  cube(x,y,0,.12,1.38,[.36,.27,.18]);cube(x,y,1.38,.28,.27,[.96,.71,.30],'emissive');cube(x,y,1.65,.34,.08,[.31,.25,.18]);cube(x,y,1.35,.31,.045,[.31,.25,.18]);lamps.push({position:[x,y,1.48],radius:3.65,color:[1,.72,.30],intensity:2.4});
 }
 const casters=[{x:-3,y:-2.7,radius:2.7,height:3},{x:6,y:-2.6,radius:1.1,height:3},{x:-6,y:3.6,radius:.85,height:2.4},{x:6,y:-5,radius:.8,height:3},{x:1.65,y:.65,radius:.32,height:1.5},{x:2.7,y:2.4,radius:.32,height:1.5}];
 function merge(list){const a=new Float32Array(list.reduce((s,v)=>s+v.length,0));let i=0;for(const d of list){a.set(d,i);i+=d.length;}return a;}
 return {meshes:Object.entries(pieces).map(([k,v])=>prepareLightingMesh(merge(v),{ground:k==='ground',emissive:k==='emissive'})),lamps,casters};
}
