// Cosmetic ranch animals: reuse the authored action poses at their existing placements.
// No walking paths, collision, AI, round state, or score changes.
import {cowMesh} from '../cow/cow.js';
import {sheepMesh} from '../sheep/sheep.js';
import {pigMesh} from '../pig/pig.js';
import {dogMesh} from '../dog/dog.js';
import {chickenMesh} from '../chicken/chicken.js';
import {duckMesh} from '../duck/duck.js';

const TAU=Math.PI*2;
export const ANIMAL_IDLE_HZ=12, ANIMAL_IDLE_RADIUS=9, ANIMAL_IDLE_FRAMES=8;
const profiles={
 cow:{mesh:cowMesh,color:'holstein',action:'graze',cycles:.20},
 sheep:{mesh:sheepMesh,color:'cream',action:'graze',cycles:.27},
 pig:{mesh:pigMesh,color:'pink',action:'idle',cycles:.65},
 dog:{mesh:dogMesh,color:'collie',action:'sit',cycles:.90},
 hen:{mesh:chickenMesh,color:'white',action:'peck',cycles:.72},
 mallard:{mesh:duckMesh,color:'mallard',action:'swim',cycles:.54},
 whiteDuck:{mesh:duckMesh,color:'white',action:'swim',cycles:.48}
};
const placements=[
 ['dog','dog',[-6.75,-4.1,0],.5,.12],
 ['cow','cow',[9,-3.5,0],-.65,.10],
 ['sheep','sheep',[11.5,-2,0],.75,.47],
 ['pig','pig',[10.15,-1.9,0],-.4,.25],
 ['hen-a','hen',[3.1,-2.9,0],.2,.05],
 ['hen-b','hen',[4.6,-3.0,0],-.8,.39],
 ['hen-c','hen',[4.8,-5.0,0],.9,.73],
 ['mallard','mallard',[-8.1,4.12,-.06],.3,.21],
 ['white-duck','whiteDuck',[-8.65,3.6,-.045],-.8,.69]
];
export const RANCH_ANIMALS=Object.freeze(Object.fromEntries(placements.map(([id,profile,origin,angle,offset])=>[id,Object.freeze({id,profile,origin:Object.freeze(origin),angle,offset})])));
function profileFor(id){
 if(!Object.hasOwn(profiles,id))throw RangeError('Unknown animal idle profile');
 return profiles[id];
}
export function animalIdleRest(profile){
 const p=profileFor(profile);return p.mesh(p.color,p.action,0);
}
export function createAnimalIdleCache(){
 const clips=new Map();
 function ready(profile){profileFor(profile);return clips.get(profile)?.length===ANIMAL_IDLE_FRAMES;}
 // One pose per call: the live renderer can warm clips gradually rather than
 // generating a whole clip in a single phone render frame.
 function prepare(profile){
  const p=profileFor(profile);if(!clips.has(profile))clips.set(profile,[]);
  const frames=clips.get(profile);if(frames.length===ANIMAL_IDLE_FRAMES)return true;
  const data=p.mesh(p.color,p.action,frames.length*TAU/ANIMAL_IDLE_FRAMES).data;
  const xyz=new Float32Array(data.length/2);
  for(let j=0,k=0;j<data.length;j+=6,k+=3){xyz[k]=data[j];xyz[k+1]=data[j+1];xyz[k+2]=data[j+2];}
  if(frames.length&&xyz.length!==frames[0].length)throw Error('Animal pose topology changed');
  frames.push(xyz);return ready(profile);
 }
 return {ready,prepare,get(profile){while(!ready(profile))prepare(profile);return clips.get(profile);},get count(){return clips.size;}};
}
export function animalIdleTick(instance,clock,playerPosition,{enabled=true,map=false}={}){
 if(!Number.isFinite(clock)||clock<0||!Array.isArray(playerPosition)||playerPosition.length!==2||!playerPosition.every(Number.isFinite))throw RangeError('Invalid animal idle clock or position');
 return !enabled||map||Math.hypot(playerPosition[0]-instance.origin[0],playerPosition[1]-instance.origin[1])>ANIMAL_IDLE_RADIUS?-1:Math.floor(clock*ANIMAL_IDLE_HZ);
}
// Writes world positions into a caller-owned lit interleaved buffer; RGB stays unchanged.
export function sampleAnimalIdle(instance,tick,out,cache,restData){
 if(!Number.isInteger(tick)||tick< -1||!(out instanceof Float32Array)||out.length%18||!(restData instanceof Float32Array)||restData.length!==out.length)throw RangeError('Invalid animal idle sample');
 if(tick===-1){out.set(restData);return out;}
 const p=profileFor(instance.profile),frames=cache.get(instance.profile),phase=((tick/ANIMAL_IDLE_HZ*p.cycles+instance.offset)%1)*frames.length;
 const index=Math.floor(phase),f=phase-index,a=frames[index],b=frames[(index+1)%frames.length];
 if(a.length*2!==out.length)throw RangeError('Animal idle clip topology mismatch');
 const c=Math.cos(instance.angle),s=Math.sin(instance.angle),[ox,oy,oz]=instance.origin;
 for(let i=0,j=0;i<out.length;i+=6,j+=3){
  const x=a[j]+(b[j]-a[j])*f,y=a[j+1]+(b[j+1]-a[j+1])*f,z=a[j+2]+(b[j+2]-a[j+2])*f;
  out[i]=x*c-y*s+ox;out[i+1]=x*s+y*c+oy;out[i+2]=z+oz;
 }
 return out;
}
