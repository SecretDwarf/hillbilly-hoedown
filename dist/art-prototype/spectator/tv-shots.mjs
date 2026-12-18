// Static samples from the same ranch models: not player camera streams.
import {createScene} from '../../movement/scene.js';
import {createLobbyScene} from '../lobby/layout.js';
import {simplifiedFarmer} from '../farmer.js';
import {LIGHTING_PRESETS,prepareLightingMesh,shadeLightingMesh} from '../lighting/lighting.js';
import {POND_PREVIEW_POSITION} from '../fishing/fishing.js';
import {GARDEN_LOOKOUT} from '../garden-beds/harvest-props.js';
import {AWARDS_LOOKOUT} from '../trophy/trophy.js';
export const TV_SHOTS=Object.freeze([
 {seat:1,team:'red',style:'mustache',name:'Hen house',position:[3.7,-2.70],yaw:.43},
 {seat:2,team:'blue',style:'beard',name:'Pond landing',position:POND_PREVIEW_POSITION,yaw:.43},
 {seat:3,team:'green',style:'ponytail',name:'Garden beds',position:GARDEN_LOOKOUT,yaw:.43},
 {seat:4,team:'gold',style:'braids',name:'Awards stage',position:AWARDS_LOOKOUT,yaw:.43},
].map(s=>Object.freeze({...s,position:Object.freeze([...s.position])})));

export function shotCamera(shot,aspect){
 if(!Number.isFinite(aspect)||aspect<=0)throw RangeError('Invalid shot aspect');
 const [x,y]=shot.position,d=aspect<1?10.8:9.5;
 return {target:[x,y,.55],eye:[x+Math.sin(shot.yaw)*d,y+Math.cos(shot.yaw)*d,d*.98],zoom:aspect<1?2.55:2.65};
}
export function createRanchShotRenderer(source){
 const scene=createScene(source),gl=source.getContext('webgl'),world=createLobbyScene(),profile=LIGHTING_PRESETS.afternoon;
 const meshes=world.meshes.map(q=>scene.mesh(shadeLightingMesh(q.prepared,profile,world)));
 const farmers=TV_SHOTS.map(s=>scene.mesh(shadeLightingMesh(prepareLightingMesh(simplifiedFarmer(s.team,'cap',s.style).data),profile)));
 gl.clearColor(.63,.74,.68,1);
 const cache=new Map();
 function render(destination,seat,size){
  const shot=TV_SHOTS[seat-1];if(!shot||!['full','half','quarter'].includes(size))throw RangeError('Invalid camera sample');
  // Use the same aspect as the physical pane, not one cropped wide screenshot.
  const width=size==='half'?480:640,height=size==='half'?540:360;
  const key=seat+':'+size;
  if(!cache.has(key)){
   source.style.width=width+'px';source.style.height=height+'px';
   const c=shotCamera(shot,width/height);scene.begin(c.eye,c.target,c.zoom,0);
   for(const mesh of meshes)scene.paint(mesh);
   scene.paint(farmers[seat-1],[...shot.position,0],shot.yaw);
   // Copy the back buffer immediately after the static render.
   const still=document.createElement('canvas');still.width=width;still.height=height;still.getContext('2d').drawImage(source,0,0,width,height);
   cache.set(key,still);
  }
  destination.width=width;destination.height=height;destination.getContext('2d').drawImage(cache.get(key),0,0);
 }
 return {render};
}
