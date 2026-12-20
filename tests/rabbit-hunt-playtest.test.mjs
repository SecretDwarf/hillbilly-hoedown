import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {ranchVenueLaunch,ranchVenuePreview} from '../dist/art-prototype/lobby/ranch-directory.mjs';

test('the standalone test host does not promote G03 in the Showcase directory',()=>{
  assert.equal(ranchVenuePreview('G03').badge,'Preview');
  for(const mode of ['watch','solo','official'])assert.equal(ranchVenueLaunch('G03',mode),null);
});

const origin=process.env.RABBIT_HUNT_PLAYTEST_ORIGIN;
test('real Watch and Solo buttons start the same canonical venue with different seat ownership',{
  skip:!origin,timeout:70_000
},async t=>{
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const entry=new URL('/art-prototype/rabbit-hunt/playtest.html',origin).href;
  await page.setViewport({width:1080,height:760});
  await page.goto(entry);
  await Promise.all([page.waitForNavigation(),page.click('#watch')]);
  assert.equal(new URL(page.url()).search,'?mode=watch');
  await page.waitForSelector('#playtest[data-activity=G03][data-mode=watch][data-human-seats="0"][data-bot-seats="2"]');
  assert.equal(await page.$('.rabbit-action-controls:not([hidden])'),null);
  assert.equal(await page.$('#start:not([hidden])'),null);
  await page.waitForSelector('#playtest[data-phase=result]');
  assert.match(await page.$eval('[data-field=score]',el=>el.textContent),/^1 carrot stashed$/);
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);

  await page.setViewport({width:570,height:320,isLandscape:true,isMobile:true,hasTouch:true});
  await page.goto(entry);
  await Promise.all([page.waitForNavigation(),page.tap('#solo')]);
  assert.equal(new URL(page.url()).search,'?mode=solo');
  const ready='#playtest[data-activity=G03][data-mode=solo][data-phase=ready][data-human-seats="1"][data-bot-seats="1"]';
  await page.waitForSelector(ready);
  assert.equal(await page.$(ready+'[data-round-id]'),null);
  assert.equal(await page.$('#round-clock:not([hidden])'),null);
  await page.waitForSelector('#start:not(:disabled)');
  await page.tap('#start');
  const active='#playtest[data-phase=playing][data-round-id]';
  await page.waitForSelector(active);
  assert.equal(await page.$$eval('.rabbit-action-controls button',b=>b.length),5);
  assert.equal(await page.$eval('#round-clock',el=>el.textContent),'30s');
  const id=await page.$eval(active,el=>el.dataset.roundId);
  await page.tap('#pause');
  await page.waitForSelector('#playtest[data-phase=paused]');
  assert.equal(await page.$eval('#stage',el=>el.inert),true);
  await page.tap('#resume');
  assert.equal(await page.$eval(active,el=>el.dataset.roundId),id);
  await page.tap('#leave');
  await page.waitForSelector('#playtest[data-phase=cancelled]');
  assert.equal(await page.$('.rabbit-round-result:not([hidden])'),null);
  assert.equal(await page.$eval('#return a:not([hidden])',el=>el.textContent),'Return to ranch');
  assert.deepEqual(errors,[]);
});
