import {BALES_PER_WAGON,WAGONS_PER_RELAY,hayRelayStart,hayRelayAction,hayRelayTick} from './hay-relay.js';

export const HAY_TURN_SECONDS=45;
const fullLoad=BALES_PER_WAGON*WAGONS_PER_RELAY;
export function startHayMatch(teams=['red','blue']){
 if(!Array.isArray(teams)||teams.length!==2||teams.some(t=>typeof t!=='string'||!t)||teams[0]===teams[1])throw new TypeError('Choose two distinct teams');
 return {teams:[...teams],phase:'ready',relay:null,turns:[],result:null};
}
export function beginHayTurn(match){
 if(match.phase!=='ready'&&match.phase!=='break')return;
 match.relay=hayRelayStart();
 match.phase='running';
}
function finishTurn(match){
 const relay=match.relay;
 const stacked=(relay.wagon-1)*BALES_PER_WAGON+relay.loaded.length;
 match.turns.push({team:match.teams[match.turns.length],stacked,full:stacked===fullLoad,elapsedMs:Math.round(relay.elapsed*1000)});
 if(match.turns.length===1){match.phase='break';return;}
 const [a,b]=match.turns;
 // Loaded bales rank first. Only two full loads use time as a tiebreaker.
 const order=a.stacked-b.stacked||(a.full&&b.full?b.elapsedMs-a.elapsedMs:0);
 match.result={scores:{[a.team]:a.stacked,[b.team]:b.stacked},winnerIds:order>0?[a.team]:order<0?[b.team]:[a.team,b.team],tie:order===0};
 match.phase='finished';
}
export function tickHayMatch(match,dt){
 if(match.phase!=='running'||!Number.isFinite(dt)||dt<=0)return;
 const relay=match.relay,remaining=HAY_TURN_SECONDS-relay.elapsed;
 hayRelayTick(relay,Math.min(dt,remaining));
 if(dt>=remaining){relay.elapsed=HAY_TURN_SECONDS;finishTurn(match);}
}
export function actHayMatch(match){
 if(match.phase!=='running')return;
 hayRelayAction(match.relay);
 if(match.relay.done)finishTurn(match);
}
export function cancelHayMatch(match){
 if(match.phase==='finished'||match.phase==='cancelled')return;
 match.phase='cancelled';
 match.relay=null;
 match.turns=[];
}