import {clearedSlalom} from '../../slalom.js';
import {canOpenRanchBuilder} from '../ranch-mastery/mastery.mjs';
import {sample} from './model.mjs';

export const slalomSampleKey = profileId => 'hillbilly:official-slalom:v1:' + profileId;

function hasSample(storage, profileId) {
  try {
    const receipt = JSON.parse(storage.getItem(slalomSampleKey(profileId)));
    return receipt?.version === 1 && receipt.profileId === profileId &&
      receipt.activity === 'slalom' && receipt.source === 'official' &&
      receipt.mode === 'solo' && receipt.status === 'completed' &&
      typeof receipt.roundId === 'string' && receipt.roundId.trim().length > 0 &&
      receipt.gatesPassed === sample.gates.length && receipt.finished === true;
  } catch {
    return false;
  }
}

// Called only by the single-use Home trial after an active cart finish.
export function recordSlalomSample(storage, profileId, roundId, race) {
  if (!clearedSlalom(race) || race.finished !== true || race.y !== sample.finish.y || race.next !== sample.gates.length ||
      race.misses !== 0 || !roundId.trim()) return 'ineligible';
  if (hasSample(storage, profileId)) return 'already-recorded';
  const key = slalomSampleKey(profileId);
  const raw = JSON.stringify({version:1, profileId, activity:'slalom', roundId,
    source:'official', mode:'solo', status:'completed', gatesPassed:race.next, finished:true});
  try {
    storage.setItem(key, raw);
    return storage.getItem(key) === raw ? 'recorded' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export function workshopAccess(mastery, storage) {
  const mastered = canOpenRanchBuilder(mastery);
  return {mastered, sampleCompleted: mastered && hasSample(storage, mastery.state.profileId)};
}
