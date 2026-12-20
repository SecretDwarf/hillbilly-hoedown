import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createGreasedPigWatch} from '../dist/art-prototype/greased-pig/watch-round.mjs';
import {greasedPigResultText} from '../dist/art-prototype/greased-pig/result-view.mjs';
import {ranchVenuePreview,ranchVenueLaunch} from '../dist/art-prototype/lobby/ranch-directory.mjs';

test('Watch results label both bots without changing the Solo scoring labels',()=>{
  const round=createGreasedPigWatch({seed:19});
  let frame=round.snapshot();
  while(!frame.result)frame=round.step();
  const watch=greasedPigResultText(frame.result,{spectator:true});
  assert.match(watch.title,/^(Green|Blue) farmhand caught the pig!/);
  assert.match(watch.score,/^Green farmhand: [01] · Blue farmhand: [01]$/);
  assert.match(greasedPigResultText(frame.result).score,/^Player: [01] · Farmhand: [01]$/);
  assert.equal(ranchVenuePreview('G02',{}).badge,'Preview');
  for(const mode of ['watch','solo'])assert.equal(ranchVenueLaunch('G02',mode,{}),null);
});

const origin=process.env.GREASED_PIG_PLAYTEST_ORIGIN;
test('real Watch and Solo buttons open distinct seat policies for G02',{
  skip:origin?false:'Set GREASED_PIG_PLAYTEST_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const url=new URL('/art-prototype/greased-pig/playtest.html',origin).href;
  await page.setViewport({width:1080,height:760});
  await page.goto(url);
  await page.click('#watch');
  await page.waitForSelector('main[data-activity="G02"][data-mode="watch"][data-phase="playing"]');
  assert.equal(await page.$eval('#seat-label',e=>e.textContent),'2 farmhands · Watch only');
  assert.equal(await page.$eval('.pig-action-controls',e=>e.hidden),true);
  assert.equal(await page.$eval('main',e=>e.dataset.humanSeat),undefined);
  await page.waitForSelector('main[data-phase="result"]');
  assert.match(await page.$eval('[data-field="title"]',e=>e.textContent),/^(Green|Blue) farmhand caught the pig!/);
  assert.match(await page.$eval('[data-field="score"]',e=>e.textContent),/^Green farmhand: (1 · Blue farmhand: 0|0 · Blue farmhand: 1)$/);
  await page.setViewport({width:570,height:320,isLandscape:true,hasTouch:true,isMobile:true});
  await page.goto(url);
  await page.tap('#solo');
  await page.waitForSelector('main[data-activity="G02"][data-mode="solo"][data-phase="ready"]');
  assert.equal(await page.$eval('#seat-label',e=>e.textContent),'1 player · 1 farmhand');
  assert.equal(await page.$eval('#round-clock',e=>e.textContent),'');
  await page.waitForSelector('#start:not(:disabled)');
  await page.tap('#start');
  await page.waitForSelector('main[data-activity="G02"][data-mode="solo"][data-phase="playing"][data-human-seat="human"]');
  assert.equal(await page.$eval('.pig-action-controls',e=>e.hidden),false);
  assert.match(await page.$eval('#round-clock',e=>e.textContent),/^\d+ s$/);
  await page.tap('#pause');
  await page.waitForSelector('main[data-phase="paused"]');
  const held=await page.$eval('#round-clock',e=>e.textContent);
  await new Promise(resolve=>setTimeout(resolve,1100));
  assert.equal(await page.$eval('#round-clock',e=>e.textContent),held);
  await page.tap('#resume');
  await page.waitForSelector('main[data-phase="playing"]');
  await page.tap('#leave');
  await page.waitForSelector('main[data-phase="cancelled"]');
  assert.equal(await page.$eval('.pig-round-result',e=>e.hidden),true);
});
