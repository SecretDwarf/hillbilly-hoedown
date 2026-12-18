// Walkable lobby layout and interaction sandbox.
import {CORNHOLE_COLLIDERS} from '../sports/sports.js';
import {terrainWalkable} from '../terrain/terrain.js';
import {roundLighting} from '../lighting/lighting.js';
import {cloudCowEvent} from '../weather/weather.js';
import {BAKE_SHED} from './farm-route.mjs';
import {STOP_INFO,CROSSROADS_COLLIDERS} from './wayfinding.mjs';
import {HARVEST_COLLIDERS} from '../garden-beds/harvest-props.js';
import {FEED_STORE_LOOKOUT,FEED_STORE_COLLIDERS,MIDWAY_COLLIDER} from '../fair/fair.js';
import {SUPPER_COLLIDERS,BAKE_STAND_COLLIDER,CHILI_COLLIDERS,BUTTER_COLLIDERS} from '../stations/stations.js';
import {WAGON_COLLIDERS} from '../hay/wagon-loading.js';
import {AWARDS_LOOKOUT,AWARDS_BENCH_COLLIDERS} from '../trophy/trophy.js';
import {HEN_STATION_COLLIDER} from '../coop/coop.js';
import {BARN_PAINT_COLLIDERS} from '../barn/barn.js';
import {PAPER_COLLIDERS,PULL_COLLIDERS} from '../vehicles/vehicles.js';
import {GATE_COLLIDERS} from './granny-gate.js';
export const LOBBY_BOUNDS=13.55;
export const LOBBY_POINTS=[
 {id:'granny',label:'Granny’s porch',position:[-8,-4.65],range:1.45,action:'Talk to Granny',description:'Granny and her goose'},
 {id:'pie',label:'Gift pie',position:[-11,-3.25],range:1.18,action:'Pick up pie',description:'A pie for Granny'},
 {id:'well',label:'Wash station',position:[-4.8,-3.35],range:1.40,action:'Wash up',description:'Wash off mud before visiting Granny'},
 {id:BAKE_SHED.id,label:'Bake shed',position:BAKE_SHED.position,range:1.15,action:'Play Pie Cookin’',description:'Walk up to the pie stand to practice baking'},
 {id:'mud',label:'Mud puddle',position:[11.0,2.8],range:1.12,action:'Play in mud',description:'A muddy bit of fun'},
 {id:'barn',label:'Barn games',position:[7.25,-4.7],range:1.40,action:'Visit barn',description:'Animal and farm-work games'},
 {id:'coop',label:'Hen house',position:[3.7,-2.70],range:1.30,action:'Visit hen house',description:'Hen house and chicken games'},
 {id:'pond',label:'Fishing pond',position:[-6.3,4],range:1.15,action:'Visit pond',description:'Fishing and water games'},
 {id:'field',label:'Crop fields',position:[-5.0,7.0],range:1.35,action:'Visit field',description:'Planting and harvesting games'},
 {id:'feed',label:'Feed store',position:FEED_STORE_LOOKOUT,range:1.05,action:'Look at pickup counter',description:'Feed store pickup counter'},
 {id:'awards',label:'Awards stage',position:AWARDS_LOOKOUT,range:1.3,action:'Visit awards',description:'Champion trophy and celebration'},
 {id:'gather',label:'Team gathering',position:[0,4.25],range:1.4,action:'Visit gathering',description:'Meet up before the next game'}
];
// Conservative building and prop footprints; the paths and interaction points stay open.
export const LOBBY_COLLIDERS=[
 ...GATE_COLLIDERS,
 ...CROSSROADS_COLLIDERS,
 ...PAPER_COLLIDERS,
 ...PULL_COLLIDERS,
 ...CORNHOLE_COLLIDERS,
 ...BARN_PAINT_COLLIDERS,
 ...WAGON_COLLIDERS,
 ...SUPPER_COLLIDERS,
 ...CHILI_COLLIDERS,
 ...BUTTER_COLLIDERS,
 ...FEED_STORE_COLLIDERS,
 MIDWAY_COLLIDER,
 {kind:'circle',x:-4.4,y:-6.24,r:.15},
 ...HARVEST_COLLIDERS,
 ...['bake','coop'].map(id=>({kind:'circle',x:STOP_INFO[id].post[0],y:STOP_INFO[id].post[1],r:.17})),
 {kind:'box',x:-8,y:-8.3,w:6.25,h:6.1}, // house, porch and exterior rail (no interiors yet)
 {kind:'box',x:8,y:-9,w:6.35,h:6.9},
 {kind:'box',x:3.7,y:-4.4,w:2.3,h:1.9},
 HEN_STATION_COLLIDER,
 {kind:'box',x:10.25,y:-2.8,w:4.75,h:3.8}, // animal pen
 {kind:'circle',x:-4.8,y:-3.35,r:.69},
 BAKE_STAND_COLLIDER,
 {kind:'box',x:-11,y:-3.25,w:.9,h:.8},
 {kind:'box',x:8,y:8,w:5.15,h:2.15},
 ...AWARDS_BENCH_COLLIDERS,
 ...[5.1,10.9].map(x=>({kind:'circle',x,y:9.55,r:.13})),
 {kind:'circle',x:-12,y:4,r:.75},
 ...[[-12.5,-11.5],[-4.3,-11.7],[12,-11.5],[12,11.5],[-12,11.4],[-4.5,11.6],[4.5,11.7],[12,5.3]].map(([x,y])=>({kind:'circle',x,y,r:.28}))
];
export function lobbyBlocked(x,y){
 if(Math.abs(x)>LOBBY_BOUNDS||Math.abs(y)>LOBBY_BOUNDS)return true;
 if(!terrainWalkable('pond',x+8,y-4))return true;
 return LOBBY_COLLIDERS.some(q=>q.kind==='circle'?Math.hypot(x-q.x,y-q.y)<q.r+.19:Math.abs(x-q.x)<q.w/2+.19&&Math.abs(y-q.y)<q.h/2+.19);
}
export function createLobby({team='red',seed=2,totalRounds=3}={}){
 if(!['red','blue','green','gold'].includes(team)||!Number.isFinite(seed)||!Number.isInteger(totalRounds)||totalRounds<1||totalRounds>12)throw Error('Invalid lobby settings');
 return {team,seed,totalRounds,completed:0,position:[0,0],angle:0,dirty:false,hasPie:false,gifted:false,weather:'clear',lighting:roundLighting(1,totalRounds),event:null,paused:false,message:'Explore the farm. Visit Granny, collect her pie or wash up at the well.'};
}
export function nearbyLobbyPoint(state){return LOBBY_POINTS.map(p=>({...p,distance:Math.hypot(state.position[0]-p.position[0],state.position[1]-p.position[1])})).filter(p=>p.distance<=p.range).sort((a,b)=>a.distance-b.distance)[0]??null;}
export function stepLobby(state,{dt=0,move=[0,0]}={}){
 if(state.paused)return state;
 if(!Number.isFinite(dt)||dt<0||!Array.isArray(move)||move.length!==2||!move.every(Number.isFinite))throw Error('Invalid lobby movement');
 const n=Math.max(1,Math.hypot(...move)),v=move.map(x=>x/n*3.0*Math.min(dt,.1)),p=[...state.position];
 if(!lobbyBlocked(p[0]+v[0],p[1]))p[0]+=v[0];
 if(!lobbyBlocked(p[0],p[1]+v[1]))p[1]+=v[1];
 return {...state,position:p,angle:Math.hypot(...move)>.03?Math.atan2(-move[0],move[1]):state.angle};
}
export function interactLobby(state){
 if(state.paused)return state;
 const q=nearbyLobbyPoint(state);if(!q)return {...state,message:'Move closer to a farm activity.'};
 const s={...state,event:null};
 if(q.id==='pie'){if(s.hasPie||s.gifted)s.message='You already collected Granny’s pie.';else{s.hasPie=true;s.message='Pie collected! Bring it to Granny’s porch.';s.event={type:'sparkle',position:[...q.position,.8]};}}
 else if(q.id==='mud'){s.dirty=true;s.message='You got muddy! Wash at the well before visiting Granny.';s.event={type:'soil',position:[...s.position,.04]};}
 else if(q.id==='well'){s.dirty=false;s.message='All cleaned up!';s.event={type:'splash',position:[...s.position,.5]};}
 else if(q.id==='granny'){
  if(s.dirty)s.message='Granny: “Not with those muddy boots! Wash up at the well first.”';
  else if(s.hasPie){s.gifted=true;s.hasPie=false;s.message='Granny: “A pie for me? Bless your heart!”';s.event={type:'heart',position:[-9.5,-5.0,1.55]};}
  else{s.message=s.gifted?'Granny: “That goose sure loves company!”':'Granny: “There’s a pie by the porch if you’d fetch it for me.”';}
 }
 else if(q.id==='feed')s.message='The feed store is a landmark for now. Compare its order displays in Asset preview.';
 else s.message=q.description+' — activity entry reserved for the minigame integration.';
 return s;
}
// Explicitly simulate returning after a completed round; this is not a live match.
export function completeLobbyRound(state){
 const completed=Math.min(state.totalRounds,state.completed+1),advanced=completed>state.completed;
 return {...state,completed,lighting:roundLighting(Math.min(state.totalRounds,completed+1),state.totalRounds),event:advanced?cloudCowEvent({matchSeed:state.seed,completedRounds:completed,lobby:true}):null,message:advanced?'Returned from round '+completed+'.':'All demo rounds completed.'};
}
