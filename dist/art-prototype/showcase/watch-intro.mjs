// The flyover and Skip converge on the normal seeded Watch entry. No camera
// operation owns a spawn, sends an input, advances the round, or writes results.
export function beginWatchRound(session,activity,elapsed){
 const {mode,phase}=session.view();
 if(mode!=='watch'||phase!=='flyover'||!Number.isFinite(elapsed)||elapsed<0)return false;
 return session.ready(activity)&&session.start();
}
