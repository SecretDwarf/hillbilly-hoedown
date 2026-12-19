// Docking is a pilot state, not a proximity check or a delivery.
export function dockCue(previousPhase, phase){
 const docked=phase==='docked';
 return {
  text:docked?'Docked at the far bank. Unload into the basket to count the melons.':null,
  sound:docked&&previousPhase==='crossing'?'land':null
 };
}
