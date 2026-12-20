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

test('desktop keyboard round allows a farmer interception and a real burrow finish',{
  skip:!origin,timeout:90_000
},async t=>{
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewport({width:1080,height:760});
  // Advance frame time only. All moves, item interactions and result checks
  // go through the served game; the simulator and farmer are not stubbed.
  await page.evaluateOnNewDocument(()=>{
    if(!location.pathname.endsWith('/rabbit-hunt/playtest.html'))return;
    let frames=[],now=0;
    const nativeFrame=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=callback=>callback.name==='frame'
      ? frames.push(callback) : nativeFrame(callback);
    window.stepRabbitFrames=count=>{
      for(let i=0;i<count;i++){
        now+=100;
        const ready=frames;
        frames=[];
        for(const callback of ready)callback(now);
      }
    };
  });
  const entry=new URL('/art-prototype/rabbit-hunt/playtest.html',origin).href;
  const step=count=>page.evaluate(n=>window.stepRabbitFrames(n),count);
  const move=async(key,count)=>{
    await page.keyboard.down(key);
    try{await step(count);}finally{await page.keyboard.up(key);}
  };
  const target=()=>page.$eval('.rabbit-action',el=>el.dataset.target);
  const result=()=>page.$('.rabbit-round-result:not([hidden])');
  const active='#playtest[data-phase=playing][data-round-id]';
  const ready='#playtest[data-activity=G03][data-mode=solo][data-phase=ready]';
  const start=async()=>{
    await page.goto(entry);
    await Promise.all([page.waitForNavigation(),page.click('#solo')]);
    await page.waitForSelector(ready);
    await step(31);
    await page.click('#start');
    await page.waitForSelector(active);
    await step(1);
    await move('ArrowRight',3);
    await move('ArrowUp',7);
    await page.keyboard.press('e');
    assert.equal(await target(),'carried');
    assert.equal(await result(),null);
    return page.$eval(active,el=>el.dataset.roundId);
  };

  const intercepted=await start();
  await step(25);
  assert.equal(await target(),'loose','the active farmer tags an exposed carrier');
  assert.equal(await result(),null,'interception never scores');
  assert.equal(await page.$eval(active,el=>el.dataset.roundId),intercepted);
  await page.click('#leave');
  await page.waitForSelector('#playtest[data-phase=cancelled]');

  const finished=await start();
  assert.notEqual(intercepted,finished);
  await move('ArrowUp',18);
  await move('ArrowLeft',26);
  assert.equal(await target(),'carried','the route to cover keeps the carrot in hand');
  assert.equal(await result(),null,'carrying alone never scores');
  await page.keyboard.press('e');
  const terminal='#playtest[data-phase=result][data-round-id]';
  await page.waitForSelector(terminal);
  assert.equal(await page.$eval(terminal,el=>el.dataset.roundId),finished);
  assert.equal(await target(),'banked');
  assert.deepEqual(await page.$$eval('.rabbit-round-result [data-field]',els=>els.map(el=>el.textContent)),
    ['Carrot stashed!','The carrot reached the burrow.','1 carrot stashed']);
  await step(40);
  assert.equal(await page.$eval(terminal,el=>el.dataset.roundId),finished);
  assert.equal(await page.$eval('[data-field=score]',el=>el.textContent),'1 carrot stashed');
  assert.deepEqual(errors,[]);
});
