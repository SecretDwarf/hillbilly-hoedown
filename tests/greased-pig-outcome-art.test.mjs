import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createGreasedPigRound} from '../dist/art-prototype/greased-pig/round-model.mjs';
import {greasedPigOutcomeArt} from '../dist/art-prototype/greased-pig/outcome-art.mjs';

function resolve(mode){
  const round=createGreasedPigRound({random:()=>.25});
  for(let i=0;i<240;i++){
    const {positions:{human},pig}=round.snapshot();
    const delta=pig.map((n,j)=>n-human[j]),d=Math.hypot(...delta);
    if(d<=.75)break;
    round.move({human:delta.map(n=>n/d)});
  }
  const left={kind:'shift',side:'left'};
  if(!round.input('human',{kind:'grab'}))throw Error('Grab failed');
  while(round.snapshot().now<round.snapshot().grip.showAt)round.move();
  if(!round.input('human',left))throw Error('Cue failed');
  const live=round.snapshot();
  if(mode==='catch'&&!round.input('human',left))throw Error('Finish failed');
  if(mode==='miss')while(!round.snapshot().result)round.move();
  return {live,done:round.snapshot(),round};
}

test('a scored catch and a real miss choose different poses without writing to the round',()=>{
  const catchRun=resolve('catch'), miss=resolve('miss');
  assert.equal(greasedPigOutcomeArt(catchRun.live.result),null);
  assert.deepEqual(greasedPigOutcomeArt(catchRun.done.result),{state:'caught',pose:'held',label:'Catch confirmed'});
  assert.deepEqual(greasedPigOutcomeArt(miss.done.result),{state:'missed',pose:'loose',label:'No catch'});
  assert.deepEqual(catchRun.round.snapshot(),catchRun.done);
  assert.deepEqual(miss.round.snapshot(),miss.done);
  assert.deepEqual(catchRun.done.result.scores,{human:1,farmhand:0});
  assert.deepEqual(miss.done.result.scores,{human:0,farmhand:0});
});

const origin=process.env.GREASED_PIG_ART_ORIGIN;
test('WebGL action art visibly distinguishes the actual catch and timeout',{
  skip:origin?false:'Set GREASED_PIG_ART_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true});
  const url=new URL('/art-prototype/greased-pig/art-test.html',origin).href;
  await page.setRequestInterception(true);
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width">
      <link rel="stylesheet" href="./preview.css"><main></main><script type="module">
      import {mountGreasedPigAction} from './action-view.mjs';
      import {createGreasedPigRound} from './round-model.mjs';
      ${resolve.toString()}
      const stage=mountGreasedPigAction(document.querySelector('main'));
      window.show=mode=>{
        const {done,round}=resolve(mode),before=JSON.stringify(done);
        stage.render(done);stage.render(done);
        return before===JSON.stringify(round.snapshot());
      };
      </script>`});
  });
  await page.goto(url);
  await page.waitForFunction(()=>!!window.show);
  for(const [mode,outcome,pose,border] of [['catch','caught','held','solid'],['miss','missed','loose','dashed']]){
    assert.ok(await page.evaluate(mode=>show(mode),mode));
    await page.waitForSelector(`.pig-action-target[data-outcome="${outcome}"]`,{visible:true});
    assert.equal(await page.$eval('canvas',canvas=>canvas.dataset.pigPose),pose);
    assert.equal(await page.$eval('.pig-action-target',node=>getComputedStyle(node).borderTopStyle),border);
  }
});
