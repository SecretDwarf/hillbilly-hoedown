export const ACTION_KEY='E';
export const ACTION_LABELS=Object.freeze({
 talk:'Talk',barn:'Open barn',enter:'Enter station',catch:'Catch',catchNow:'Catch now',
 toss:'Toss',stack:'Stack',recover:'Recover bale',swap:'Swap roles & start next wagon',relayComplete:'Relay complete'
});
const hayPhases=Object.freeze({ready:'toss',flight:'catch',carrying:'stack',dropped:'recover',swap:'swap',done:'relayComplete'});

export function hayActionId(phase,canCatch=false){
 return phase==='flight'&&canCatch===true?'catchNow':Object.hasOwn(hayPhases,phase)?hayPhases[phase]:null;
}

export function actionPrompt(id){
 if(!Object.hasOwn(ACTION_LABELS,id))return null;
 const label=ACTION_LABELS[id];
 return {id,label,key:ACTION_KEY,keyboard:ACTION_KEY+': '+label};
}
