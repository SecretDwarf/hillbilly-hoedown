import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {homeProgress, pendingHomeSquares, homeClaimChoices} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const origin = process.env.FRESH_RANCH_ORIGIN;
const key = 'hillbilly:home-trip:v1';

test('fresh My Ranch → official Solo Hen → porch egg and pending square', {
  skip: origin ? false : 'Set FRESH_RANCH_ORIGIN to a local dist server for the Chromium run',
  timeout: 240_000,
}, async t => {
  const {chromium} = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
  t.after(() => browser.close());
  const context = await browser.newContext({viewport:{width:960,height:640}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const read = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  const home = new URL('/art-prototype/homestead/',origin);
  await page.goto(home.href);
  await page.waitForSelector('#granny-job[href]');
  const fresh = await read();
  assert.equal(fresh[key],undefined);
  assert.equal(fresh[OWNED_TILES_KEY],undefined);
  assert.equal(await page.innerText('#home-progress'),'1 starter square');

  await page.click('#granny-job');
  await page.waitForSelector('#start');
  const trip = new URL(page.url());
  assert.equal(trip.searchParams.get('trip'),'hen');
  assert.ok(trip.searchParams.get('departure'));
  assert.equal(await page.innerText('#ready-title'),'Hen Roundup');
  await page.click('#start');
  await page.click('#approach-hen');
  await page.waitForSelector('#catch-window');
  await page.keyboard.press('e');
  await page.waitForFunction(() => /Red.*1\/6 hens/.test(document.querySelector('#round-hud').textContent));
  await page.waitForSelector('#trip-return',{timeout:160_000});
  const tally = await page.innerText('#tally');
  t.diagnostic(tally);
  assert.match(tally,/^Red: 1 · Blue: \d+$/);
  assert.match(await page.innerText('#trip-note'),/One egg is waiting at home/);
  const terminal = JSON.parse((await read())[key]);
  assert.ok(terminal.henRound);
  assert.equal(terminal.henEggs,1);

  await page.click('#trip-return');
  await page.waitForSelector('canvas[data-arrival="captured"]');
  assert.equal(new URL(page.url()).pathname,home.pathname);
  for (const stage of ['return','reload']) {
    if (stage==='reload') await page.reload();
    await page.waitForSelector('#land-claims');
    const ledger = await page.innerText('#home-progress');
    assert.match(ledger,/1 starter square · 1 egg at the porch · 1 unclaimed square/);
    const saved = await read();
    assert.deepEqual(JSON.parse(saved[key]),terminal);
    const mastery = JSON.parse(saved['hillbilly:ranch-mastery:v1:home']);
    assert.equal(mastery.proofs.length,1);
    const [proof] = mastery.proofs;
    assert.equal(proof.roundId,terminal.henRound);
    assert.equal(proof.accepted,true);
    assert.equal(proof.status,'completed');
    assert.equal(proof.mode,'solo');
    assert.equal(proof.source,'official');
    assert.equal(proof.activity,'coop');
    assert.equal(proof.rules,'standard');
    assert.equal(proof.actions.filter(a => a.kind==='hen-catch' && a.success===true &&
      a.actor==='human' && a.profileId==='home').length,1);
    const state = homeProgress({getItem: name => saved[name] ?? null});
    assert.equal(state.henRound,terminal.henRound);
    assert.deepEqual(state.claims,[]);
    assert.equal(pendingHomeSquares(state),1);
    assert.deepEqual(homeClaimChoices(state).map(c=>c.side),['west','east']);
    t.diagnostic(stage+' '+ledger);
  }
  assert.deepEqual(errors,[]);
  t.diagnostic('Accepted official Solo Hen round '+terminal.henRound);
  if (process.env.FRESH_RANCH_OUTPUT) await context.storageState({path:process.env.FRESH_RANCH_OUTPUT});
});
