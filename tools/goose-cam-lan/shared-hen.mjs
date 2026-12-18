import {beginRoundup,createRoundup,stepRoundup,catchHen,roundBounds,ROUNDUP_SPAWN} from '../../dist/art-prototype/lobby/roundup.js';
import {hayRelayStart,hayRelayTick,hayRelayAction,relayView,BALES_PER_WAGON} from '../../dist/field-games/hay-relay.js';

const COLORS=['Red','Blue'];
const INPUT_LEASE=350;
const ONLINE_LEASE=4500;
const SPEED=2.35;
export const SHARED_HAY_SECONDS=75;
const ownerFor=s=>s.phase==='swap'?-1:((s.phase==='ready'?s.thrower:s.catcher)-1);

export function createSharedHen({now=Date.now,id=()=>globalThis.crypto.randomUUID()}={}){
 const present=new Map();
 const results={};
 let game=null,roster=null;
 function touch(token,role){if(role==='player')present.set(token,now());}
 function available(){
  for(const [token,time] of present)if(now()-time>ONLINE_LEASE)present.delete(token);
  return roster?roster.filter(token=>present.has(token)):[...present.keys()];
 }
 function start(activity='coop'){
  if(game?.phase==='playing'||!['coop','hay'].includes(activity))return false;
  const connected=available();
  if(connected.length<2)return false;
  roster??=connected.slice(0,2);
  game={id:id(),activity,phase:'playing',round:activity==='hay'?hayRelayStart():beginRoundup(createRoundup()),players:roster.map((token,i)=>({
   token,label:COLORS[i],p:roundBounds([ROUNDUP_SPAWN[0]+(i===0?-.65:.65),ROUNDUP_SPAWN[1]]),caught:0,x:0,y:0,until:0,seq:0
  }))};
  return true;
 }
 function reset(){game=null;}
 function releaseSeats(){if(game?.phase==='playing')return false;roster=null;return true;}
 function tally(){return game.activity==='hay'?(game.round.wagon-1)*BALES_PER_WAGON+game.round.loaded.length:game.round.caught;}
 function settle(){
  const r=game.round;
  const finished=game.activity==='hay'?r.done||r.elapsed>=SHARED_HAY_SECONDS:r.phase!=='playing';
  if(finished&&game.phase!=='finished'){
   game.phase='finished';
   results[game.activity]={id:game.id,activity:game.activity,total:tally(),players:game.players.map(({label,caught})=>({label,caught}))};
  }
 }
 function tick(dt){
  if(game?.phase!=='playing'||!Number.isFinite(dt)||dt<=0)return;
  const t=Math.min(.1,dt),time=now();
  if(game.activity==='hay'){hayRelayTick(game.round,t);settle();return;}
  for(const p of game.players)if(p.until>time)p.p=roundBounds([p.p[0]+p.x*t*SPEED,p.p[1]+p.y*t*SPEED]);
  const [a,b]=game.players;
  game.round=stepRoundup(game.round,t,[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2]);
  settle();
 }
 function input(token,data){
  const who=game?.players.findIndex(x=>x.token===token)??-1;
  if(who<0)return 'seat';
  const p=game.players[who];
  if(data.roundId!==game.id||game.phase!=='playing')return 'closed';
  if(!Number.isSafeInteger(data.seq)||data.seq<1||!Number.isFinite(data.x)||!Number.isFinite(data.y)||Math.abs(data.x)>1||Math.abs(data.y)>1||typeof data.catch!=='boolean')return 'invalid';
  if(data.seq<=p.seq)return 'ok';
  p.seq=data.seq;
  if(game.activity==='hay'){
   const r=game.round,owner=ownerFor(r);
   if(data.catch&&data.stage===r.phase&&(owner===-1||owner===who))hayRelayAction(r);
   settle();return 'ok';
  }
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
  const recaps={...results};
  if(!game)return {phase:'waiting',ready,results:recaps};
  const players=game.players.map((p,i)=>({id:i,label:p.label,p:[...p.p],caught:p.caught,online:present.has(p.token)}));
  const you=game.players.findIndex(p=>p.token===token), r=game.round;
  const base={id:game.id,activity:game.activity,phase:game.phase,ready,total:tally(),players,you,seq:you>=0?game.players[you].seq:0,results:recaps};
  if(game.activity==='hay'){
   const info=relayView(r);
   return {...base,remaining:Math.max(0,SHARED_HAY_SECONDS-r.elapsed),hay:{phase:r.phase,wagon:r.wagon,stacked:r.loaded.length,drops:r.drops,thrower:r.thrower-1,catcher:r.catcher-1,owner:ownerFor(r),action:info.action,canCatch:info.canCatch,flight:r.flight,note:r.note}};
  }
  return {...base,remaining:r.remaining,hens:r.hens.filter(h=>!h.caught).map(({id,x,y})=>({id,x,y}))};
 }
 return {touch,start,reset,releaseSeats,tick,input,view};
}
