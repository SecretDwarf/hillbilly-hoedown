import {ownerOf,tryCarry,tryTransfer} from './carry.js';
import {actionPrompt,hayActionId} from '../action-labels.js';

export const BALES_PER_WAGON=6;
export const WAGONS_PER_RELAY=2;
export const CATCH_OPEN=.72,CATCH_CLOSE=2.55;
const currentBale=s=>'hay:'+s.wagon+':'+s.loaded.length;
export function hayRelayStart(){
 return {game:'hay',variant:'relay',phase:'ready',elapsed:0,flight:0,wagon:1,thrower:1,catcher:2,held:[],loaded:[],stackSides:[],drops:0,done:false,note:'Player 1: Toss a bale. Player 2: watch for the catch cue.'};
}
export function relayView(s){
 const index=s.loaded.length;
 const side=(index+Math.floor(index/2))%2===0?-1:1;
 return {action:actionPrompt(hayActionId(s.phase))?.label,side,row:Math.floor(index/2),canCatch:s.phase==='flight'&&s.flight>=CATCH_OPEN&&s.flight<=CATCH_CLOSE};
}
export function hayRelayTick(s,dt){
 if(s.done)return;
 s.elapsed+=dt;
 if(s.phase!=='flight')return;
 const open=s.flight>=CATCH_OPEN;
 s.flight+=dt;
 if(s.flight>CATCH_CLOSE){
  const bale=currentBale(s);
  s.held=Object.freeze(s.held.filter(entry=>entry.objectId!==bale));
  s.phase='dropped';s.drops++;s.note='Bale dropped. Recover it and try the toss again.';
 }
 else if(!open&&s.flight>=CATCH_OPEN)s.note='CATCH NOW! Player '+s.catcher+', press Catch.';
}
export function hayRelayAction(s){
 if(s.done)return;
 switch(s.phase){
  case 'ready': {
   const pickup=tryCarry(s.held,s.thrower,currentBale(s));
   if(pickup.status!=='picked-up')break;
   s.held=pickup.held;
   s.flight=0;s.phase='flight';s.note='Bale incoming. Wait for CATCH NOW.';break;
  }
  case 'flight': {
   const transfer=tryTransfer(s.held,s.thrower,s.catcher,currentBale(s),relayView(s).canCatch);
   if(transfer.status==='not-accepted'){s.note='Not yet. Watch the catch marker.';break;}
   if(transfer.status!=='transferred')break;
   s.held=transfer.held;
   s.phase='carrying';s.note='Caught! Stack in the highlighted '+(relayView(s).side<0?'left':'right')+' slot.';break;
  }
  case 'carrying':
   if(ownerOf(s.held,currentBale(s))!==s.catcher)break;
   s.stackSides.push(relayView(s).side);s.loaded.push(s.loaded.length);s.held=[];
   if(s.loaded.length===BALES_PER_WAGON){
    if(s.wagon===WAGONS_PER_RELAY){s.phase='done';s.done=true;s.note='Both wagons loaded! '+s.drops+' dropped bale'+(s.drops===1?'':'s')+' recovered.';}
    else{s.phase='swap';s.note='First wagon loaded. Swap thrower and catcher for wagon 2.';}
   }else{s.phase='ready';s.note='Bale stacked. Player '+s.thrower+': toss the next bale.';}
   break;
  case 'dropped':
   s.phase='ready';s.note='Bale recovered. Player '+s.thrower+': toss it again.';break;
  case 'swap':
   [s.thrower,s.catcher]=[s.catcher,s.thrower];s.wagon++;s.loaded=[];s.stackSides=[];s.phase='ready';
   s.note='Wagon 2. Player '+s.thrower+' tosses; player '+s.catcher+' catches.';break;
 }
}
