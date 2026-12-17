import {grannyMesh} from './granny.js';
import {rockingChairMesh,rockerPoint} from '../rocker/rocker.js';
import {gooseMesh} from '../goose/goose.js';
export function grannySceneMesh({outfit='lilac',action='idle',phase=0,rock=false,chair=true,goose=true}={}){
 const angle=rock?.10*Math.sin(phase):0;
 const data=[];
 const append=(m,transform)=>{for(let i=0;i<m.data.length;i+=6){let q=m.data.slice(i,i+3);if(transform)q=transform(q);data.push(...q,...m.data.slice(i+3,i+6));}};
 if(chair)append(rockingChairMesh({finish:'oak',angle,cushion:false}));
 append(grannyMesh(outfit,action,phase),q=>rockerPoint(q,angle));
 if(goose&&action==='hold'){
  // Reuse the existing goose, scaled for a lap-size presentation only.
  append(gooseMesh('white','idle',phase),([x,y,z])=>rockerPoint([.03+y*.60,.27-x*.60,.62+z*.60],angle));
 }
 if(goose&&action==='feed')append(gooseMesh('white','idle',phase),([x,y,z])=>[.48-y*.76,.45+x*.76,z*.76]);
 return {data:new Float32Array(data),triangles:data.length/18};
}
