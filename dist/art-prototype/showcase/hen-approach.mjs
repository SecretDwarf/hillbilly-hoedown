// Steering only. This helper cannot trigger a catch or write skill evidence.
export function henApproach(active,session,manualMove){
 if(!active||session.activity!=='coop'||session.round?.owner!=='human'||
    session.paused||Math.hypot(...manualMove)>.05)return {active:false,move:manualMove};
 const [x,y]=session.round.actor.position;
 let nearest=null,d=Infinity;
 for(const hen of session.round.hens){
  if(hen.caught)continue;
  const distance=Math.hypot(hen.x-x,hen.y-y);
  if(distance<d){nearest=hen;d=distance;}
 }
 if(!nearest)return {active:false,move:manualMove};
 return {active:true,move:d>.72?[(nearest.x-x)/d,(nearest.y-y)/d]:manualMove};
}
