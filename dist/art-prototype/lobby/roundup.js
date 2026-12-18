// Original local two-team hen roundup drill. This is a prototype activity,
// not the full Fox'n da Hen House minigame. Both teams play identical setups.
import {TEAM_IDS,teamIdentity,createScoreboard,commitScoreRound,matchResult,awardBrand} from '../scoreboard/scoreboard.js';
export const ROUNDUP_SECONDS=25;
export const ROUNDUP_BOUNDS={left:.9,right:7.1,top:-1.8,bottom:3.6};
export const ROUNDUP_SPAWN=[3.7,-1.5];
const HOME=[[1.6,-.4],[3.5,.2],[5.7,-.2],[2.1,2.5],[4.3,2.9],[6.4,2.4]];
export function createRoundup(first='red',second=TEAM_IDS[(TEAM_IDS.indexOf(first)+1)%TEAM_IDS.length]){
 if(first===second)throw Error('Choose distinct teams');
 const board=createScoreboard({teams:[teamIdentity(first),teamIdentity(second)],rounds:1});
 return {phase:'ready',board,turn:0,remaining:ROUNDUP_SECONDS,hens:[],caught:0,scores:{},elapsed:0};
}
export function beginRoundup(s){
 if(!['ready','handoff'].includes(s.phase))return s;
 return {...s,phase:'playing',caught:0,remaining:ROUNDUP_SECONDS,elapsed:0,hens:HOME.map(([x,y],i)=>({id:i,x,y,angle:0,caught:false}))};
}
export function activeTeam(s){return s.board.teams[s.turn];}
export function roundBounds(p){const b=ROUNDUP_BOUNDS;return [Math.max(b.left,Math.min(b.right,p[0])),Math.max(b.top,Math.min(b.bottom,p[1]))];}
export function roundupBoundaryMesh(){
 const b=ROUNDUP_BOUNDS,d=[],col=[.98,.89,.62],z=.045;
 function strip(x,y,w,h){for(const [a,c] of [[x,y],[x+w,y],[x+w,y+h],[x,y],[x+w,y+h],[x,y+h]])d.push(a,c,z,...col);}
 for(let x=b.left;x<b.right;x+=.55)for(const y of [b.top,b.bottom])strip(x,y-.035,Math.min(.37,b.right-x),.07);
 for(let y=b.top;y<b.bottom;y+=.55)for(const x of [b.left,b.right])strip(x-.035,y,.07,Math.min(.37,b.bottom-y));
 return new Float32Array(d);
}
export function closestHen(s,p){if(s.phase!=='playing')return null;return s.hens.filter(h=>!h.caught).map(h=>({...h,distance:Math.hypot(h.x-p[0],h.y-p[1])})).filter(h=>h.distance<=1.1).sort((a,b)=>a.distance-b.distance)[0]??null;}
function finish(s){
 const scores={...s.scores,[activeTeam(s).id]:s.caught};
 if(s.turn===0)return {...s,phase:'handoff',turn:1,scores};
 const board=commitScoreRound(s.board,scores);
 return {...s,phase:'finished',scores,board,result:matchResult(board),winner:awardBrand(board)};
}
export function stepRoundup(s,dt,p){
 if(s.phase!=='playing')return s;
 const elapsed=s.elapsed+Math.max(0,dt),remaining=Math.max(0,ROUNDUP_SECONDS-elapsed);
 const hens=s.hens.map(h=>{
  if(h.caught)return h;
  const dx=h.x-p[0],dy=h.y-p[1],d=Math.hypot(dx,dy);
  const u=elapsed*.78+h.id*2.1,a=Math.cos(u)*.24+(d<1.5?dx/Math.max(.1,d)*.8:0),b=Math.sin(u)*.24+(d<1.5?dy/Math.max(.1,d)*.8:0);
  const t=Math.min(.1,dt),pos=roundBounds([h.x+a*t,h.y+b*t]);
  return {...h,x:pos[0],y:pos[1],angle:Math.atan2(-a,b)};
 });
 const next={...s,hens,elapsed,remaining};return remaining<=0?finish(next):next;
}
export function catchHen(s,p){
 const h=closestHen(s,p);if(!h)return s;
 const next={...s,caught:s.caught+1,hens:s.hens.map(q=>q.id===h.id?{...q,caught:true}:q)};
 return next.caught===HOME.length?finish(next):next;
}
