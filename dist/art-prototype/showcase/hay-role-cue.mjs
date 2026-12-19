// A loaded first wagon is only a handoff prompt. The role changes once the
// engine has accepted the swap and assigned the second wagon's seats.
export function createHayRoleCue(onSwap){
 let wagon=null;
 return ({phase,mode,activity,round,paused,humanSeat},{sound=true}={})=>{
  if(phase!=='playing'||mode!=='solo'||activity!=='hay'||![1,2].includes(humanSeat)){
   wagon=null;
   return '';
  }
  if(paused)return '';
  const text=round.wagon!==2?'':round.catcher===humanSeat?'Now catching':round.thrower===humanSeat?'Now tossing':'';
  if(text&&wagon===1&&sound)onSwap();
  wagon=round.wagon;
  return text;
 };
}
