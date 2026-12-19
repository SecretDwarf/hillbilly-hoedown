import {applyFoxInput, createFoxInputState, FOX_HEN_IDS} from './round-input.mjs';
import {foxScore} from './score.mjs';

// The host supplies elapsed active simulation time (not a render timestamp).
// Controllers provide ordinary inputs; neither a controller nor a camera
// can supply a final score or explicitly declare the round complete.
export function createFoxRound({durationMs} = {}) {
  if (!Number.isFinite(durationMs) || durationMs <= 0)
    throw new RangeError('Fox round needs a positive duration');

  let state = createFoxInputState();
  let elapsedMs = 0;
  let result = null;

  function settle(status, confirmed = foxScore(state)) {
    result ??= Object.freeze({status, scores: Object.freeze(confirmed)});
    return result;
  }

  function advance(activeMs) {
    if (result || !Number.isFinite(activeMs) || activeMs < elapsedMs)
      return result;
    elapsedMs = Math.min(activeMs, durationMs);
    return elapsedMs === durationMs ? settle('timeout') : null;
  }

  function input(actor, action, activeMs, context) {
    if (result || !Number.isFinite(activeMs) || activeMs < elapsedMs)
      return result;
    // Time runs first: inputs at or after the deadline never add credit.
    if (advance(activeMs)) return result;
    const next = applyFoxInput(state, actor, action, context);
    if (next === state) return null;
    state = next;
    const confirmed = foxScore(state);
    if (confirmed.saved + confirmed.stolen === FOX_HEN_IDS.length)
      return settle('completed', confirmed);
    return null;
  }

  return Object.freeze({
    advance,
    input,
    snapshot: () => Object.freeze({
      state, remainingMs: durationMs - elapsedMs, result
    }),
  });
}
