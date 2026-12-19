// Prototype only. The caller must construct proofs at the accepted-round boundary.
// Never pass imported data, raw score receipts or editor results through this adapter.
const validId = id => typeof id === 'string' && id.length > 0 && id.trim() === id;
const key = id => 'hillbilly:ranch-mastery:v1:' + id;

export function newMastery(profileId) {
  if (!validId(profileId)) throw new TypeError('Expected a stable profile ID');
  return {version: 1, profileId, proofs: []};
}

// A proof contains only the qualifying action(s), in wagon order for Hay.
// turn identifies one team's relay, not the two different teams in a match.
function qualifies(p, profileId) {
  if (p?.version !== 1 || !validId(p.roundId) || p.accepted !== true ||
      p.status !== 'completed' || p.mode !== 'solo' || p.source !== 'official' ||
      p.rules !== 'standard' || p.imported !== false || p.custom !== false ||
      !Array.isArray(p.actions)) return false;

  const human = a => a?.actor === 'human' && a.profileId === profileId && a.success === true;
  const [first, second] = p.actions;
  if (!human(first)) return false;
  if (p.activity === 'coop') return p.actions.length === 1 && first.kind === 'hen-catch';
  if (p.activity !== 'hay' || p.actions.length !== 2 || !human(second) ||
      p.roleSwapped !== true || first.wagon !== 1 || second.wagon !== 2 ||
      ![1, 2].includes(first.turn) || first.turn !== second.turn) return false;

  const receive = a => a.kind === 'catch' || a.kind === 'stack';
  return (first.kind === 'toss' && receive(second)) ||
         (receive(first) && second.kind === 'toss');
}

export function reduceMastery(state, proof) {
  if (!qualifies(proof, state.profileId) ||
      state.proofs.some(p => p.roundId === proof.roundId || p.activity === proof.activity)) return state;
  return {...state, proofs: [...state.proofs, structuredClone(proof)]};
}

export function masteryProgress(state) {
  const hen = state.proofs.some(p => p.activity === 'coop');
  const hay = state.proofs.some(p => p.activity === 'hay');
  const next = [];
  if (!hen) next.push('In Solo, catch a hen yourself and finish the official Hen Roundup.');
  if (!hay) next.push('In Solo Buck the Hay, toss a bale, then catch and stack a bale after swapping roles. Finish the official relay.');
  return {hen, hay, next, ranchBuilder: hen && hay, courseWorkshop: hen && hay};
}

export function canOpenRanchBuilder({state, status}) {
  return status === 'loaded' && masteryProgress(state).ranchBuilder;
}

export function nextMasteryGoal({state, status}) {
  if (status === 'unavailable' || status === 'invalid') {
    return {activity: null, text: 'This browser could not read your saved mastery progress.'};
  }
  const {hen, hay, next} = masteryProgress(state);
  return {activity: !hen ? 'coop' : !hay ? 'hay' : null,
    text: next[0] ?? 'Both ranch mastery goals are complete.'};
}

// Persist evidence only. Recheck it on reload, ignoring any stored unlock flags.
function restore(data, profileId) {
  if (data?.version !== 1 || data.profileId !== profileId ||
      !Array.isArray(data.proofs) || data.proofs.length > 2) return null;
  const state = data.proofs.reduce(reduceMastery, newMastery(profileId));
  return state.proofs.length === data.proofs.length ? state : null;
}

export function loadMastery(storage, profileId) {
  const empty = newMastery(profileId);
  try {
    const raw = storage.getItem(key(profileId));
    if (raw === null) return {state: empty, status: 'new'};
    const state = restore(JSON.parse(raw), profileId);
    if (state) return {state, status: 'loaded'};
  } catch (error) {
    if (!(error instanceof SyntaxError)) return {state: empty, status: 'unavailable'};
  }
  return {state: empty, status: 'invalid'};
}

export function saveMastery(storage, state) {
  try {
    const data = restore(state, state.profileId);
    if (!data) return false;
    const raw = JSON.stringify(data);
    storage.setItem(key(data.profileId), raw);
    return storage.getItem(key(data.profileId)) === raw;
  } catch {
    return false;
  }
}
