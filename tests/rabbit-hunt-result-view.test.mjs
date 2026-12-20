import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {rabbitHuntResultText} from '../dist/art-prototype/rabbit-hunt/result-view.mjs';

test('result text follows the terminal status, reason, and reported count only',()=>{
  assert.equal(rabbitHuntResultText(null),null);
  assert.equal(rabbitHuntResultText({banked:[{objectId:'row-carrot'}]}),null);
  assert.equal(rabbitHuntResultText({status:'completed',reason:'clicked',scores:{rabbit:6}}),null);
  assert.equal(rabbitHuntResultText({status:'timeout',reason:'time-limit',scores:{rabbit:-1}}),null);
  assert.deepEqual(rabbitHuntResultText({status:'completed',reason:'carrot-stashed',scores:{rabbit:3}}),
    {title:'Carrot stashed!',reason:'The carrot reached the burrow.',score:'3 carrots stashed'});
});

const origin=process.env.RABBIT_HUNT_RESULT_ORIGIN;
test('Chromium shows actual completion and timeout, not an in-progress carried carrot',{
  skip:origin?false:'Set RABBIT_HUNT_RESULT_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const url=new URL('/rabbit-result-fixture.html',origin).href;
  await page.setRequestInterception(true);
  page.on('request',req=>req.url()!==url?req.continue():req.respond({
    contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width">
      <main></main><script type="module">
      import {mountRabbitHuntResult} from '/art-prototype/rabbit-hunt/result-view.mjs';
      import {createRabbitHuntStandardRound} from '/art-prototype/rabbit-hunt/round-model.mjs';
      const render=mountRabbitHuntResult(document.querySelector('main'));
      window.start=()=>{
        const round=createRabbitHuntStandardRound({durationMs:100});
        const send=action=>round.input('rabbit',action);
        function walk(dx,dy,steps){
          for(let i=0;i<steps;i++)if(!send({type:'move',dx,dy}))throw Error('route blocked');
        }
        walk(1,0,3); walk(0,-1,7);
        if(!send({type:'interact'}))throw Error('pickup failed');
        walk(0,-1,18); walk(-1,0,26);
        render(round.snapshot().result);
        window.finish=mode=>{
          if(mode==='timeout')round.advance(100);
          else if(!send({type:'interact'}))throw Error('bank failed');
          render(round.snapshot().result);
        };
      };
      </script>`
  }));
  for(const [width,height] of [[1080,760],[570,320]]){
    await page.setViewport({width,height,isMobile:width<600,hasTouch:width<600,isLandscape:true});
    await page.goto(url);
    await page.waitForFunction(()=>typeof window.start==='function');
    const fields=()=>page.$$eval('[role=status] [data-field]',nodes=>nodes.map(n=>n.textContent));
    const visible=()=>page.$eval('[role=status]',node=>!node.hidden);
    await page.evaluate(()=>window.start());
    assert.equal(await visible(),false);
    await page.evaluate(()=>window.finish('completed'));
    assert.equal(await visible(),true);
    assert.deepEqual(await fields(),['Carrot stashed!','The carrot reached the burrow.','1 carrot stashed']);
    await page.evaluate(()=>window.start());
    assert.equal(await visible(),false);
    assert.deepEqual(await fields(),['','','']);
    await page.evaluate(()=>window.finish('timeout'));
    assert.equal(await visible(),true);
    assert.deepEqual(await fields(),['Time ran out','Only carrots already at the burrow count.','0 carrots stashed']);
    assert.equal(await page.$$eval('[role=status]',cards=>cards.length),1);
  }
});
