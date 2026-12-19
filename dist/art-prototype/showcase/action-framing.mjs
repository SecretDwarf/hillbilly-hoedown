import {WAGON_POSITION} from '../hay/wagon-loading.js';
import {nearestUncaughtHen} from './hen-approach.mjs';

const [wx,wy]=WAGON_POSITION;
export const HAY_ACTORS=Object.freeze([[wx-2.55,wy+.9],[wx-1.1,wy+.15]].map(Object.freeze));
const offsets=(x,y,z0,z1,w,d)=>[-w,w].flatMap(dx=>[-d,d].flatMap(dy=>[z0,z1].map(z=>[x+dx,y+dy,z])));
// Include the wagon bed, both roles, and the entire toss/recovery envelope.
// These bounds stay fixed through a role swap, so the camera does not jump mid-toss.
const hayActionPoints=[
 ...offsets(wx,wy,0,1,.95,1.22),
 ...HAY_ACTORS.flatMap(([x,y])=>offsets(x,y,0,1.22,.32,.32)),
 ...HAY_ACTORS.flatMap(([x,y])=>offsets(x,y,0,2.02,.39,.39))
];

export function actionFramePoints(activity,round){
 if(activity==='hay')return hayActionPoints;
 if(activity!=='coop'||!round?.actor)return [];
 const [x,y]=round.actor.position;
 const hen=nearestUncaughtHen(round);
 return [...offsets(x,y,0,1.22,.35,.35),...(hen?offsets(hen.x,hen.y,.03,.54,.37,.37):[])];
}

const subtract=(a,b)=>a.map((v,i)=>v-b[i]);
const normalized=a=>{const len=Math.hypot(...a);return a.map(n=>n/len);};
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];

// Matches the WebGL camera in movement/scene.js; coordinates are clip-space x/y.
export function projectActionPoint(point,{eye,target,zoom,aspect}){
 const forward=normalized(subtract(target,eye));
 const right=normalized(cross(forward,[0,0,1])),up=cross(right,forward);
 const offset=subtract(point,eye),depth=dot(offset,forward);
 if(depth<=0)return null;
 return [dot(offset,right)*zoom/(depth*Math.max(1,aspect)),dot(offset,up)*zoom*Math.min(1,aspect)/depth];
}

export function actionFrameZoom(activity,round,camera){
 if(camera.aspect>=1.4||!(camera.aspect>0))return camera.zoom;
 let fit=1;
 for(const point of actionFramePoints(activity,round)){
  const coords=projectActionPoint(point,camera);
  if(coords)fit=Math.max(fit,Math.abs(coords[0])/.72,Math.abs(coords[1])/.54);
 }
 // Zoom out only as far as needed to keep the target clear of the HUD and lower controls.
 return camera.zoom/fit;
}
