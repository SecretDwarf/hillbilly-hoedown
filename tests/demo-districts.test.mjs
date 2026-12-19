import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const localBook = new URL('../Hillbilly-Hoedown-Full-Demo-One-Pass-Tickets.txt', import.meta.url);
const repoBook = new URL('../docs/hillbilly-hoedown-full-demo-one-pass.txt', import.meta.url);
const book = readFileSync(existsSync(repoBook) ? repoBook : localBook, 'utf8');
const districtPlan = readFileSync(new URL('../docs/first-demo-ranch-districts.md', import.meta.url), 'utf8');

test('reusable districts retain one existing route ID per required game', () => {
  const canonical = [...book.matchAll(/^(G\d{2}) [^\r\n]+$/gm)].map(m=>[m[1], m[0].slice(4).trim()]);
  const rows = [...districtPlan.matchAll(/^\| ([^|]+) \| ([^|]+) \| ([^|]+) \| `(G\d{2})` \|\r?$/gm)];
  assert.equal(canonical.length, 44);
  assert.equal(rows.length, 44);
  assert.equal(new Set(rows.map(row=>row[4])).size, 44);
  assert.ok(new Set(rows.map(row=>row[1].trim())).size < rows.length);
  assert.deepEqual(rows.map(row=>row[4]).sort(), canonical.map(row=>row[0]).sort());
  const names = new Map(canonical);
  for (const row of rows) assert.equal(row[3].trim().toUpperCase(), names.get(row[4]).toUpperCase());
});
