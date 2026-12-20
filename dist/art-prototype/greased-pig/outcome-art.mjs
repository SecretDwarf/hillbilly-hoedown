// A terminal animation never decides which outcome happened. The round
// supplies that outcome; this only chooses the pose and visible marker.
const art=Object.freeze({
  caught:Object.freeze({state:'caught',pose:'held',label:'Catch confirmed'}),
  missed:Object.freeze({state:'missed',pose:'loose',label:'No catch'})
});
export function greasedPigOutcomeArt(result){
  if(result?.status==='completed'&&result.reason==='catch-confirmed')return art.caught;
  if(result?.status==='timeout'&&result.reason==='time-limit')return art.missed;
  return null;
}
