import { RELEASE_GAMES, isDemoTicket, validateReleaseRoster } from './roster.mjs';

export const STATUS = Object.freeze({
  ready: 'Ready', active: 'In progress', staged: 'Needs integration', tested: 'Tested', blocked: 'Blocked'
});
const transitions = Object.freeze({
  [STATUS.ready]: [STATUS.active, STATUS.blocked],
  [STATUS.active]: [STATUS.staged, STATUS.blocked, STATUS.ready],
  [STATUS.staged]: [STATUS.tested, STATUS.active, STATUS.blocked],
  [STATUS.tested]: [STATUS.active, STATUS.blocked],
  [STATUS.blocked]: [STATUS.ready, STATUS.active]
});
const nonblank = value => typeof value === 'string' && value.trim() !== '';
const fullCommit = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

export function newDemoBoard() {
  return RELEASE_GAMES.map(game => ({ ...game, status: STATUS.ready, evidence: null, blocker: null }));
}

function assertEvidence(gameId, evidence) {
  if (!evidence || evidence.ticket !== gameId + '-QA.05' || !fullCommit(evidence.commit) ||
      !nonblank(evidence.command) || !nonblank(evidence.observed)) {
    throw new Error('Tested requires the game release evidence ticket, full commit, command and observed result');
  }
}

function assertBlocker(gameId, blocker) {
  if (!blocker || !nonblank(blocker.reason) || !isDemoTicket(blocker.dependencyId) ||
      blocker.dependencyId === gameId + '-QA.05') {
    throw new Error('Blocked requires a reason and a real prerequisite ticket ID');
  }
}

function validateBoard(board) {
  validateReleaseRoster(board);
  for (const row of board) {
    if (!Object.hasOwn(transitions, row.status)) throw new Error('Unknown development status: ' + row.status);
    if (row.status === STATUS.tested) assertEvidence(row.id, row.evidence);
    if (row.status === STATUS.blocked) assertBlocker(row.id, row.blocker);
  }
}

export function transitionGame(board, gameId, nextStatus, details = {}) {
  validateBoard(board);
  const current = board.find(row => row.id === gameId);
  if (!current) throw new Error('Unknown release game: ' + gameId);
  if (!transitions[current.status].includes(nextStatus)) {
    throw new Error('Invalid transition: ' + current.status + ' → ' + nextStatus);
  }
  const next = { ...current, status: nextStatus, evidence: null, blocker: null };
  if (nextStatus === STATUS.tested) {
    assertEvidence(gameId, details.evidence);
    next.evidence = { ...details.evidence };
  }
  if (nextStatus === STATUS.blocked) {
    assertBlocker(gameId, details.blocker);
    next.blocker = { ...details.blocker };
  }
  return board.map(row => row.id === gameId ? next : row);
}

export function blockedDependencies(board) {
  validateBoard(board);
  return board.filter(row => row.status === STATUS.blocked).map(row => ({
    gameId: row.id, dependencyId: row.blocker.dependencyId, reason: row.blocker.reason
  }));
}
