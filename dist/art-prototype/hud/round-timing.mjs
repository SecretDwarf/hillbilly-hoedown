const phases = new Map([
  ['ready', 'Ready'], ['playing', 'Active'], ['running', 'Active'],
  ['active', 'Active'], ['paused', 'Paused'], ['handoff', 'Handoff'],
  ['break', 'Handoff'], ['finished', 'Result'], ['result', 'Result']
]);

// Only the caller can supply a visible preparation step. Zero never starts play.
export function stepReady(ms, delta, { running, hidden, paused } = {}) {
  if (!Number.isFinite(ms)) return null;
  const left = Math.max(0, Math.min(3000, ms));
  if (running !== true || hidden !== false || paused || !Number.isFinite(delta) || delta <= 0)
    return left;
  return Math.max(0, left - delta);
}

function clock(value) {
  if (!Number.isFinite(value)) return '--:--';
  const seconds = Math.max(0, Math.ceil(value));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function hayRoles(relay, humanSeat, swap) {
  const { thrower, catcher } = relay ?? {};
  if (![1, 2].includes(thrower) || catcher !== 3 - thrower ||
      ![0, 1, null].includes(humanSeat)) return 'Roles unavailable';
  const who = n => humanSeat === n - 1 ? 'You' : 'Farmhand ' + n;
  const [a, b] = swap ? [catcher, thrower] : [thrower, catcher];
  return (swap ? 'Next wagon · ' : '') + who(a) + ' toss · ' + who(b) + ' catch and stack';
}

export function roundHud(snapshot, { paused = false, readyMs, humanSeat, showHandoffClock = false } = {}) {
  const s = snapshot ?? {};
  const base = phases.get(s.phase);
  if (!base) return null;
  const hay = s.activity === 'hay';
  const swap = hay && base === 'Active' && s.relay?.phase === 'swap';
  const phase = base === 'Result' ? base : paused ? 'Paused' : swap ? 'Handoff' : base;
  const scores = base === 'Result' ? s.result?.scores ?? s.scores : s.scores;
  const owner = s.owner === 'human' ? 'You' : s.owner === 'bot' ? 'Farmhand' : 'Unassigned';
  const prep = phase === 'Ready' && Number.isFinite(readyMs)
    ? Math.ceil(stepReady(readyMs) / 1000) : null;
  const count = hay ? s.stacked : s.caught;
  return {
    phase,
    heading: prep > 0 ? 'Ready · ' + prep : swap && phase === 'Handoff' ? 'Swap roles' : phase,
    // The HUD never advances time; even during a handoff it only formats the engine snapshot.
    clock: (base === 'Active' && !swap) || base === 'Paused' ||
      (showHandoffClock && (swap || base === 'Handoff')) ? clock(s.remaining) : null,
    roles: base === 'Result' ? null : hay ? hayRoles(s.relay, humanSeat, swap)
      : owner + ' · ' + (s.team ?? '—') + ' · Move close and catch hens',
    progress: ['Active', 'Paused'].includes(base) && Number.isInteger(count) && count >= 0
      ? count + (hay ? ' bales stacked' : ' hens caught') : null,
    scores: Object.fromEntries(Object.entries(scores ?? {}).filter(([, n]) => Number.isFinite(n))),
    result: base === 'Result' && s.result ? structuredClone(s.result) : null
  };
}
