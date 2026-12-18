// Presentation only. Call with an authoritative phase/remaining time/result.
// No running clock, score calculation, phase transition, or gameplay control.
import {teamIdentity} from '../scoreboard/scoreboard.js';

const cue=(kind,title,detail='',extra={})=>({kind,title,detail,...extra});
function publicWinners(result){
 if(result?.complete!==true||!Array.isArray(result.winners)||result.winners.length<1||result.winners.length>4)return null;
 try{
  const winners=result.winners.map(w=>{
   if(!w||typeof w.label!=='string'||typeof w.brand!=='string')throw Error('Missing public identity');
   return teamIdentity(w.id,{label:w.label,brand:w.brand});
  });
  if(new Set(winners.map(w=>w.id)).size!==winners.length||new Set(winners.map(w=>w.brand)).size!==winners.length)return null;
  return winners;
 }catch{return null;}
}
export function roundPresentation(snapshot={}){
 if(!snapshot||snapshot.paused)return null; // existing pause overlay owns this state
 switch(snapshot.phase){
  case 'ready':return cue('ready','Ready?','Get set');
  case 'countdown':
   return Number.isInteger(snapshot.countdown)&&snapshot.countdown>=1&&snapshot.countdown<=3?
    cue('countdown',String(snapshot.countdown),snapshot.countdown===1?'Set':'Get ready'):null;
  case 'go':return cue('go','Go!');
  case 'playing':return Number.isFinite(snapshot.remaining)&&snapshot.remaining>0&&snapshot.remaining<=10?
    cue('warning','Final seconds','Finish strong'):null;
  case 'ended':return snapshot.endReason==='time'?cue('time-up','Time’s up!'):cue('complete','Round complete');
  case 'results':{
   const winners=publicWinners(snapshot.publicResult);
   if(!winners)return cue('complete','Round complete');
   if(winners.length>1)return cue('tie','It’s a tie!','Great work, teams.');
   return cue('winner',winners[0].label+' wins!','Well played.',{winner:winners[0]});
  }
  default:return null;
 }
}
// Deliberately selected fixtures for the art review only; no score simulation.
export const ROUND_ART_STATES=Object.freeze(['ready','3','2','1','go','playing','warning','time-up','complete','winner','tie']);
export function roundArtSnapshot(key,team='red'){
 if(!ROUND_ART_STATES.includes(key))throw new RangeError('Unknown round art state');
 if(['3','2','1'].includes(key))return {phase:'countdown',countdown:Number(key)};
 if(key==='ready'||key==='go')return {phase:key};
 if(key==='playing')return {phase:'playing',remaining:24};
 if(key==='warning')return {phase:'playing',remaining:8};
 if(key==='time-up'||key==='complete')return {phase:'ended',endReason:key==='time-up'?'time':'objective'};
 if(key==='winner')return {phase:'results',publicResult:{complete:true,winners:[teamIdentity(team)]}};
 return {phase:'results',publicResult:{complete:true,winners:[teamIdentity(team),teamIdentity(team==='red'?'blue':'red')]}};
}
