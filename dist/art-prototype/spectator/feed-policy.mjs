// Art preview's public-feed allowlist. Never pass private game state to this module.
// This is not the live party authority or a replacement for its scoreboard or ballot.
export const PHASE_VIEWS=Object.freeze({
 vote:Object.freeze(['goose']),
 playing:Object.freeze(['goose']),
 break:Object.freeze(['board','goose','reel']),
 finale:Object.freeze(['trophy','board','reel']),
});
const LABELS=Object.freeze({
 vote:'PRIVATE BALLOT',playing:'ROUND IN PROGRESS',break:'ROUND BREAK',finale:'FINALE',
});
const VIEWS=Object.freeze({
 goose:'Goose Cam',board:'Scoreboard',reel:'Highlights',trophy:'Supper Bell',
});
export function safePhase(phase){return Object.hasOwn(PHASE_VIEWS,phase)?phase:'vote';}
export function publicFeed(phase,requested){
 phase=safePhase(phase);
 const allowed=PHASE_VIEWS[phase];
 const view=allowed.includes(requested)?requested:allowed[0];
 const subtitle={
  goose:phase==='vote'?'Out in the yard while players vote.':phase==='playing'?'A quiet moment on the farm.':'A peek at the farm between rounds.',
  board:'Completed rounds only.',
  reel:'Completed-round title card. No live footage.',
  trophy:'Granny’s supper bell.',
 }[view];
 const privatePhase=phase==='vote'||phase==='playing';
 return Object.freeze({phase,view,label:LABELS[phase],title:VIEWS[view],subtitle,privatePhase,allowed});
}
