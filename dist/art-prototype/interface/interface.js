// Shared controls/HUD sandbox state, for testing the interface without a minigame.
// The points from gear collection are DEMO ONLY, not the real game scoring rules.
import {TEAM_IDS,teamIdentity,createScoreboard,commitScoreRound,matchResult} from '../scoreboard/scoreboard.js';
export const INTERFACE_ITEMS=[
 {id:'r-crate',team:'red',type:'crate',position:[-2.2,-1.6]},
 {id:'r-barrel',team:'red',type:'barrel',position:[-2.5,1.4]},
 {id:'b-crate',team:'blue',type:'crate',position:[2.2,-1.6]},
 {id:'b-barrel',team:'blue',type:'barrel',position:[2.5,1.4]}
];
export function createInterfaceDemo({team='red',rounds=3,seconds=45}={}){
 if(!['red','blue'].includes(team)||!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid demo settings');
 return {team,scoreboard:createScoreboard({teams:TEAM_IDS.slice(0,2).map(id=>teamIdentity(id)),rounds}),seconds,remaining:seconds,position:[0,0],angle:0,paused:false,phase:'playing',collected:[],pending:{red:0,blue:0},message:'Find your team’s branded gear.'};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function nearItem(state){return INTERFACE_ITEMS.map(q=>({...q,distance:Math.hypot(q.position[0]-state.position[0],q.position[1]-state.position[1])})).filter(q=>q.distance<1.18).sort((a,b)=>a.distance-b.distance)[0]??null;}
export function finishInterfaceRound(state){
 if(state.phase!=='playing')return state;
 const scoreboard=commitScoreRound(state.scoreboard,state.pending);
 return {...state,scoreboard,phase:matchResult(scoreboard).complete?'finished':'between',paused:false,pending:{red:0,blue:0},message:matchResult(scoreboard).complete?'Demo match complete.':'Round recorded.'};
}
export function stepInterface(state,{dt=0,move=[0,0]}={}){
 if(state.paused||state.phase!=='playing')return state;
 if(!Number.isFinite(dt)||dt<0||!Array.isArray(move)||move.length!==2||!move.every(Number.isFinite))throw Error('Invalid movement');
 const norm=Math.max(1,Math.hypot(...move)),v=move.map(x=>x/norm),position=state.position.map((x,i)=>clamp(x+v[i]*2.5*Math.min(dt,.1),-4.8,4.8));
 // Simple item footprints to keep the player out of props. This is a demo, not final physics.
 if(INTERFACE_ITEMS.some(q=>Math.hypot(q.position[0]-position[0],q.position[1]-position[1])<.57))position.splice(0,2,...state.position);
 const next={...state,position,angle:Math.hypot(...v)>.02?Math.atan2(-v[0],v[1]):state.angle,remaining:Math.max(0,state.remaining-dt)};
 return next.remaining===0?finishInterfaceRound(next):next;
}
export function interactInterface(state){
 if(state.paused||state.phase!=='playing')return state;
 const q=nearItem(state);if(!q)return {...state,message:'Move closer to a team item.'};
 if(q.team!==state.team)return {...state,message:'That gear belongs to the other team.'};
 if(state.collected.includes(q.id))return {...state,message:'Already checked this round.'};
 const next={...state,collected:[...state.collected,q.id],pending:{...state.pending,[state.team]:state.pending[state.team]+1},message:'Gear checked! +1 demo point.'};
 return next.collected.length===2?finishInterfaceRound(next):next;
}
export function nextInterfaceRound(state){
 if(state.phase!=='between')return state;
 return {...state,phase:'playing',remaining:state.seconds,position:[0,0],collected:[],pending:{red:0,blue:0},message:'Find your team’s branded gear.'};
}
export function toggleInterfacePause(state){return state.phase==='playing'?{...state,paused:!state.paused}:state;}
