// A simulator-confirmed full cue is the only transition that can record
// a catch. A grab, partial answer or repeat cue during one hold is not one.
export function confirmsGreasedPigCatch({gripResult,alreadyConfirmed}){
  return gripResult==='saved'&&alreadyConfirmed===false;
}
