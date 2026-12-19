import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';
import {rewardProps} from '../dist/art-prototype/homestead-effects/reward-props.mjs';

const origin=process.env.FRESH_RANCH_CREEK_ORIGIN;
const progressKey='hillbilly:home-trip:v1';
const masteryKey='hillbilly:ranch-mastery:v1:home';

test('the same Hen and Hay save gains a far-bank melon display only after unloading',{
  skip:origin?false:'Set FRESH_RANCH_CREEK_ORIGIN to a local dist server for the Chromium run',
  timeout:120_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:960,height:640});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const head=await readFile(new URL('../docs/first-demo-fresh-ranch-hay-pass.md',import.meta.url),'utf8');
  const fixture=JSON.parse(head.split('\n```json\n')[1].split('\n```')[0]);
  const records=fixture.origins[0].localStorage;
  const home=new URL('/art-prototype/homestead/',origin);
  // Restore the previous real save once, before the home app boots.
  const restore=await page.evaluateOnNewDocument((origin,records)=>{
    if(location.origin===origin)for(const {name,value} of records)localStorage.setItem(name,value);
  },home.origin,records);
  await page.goto(home.href);
  await page.removeScriptToEvaluateOnNewDocument(restore.identifier);
  const read=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
  const txt=id=>page.$eval(id,node=>node.textContent);
  await page.waitForFunction(()=>document.querySelector('#home-progress')?.textContent.includes('12 hay bales'));
  const before=await read();
  for(const {name,value} of records)assert.equal(before[name],value);
  assert.match(await txt('#home-progress'),/3 land squares.*1 egg.*12 hay bales/);
  assert.equal(JSON.parse(before[progressKey]).creekMelons,0);

  await page.click('#travel-creek');
  await page.waitForSelector('#bank-pass');
  assert.equal(new URL(page.url()).searchParams.get('trip'),'home');
  for(let i=1;i<=2;i++){
    await page.click('#bank-pass');
    await page.waitForFunction(()=>document.querySelector('#cue')?.textContent.startsWith('Melon at the raft'));
    await page.click('#load');
    await page.waitForFunction(i=>document.querySelector('#tally')?.textContent.startsWith('On raft '+i+' / 2'),{},i);
  }
  await page.click('#launch');
  await page.waitForSelector('#assist',{visible:true});
  await page.click('#assist');
  await page.waitForSelector('#unload',{visible:true,timeout:60_000});
  assert.match(await txt('#cue'),/Docked at the far bank/);
  assert.equal(await txt('#tally'),'On raft 2 / 2 · Delivered 0 / 2');
  assert.equal((await read())[progressKey],before[progressKey]);
  await page.click('#unload');
  await page.waitForFunction(()=>document.querySelector('#cue')?.textContent==='Delivery complete. Saved to My Ranch.');
  assert.equal(await txt('#tally'),'On raft 0 / 2 · Delivered 2 / 2');

  await page.click('a[href="../homestead/"]');
  const checkRanch=()=>page.waitForFunction(()=>{
    const summary=document.querySelector('#home-progress')?.textContent??'';
    return /3 land squares.*1 egg.*12 hay bales.*2 melons delivered at Creek Dock/.test(summary);
  });
  await checkRanch();
  assert.equal(new URL(page.url()).pathname,home.pathname);
  const after=await read();
  for(const key of [masteryKey,OWNED_TILES_KEY])assert.equal(after[key],before[key]);
  const state=homeProgress({getItem:key=>after[key]??null,setItem:()=>assert.fail('Unexpected write')});
  const initial=JSON.parse(before[progressKey]);
  assert.equal(state.henRound,initial.henRound);
  assert.equal(state.hayRound,initial.hayRound);
  assert.ok(state.creekRound && ![state.henRound,state.hayRound].includes(state.creekRound));
  assert.equal(state.creekMelons,2);
  assert.equal(rewardProps('melon',state.creekMelons).length,2);
  assert.equal(pendingHomeSquares(state),0);
  await page.reload();
  await checkRanch();
  const reloaded=await read();
  for(const key of [progressKey,masteryKey,OWNED_TILES_KEY])assert.equal(reloaded[key],after[key]);
  assert.deepEqual(errors,[]);
  t.diagnostic('Saved Creek receipt '+state.creekRound+'; '+await txt('#home-progress'));
  if(process.env.FRESH_RANCH_CREEK_OUTPUT){
    const {writeFile}=await import('node:fs/promises');
    await writeFile(process.env.FRESH_RANCH_CREEK_OUTPUT,JSON.stringify({cookies:[],origins:[{
      origin:home.origin,localStorage:[progressKey,masteryKey,OWNED_TILES_KEY].map(name=>({name,value:reloaded[name]}))
    }]},null,2)+'\n');
  }
});
