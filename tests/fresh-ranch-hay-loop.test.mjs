import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {homeProgress,homeEggCount,pendingHomeSquares,hayHomeTrace} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

const origin=process.env.FRESH_RANCH_HAY_ORIGIN;
const progressKey='hillbilly:home-trip:v1';
const masteryKey='hillbilly:ranch-mastery:v1:home';

async function originalHenSave(){
  const path=new URL('../docs/first-demo-fresh-ranch-hen-pass.md',import.meta.url);
  const notes=await readFile(path,'utf8');
  const snapshot=notes.split('\n```json\n')[1].split('\n```')[0];
  const saved=JSON.parse(snapshot);
  saved.origins[0].origin=new URL(origin).origin;
  return saved;
}

test('persist both real claims and traces after extending the F06.01 Hen save through official Hay',{
  skip:origin?false:'Set FRESH_RANCH_HAY_ORIGIN to a local dist server for the Chromium run',
  timeout:180_000
},async t=>{
  const {chromium}=createRequire(import.meta.url)('playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const fixture=await originalHenSave();
  const page=await browser.newPage({viewport:{width:960,height:640},storageState:fixture});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const read=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
  const home=new URL('/art-prototype/homestead/',origin);
  await page.goto(home.href);
  await page.waitForSelector('#granny-hay-job[href]');
  const initial=await read();
  const hen=JSON.parse(initial[progressKey]),henProof=JSON.parse(initial[masteryKey]).proofs[0];
  assert.equal(hen.henRound,henProof.roundId);
  assert.equal(hen.henEggs,1);
  assert.equal(initial[OWNED_TILES_KEY],undefined);
  assert.match(await page.innerText('#home-progress'),/1 egg at the porch.*1 unclaimed square/);

  assert.equal(await page.getAttribute('#claim-west','data-column'),'-1');
  await page.click('#claim-west');
  assert.deepEqual(JSON.parse((await read())[OWNED_TILES_KEY]).claims,['west']);
  await page.click('#granny-hay-job');
  await page.waitForSelector('#start');
  const trip=new URL(page.url());
  assert.equal(trip.searchParams.get('trip'),'hay');
  assert.ok(trip.searchParams.get('departure'));
  assert.equal(await page.innerText('#ready-title'),'Buck the Hay');
  await page.click('#start');

  async function press(label){
    await page.waitForFunction(label=>{
      const a=document.querySelector('#action');
      return a && !a.disabled && a.textContent===label;
    },label);
    await page.keyboard.press('e');
  }
  async function stacked(n){
    await page.waitForFunction(n=>{
      const hud=document.querySelector('#round-hud');
      return hud?.textContent.includes(' · '+n+'/12 bales');
    },n);
  }
  for(let i=1;i<=6;i++){await press('Toss');await stacked(i);}
  await page.waitForFunction(() => document.querySelector('#round-hud')?.textContent.startsWith('Wagon 2/2'));
  for(let i=7;i<=12;i++){
    await press('Catch now');
    await press('Stack');
    if(i<12) await stacked(i);
  }
  await page.waitForSelector('#trip-return');
  assert.equal(await page.innerText('#tally'),'12 of 12 bales stacked');
  assert.match(await page.innerText('#trip-note'),/claim another neighboring square/i);
  const completed=JSON.parse((await read())[progressKey]);
  assert.equal(completed.henRound,hen.henRound);
  assert.ok(completed.hayRound && completed.hayRound!==hen.henRound);
  assert.equal(completed.hayBales,12);
  t.diagnostic('Official Hay round '+completed.hayRound+' stacked 12 of 12 bales.');

  await page.click('#trip-return');
  await page.waitForSelector('canvas[data-arrival="captured"]');
  assert.equal(new URL(page.url()).pathname,home.pathname);
  assert.match(await page.innerText('#home-progress'),/1 egg at the porch.*12 hay bales by the barn.*1 unclaimed square/);
  assert.equal(await page.getAttribute('#claim-east','data-column'),'1');
  await page.click('#claim-east');
  const after=await read();
  assert.deepEqual(JSON.parse(after[OWNED_TILES_KEY]).claims,['west','east']);
  const records=JSON.parse(after[masteryKey]).proofs;
  assert.equal(records.length,2);
  assert.deepEqual(records.find(p=>p.roundId===hen.henRound),henProof);
  const proof=records.find(p=>p.roundId===completed.hayRound);
  assert.equal(proof.source,'official');
  assert.equal(proof.mode,'solo');
  assert.equal(proof.accepted,true);
  assert.equal(proof.activity,'hay');
  assert.ok(proof.actions.some(a=>a.kind==='toss'&&a.actor==='human'&&a.success));
  assert.ok(proof.actions.some(a=>a.kind==='stack'&&a.actor==='human'&&a.success));

  await page.reload();
  await page.waitForSelector('#home-progress');
  const reload=await read();
  for(const key of [progressKey,masteryKey,OWNED_TILES_KEY])assert.equal(reload[key],after[key]);
  const state=homeProgress({getItem:key=>reload[key]??null,setItem:()=>assert.fail('Unexpected write')});
  assert.deepEqual(state.claims,['west','east']);
  assert.equal(homeEggCount(state),1);
  assert.equal(hayHomeTrace(state).visibleBales,12);
  assert.equal(pendingHomeSquares(state),0);
  assert.match(await page.innerText('#home-progress'),/3 land squares.*1 egg.*12 hay bales/);
  assert.deepEqual(errors,[]);
  t.diagnostic(await page.innerText('#home-progress'));
  if(process.env.FRESH_RANCH_HAY_OUTPUT) await page.context().storageState({path:process.env.FRESH_RANCH_HAY_OUTPUT});
});
