import {canOpenRanchBuilder} from '../ranch-mastery/mastery.mjs';
import {sample} from './model.mjs';

export const slalomSampleKey = profileId => 'hillbilly:official-slalom:v1:' + profileId;

// The official run's completion handler will supply this receipt (E07.01).
// Neither opening the workshop nor playing a custom course writes a receipt.
export function workshopAccess(mastery, storage) {
  const mastered = canOpenRanchBuilder(mastery);
  if (!mastered) return {mastered, sampleCompleted: false};
  const {profileId} = mastery.state;
  try {
    const receipt = JSON.parse(storage.getItem(slalomSampleKey(profileId)));
    const sampleCompleted = receipt?.version === 1 && receipt.profileId === profileId &&
      receipt.activity === 'slalom' && receipt.source === 'official' &&
      receipt.mode === 'solo' && receipt.status === 'completed' &&
      typeof receipt.roundId === 'string' && receipt.roundId.trim().length > 0 &&
      receipt.gatesPassed === sample.gates.length && receipt.finished === true;
    return {mastered, sampleCompleted};
  } catch {
    return {mastered, sampleCompleted: false};
  }
}
