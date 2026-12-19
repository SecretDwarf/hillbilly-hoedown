import { readFileSync } from 'node:fs';

const canonicalPath = new URL('../../docs/hillbilly-hoedown-full-demo-one-pass.txt', import.meta.url);
const canonicalSource = readFileSync(canonicalPath, 'utf8');
const gameHeadings = /^G(\d{2}) (.+)$/gm;

export const PILOT = Object.freeze({ id: 'hen-roundup', title: 'Hen Roundup', required: false });

const textKey = text => text.normalize('NFKC').replace(/[’‘]/g, "'").toLowerCase().trim().replace(/\s+/g, ' ');

// Alternate titles come from the canonical dual-title entry, not extra roster rows.
const alternateTitles = Object.freeze({ G03: Object.freeze(['Rabbit Hunt', 'Carrot Heist']) });
export const RELEASE_GAMES = Object.freeze([...canonicalSource.matchAll(gameHeadings)].map(([, number, title]) =>
  Object.freeze({ id: 'G' + number, title, aliases: alternateTitles['G' + number] ?? Object.freeze([]) })));

export function validateReleaseRoster(roster) {
  if (!Array.isArray(roster) || roster.length !== 44) throw new Error('Release roster must contain exactly 44 games');
  const seen = new Set();
  const titleOwners = new Map();
  for (const row of roster) {
    const official = RELEASE_GAMES.find(game => game.id === row?.id);
    if (!official || seen.has(official.id)) throw new Error('Unknown or duplicate release game ID: ' + row?.id);
    if (official.title !== row.title || !Array.isArray(row.aliases) ||
        JSON.stringify(row.aliases) !== JSON.stringify(official.aliases)) {
      throw new Error('Unexpected title or aliases for ' + row.id);
    }
    seen.add(row.id);
    for (const title of [row.title, ...row.aliases]) {
      const key = textKey(title);
      if (key === textKey(PILOT.title) || titleOwners.has(key)) {
        throw new Error('Duplicate release title or pilot: ' + title);
      }
      titleOwners.set(key, row.id);
    }
  }
  return true;
}

validateReleaseRoster(RELEASE_GAMES);

const releaseTitles = new Map(RELEASE_GAMES.flatMap(game => [
  [textKey(game.id), game.id], ...[game.title, ...game.aliases].map(title => [textKey(title), game.id])
]));
export const resolveReleaseGame = title => typeof title === 'string' ? releaseTitles.get(textKey(title)) ?? null : null;

const ticketIds = new Set([...canonicalSource.matchAll(/^\[ \] (\S+) \| /gm)].map(([, id]) => id));
export const isDemoTicket = value => typeof value === 'string' && ticketIds.has(value);
