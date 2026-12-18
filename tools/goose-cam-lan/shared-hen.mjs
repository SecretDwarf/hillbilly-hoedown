import {beginRoundup,createRoundup,stepRoundup,catchHen,roundBounds,ROUNDUP_SPAWN} from '../../dist/art-prototype/lobby/roundup.js';

const COLORS=['Red','Blue'];
const INPUT_LEASE=350;
const ONLINE_LEASE=4500;
const SPEED=2.35;

export function createSharedHen({now=Date.now,id=()=>globalThis.crypto.randomUUID()}={}){
 const present=new Map();
 let game=null;
 function touch(token,role){
  if(role==='player')present.set(token,now());
 }
 function available(){
  for(const [token,time] of present)if(now()-time>ONLINE_LEASE)present.delete(token);
  return [...present.keys()];
 }
 function start(){
  if(game?.phase==='playing')return false;
  const roster=available();
  if(roster.length<2)return false;
  game={id:id(),phase:'playing',round:beginRoundup(createRoundup()),players:roster.slice(0,2).map((token,i)=>({
   token,label:COLORS[i],p:roundBounds([ROUNDUP_SPAWN[0]+(i===0?-.65:.65),ROUNDUP_SPAWN[1]]),caught:0,x:0,y:0,until:0,seq:0
  }))};
  return true;
 }
 function reset(){game=null;}
 function settle(){
  if(game.round.phase!=='playing')game.phase='finished';
 }
 function tick(dt){
  if(game?.phase!=='playing'||!Number.isFinite(dt)||dt<=0)return;
  const t=Math.min(.1,dt),time=now();
  for(const p of game.players)if(p.until>time)p.p=roundBounds([p.p[0]+p.x*t*SPEED,p.p[1]+p.y*t*SPEED]);
  const [a,b]=game.players;
  game.round=stepRoundup(game.round,t,[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2]);
  settle();
 }
 function input(token,data){
  const p=game?.players.find(x=>x.token===token);
  if(!p)return 'seat';
  if(data.roundId!==game.id||game.phase!=='playing')return 'closed';
  if(!Number.isSafeInteger(data.seq)||data.seq<1||!Number.isFinite(data.x)||!Number.isFinite(data.y)||Math.abs(data.x)>1||Math.abs(data.y)>1||typeof data.catch!=='boolean')return 'invalid';
  if(data.seq<=p.seq)return 'ok';
  p.seq=data.seq;
  const n=Math.max(1,Math.hypot(data.x,data.y));
  p.x=data.x/n;p.y=data.y/n;p.until=now()+INPUT_LEASE;
  if(data.catch){
   const next=catchHen(game.round,p.p);
   if(next!==game.round)p.caught++;
   game.round=next;settle();
  }
  return 'ok';
 }
 function view(token){
  const ready=available().length;
  if(!game)return {phase:'waiting',ready};
  const players=game.players.map((p,i)=>({id:i,label:p.label,p:[...p.p],caught:p.caught,online:present.has(p.token)}));
  const you=game.players.findIndex(p=>p.token===token);
  return {id:game.id,phase:game.phase,ready,remaining:game.round.remaining,total:game.round.caught,hens:game.round.hens.filter(h=>!h.caught).map(({id,x,y})=>({id,x,y})),players,you,seq:you>=0?game.players[you].seq:0};
 }
 return {touch,start,reset,tick,input,view};
}