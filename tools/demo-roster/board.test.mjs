import assert from 'node:assert/strict';
import test from 'node:test';
import { PILOT, RELEASE_GAMES, resolveReleaseGame, validateReleaseRoster } from './roster.mjs';
import { STATUS, blockedDependencies, newDemoBoard, transitionGame } from './board.mjs';

test('P02.02 — alternate names and punctuation resolve to a single required game', () => {
  for (const name of ['Rabbit Hunt', 'Carrot Heist', 'Rabbit Hunt / Carrot Heist']) {
    assert.equal(resolveReleaseGame(name), 'G03');
  }
  assert.equal(resolveReleaseGame("Fox'n da Hen House"), 'G01');
  assert.equal(resolveReleaseGame('shopping  cart slalom'), 'G29');
  assert.equal(resolveReleaseGame('Unknown'), null);
});

test('P02.03 — duplicates and extra rows cannot give the Hen Roundup pilot a release slot', () => {
  assert.equal(validateReleaseRoster(RELEASE_GAMES), true);
  assert.equal(PILOT.required, false);
  assert.equal(resolveReleaseGame(PILOT.title), null);
  assert.throws(() => validateReleaseRoster([...RELEASE_GAMES, PILOT]), /exactly 44/);
  assert.throws(() => validateReleaseRoster([...RELEASE_GAMES.slice(0, -1), RELEASE_GAMES[0]]), /duplicate/);
  const replacement = [{ ...RELEASE_GAMES[0], title: PILOT.title }, ...RELEASE_GAMES.slice(1)];
  assert.throws(() => validateReleaseRoster(replacement), /Unexpected title/);
});

test('P05.01 — Tested cannot be reached without recorded release evidence', () => {
  const board = newDemoBoard();
  assert.throws(() => transitionGame(board, 'G24', STATUS.tested), /Invalid transition/);
  const active = transitionGame(board, 'G24', STATUS.active);
  const staged = transitionGame(active, 'G24', STATUS.staged);
  assert.throws(() => transitionGame(staged, 'G24', STATUS.tested), /requires/);
  const evidence = { ticket: 'G24-QA.05', commit: 'a'.repeat(40), command: 'scenario check', observed: 'unloaded two' };
  assert.throws(() => transitionGame(staged, 'G24', STATUS.tested, { evidence: { ...evidence, ticket: 'G23-QA.05' } }), /requires/);
  const finished = transitionGame(staged, 'G24', STATUS.tested, { evidence });
  assert.deepEqual(finished.find(row => row.id === 'G24').evidence, evidence);
  assert.equal(staged.find(row => row.id === 'G24').status, STATUS.staged);
  assert.equal(transitionGame(finished, 'G24', STATUS.active).find(row => row.id === 'G24').evidence, null);
});

test('P05.02 — board always contains all 44 canonical rows', () => {
  const board = newDemoBoard();
  assert.deepEqual(board.map(row => row.id), Array.from({ length: 44 }, (_, i) => 'G' + String(i + 1).padStart(2, '0')));
  assert.equal(board.filter(row => row.status === STATUS.ready).length, 44);
  const changed = transitionGame(board, 'G44', STATUS.active);
  assert.deepEqual(changed.map(row => row.id), board.map(row => row.id));
  assert.throws(() => transitionGame(board.slice(1), 'G44', STATUS.active), /exactly 44/);
});

test('P05.03 — blocked rows expose the real specialized prerequisite and reason', () => {
  const board = newDemoBoard();
  const blocker = { dependencyId: 'G24-LINK.03', reason: 'Home receipt seam required' };
  assert.throws(() => transitionGame(board, 'G24', STATUS.blocked, { blocker: { ...blocker, dependencyId: 'G99-NOT.01' } }), /prerequisite/);
  const blocked = transitionGame(board, 'G24', STATUS.blocked, { blocker });
  assert.deepEqual(blockedDependencies(blocked), [{ gameId: 'G24', ...blocker }]);
  const cleared = transitionGame(blocked, 'G24', STATUS.ready);
  assert.deepEqual(blockedDependencies(cleared), []);
});
