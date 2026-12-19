import {lobbyBlocked,LOBBY_BOUNDS,LOBBY_POINTS} from './lobby.js';
import {GARDEN_LOOKOUT} from '../garden-beds/harvest-props.js';
import {SUPPER_LOOKOUT} from '../stations/stations.js';

export const RANCH_DAY_KEY='hillbilly:ranch-day:v1';
export const RANCH_DAY=Object.freeze([
 {id:'demo-gate',label:"Granny’s gate",icon:'🔧',position:[-10,.05],range:1.35,action:'Fix the loose gate',detail:'Patch the broken gate before the chickens get out.',done:'Gate mended. The garden is next.'},
 {id:'demo-garden',label:'Garden beds',icon:'🌽',position:GARDEN_LOOKOUT,range:1.35,action:'Harvest supper vegetables',detail:'Gather the ripe corn from Granny’s garden.',done:'Corn in the crate. Nice work.'},
 {id:'demo-hens',label:'Hen house',icon:'🥚',position:LOBBY_POINTS.find(p=>p.id==='coop').position,range:1.35,action:'Collect the eggs',detail:'Pick up the eggs from the straw-lined tray.',done:'Eggs gathered. Bring supper to the table.'},
 {id:'demo-supper',label:'Supper bell',icon:'🔔',position:SUPPER_LOOKOUT,range:1.35,action:'Ring the supper bell',detail:'Take the harvest to the table and ring Granny’s bell.',done:'Granny: “Gate’s fixed, harvest is in, and supper’s ready!”'},
].map(stop=>Object.freeze({...stop,position:Object.freeze([...stop.position])})));

export function ranchDayCheckpoint(raw){
 return Number.isInteger(raw)&&raw>=0&&raw<=RANCH_DAY.length?raw:0;
}
export function ranchDayReady(step,position){
 const target=RANCH_DAY[step];
 return !!target&&Math.hypot(position[0]-target.position[0],position[1]-target.position[1])<=target.range;
}
export function doRanchChore(step,position){
 return ranchDayReady(step,position)?step+1:step;
}
export function ranchDayScenery(step){
 return {gate:step>=1?'repaired':'damaged',garden:step>=2?'harvested':'ripe',hen:step>=3?'collected':'full',supper:step===RANCH_DAY.length?'served':'waiting'};
}

// The bell follows the same checkpoint that serves the table. Loading a
// completed checkpoint restores its caption without replaying the sound.
export function ranchDayBell(previous,step=previous){
 const end=RANCH_DAY.length;
 return {
  label:step===end?'Supper bell rung. Supper is served!':step===end-1?'Supper bell not rung. Ring it at the table.':null,
  sound:previous===end-1&&step===end?'finish':null
 };
}

// Guide uses the same walkable footprints as keyboard/joystick. It does not teleport.
export function ranchDayPath(position,step){
 const target=RANCH_DAY[step];
 if(!target||ranchDayReady(step,position))return [];
 const grid=.4, size=Math.floor(2*LOBBY_BOUNDS/grid), start=-size/2*grid, width=size+1;
 const id=(x,y)=>y*width+x;
 const point=n=>[start+(n%width)*grid,start+Math.floor(n/width)*grid];
 const near=position.map(value=>Math.max(0,Math.min(size,Math.round((value-start)/grid))));
 const clear=(a,b)=>{
  const segments=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.09));
  for(let i=1;i<=segments;i++)if(lobbyBlocked(a[0]+(b[0]-a[0])*i/segments,a[1]+(b[1]-a[1])*i/segments))return false;
  return true;
 };
 const parent=new Int32Array(width*width).fill(-2),queue=[];
 for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
  const x=near[0]+ox,y=near[1]+oy;
  if(x<0||x>size||y<0||y>size)continue;
  const n=id(x,y);
  if(clear(position,point(n))){queue.push(n);parent[n]=-1;}
 }
 for(let i=0;i<queue.length;i++){
  const n=queue[i],p=point(n),x=n%width,y=Math.floor(n/width);
  if(Math.hypot(p[0]-target.position[0],p[1]-target.position[1])<=target.range*.82){
   const route=[];
   for(let j=n;j!==-1;j=parent[j])route.push(point(j));
   route.reverse();
   const compact=[];
   let from=position,k=0;
   while(k<route.length){
    let far=k;
    for(let i=k+1;i<route.length;i++){if(!clear(from,route[i]))break;far=i;}
    from=route[far];compact.push(from);k=far+1;
   }
   return compact;
  }
  for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
   if(nx<0||nx>size||ny<0||ny>size)continue;
   const next=id(nx,ny);
   if(parent[next]!==-2||!clear(p,point(next)))continue;
   parent[next]=n;queue.push(next);
  }
 }
 return [];
}
