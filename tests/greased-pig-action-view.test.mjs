import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const origin=process.env.GREASED_PIG_ACTION_ORIGIN;
test('a narrow landscape action frame keeps the live pig and controls visible through a real slip and recovery',{
  skip:origin?false:'Set GREASED_PIG_ACTION_ORIGIN to a local dist server for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true});
  const url=new URL('/art-prototype/greased-pig/action-test.html',origin).href;
  await page.setRequestInterception(true);
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width">
      <link rel="stylesheet" href="./preview.css"><main></main><script type="module">
      import {mountGreasedPigAction} from './action-view.mjs';
      import {createGreasedPigRound} from './round-model.mjs';
      import {bindGreasedPigTouch} from './touch-controls.mjs';
      import {greasedPigBotIntent} from './bot-intent.mjs';
      const round=createGreasedPigRound({random:()=>.25}),stage=mountGreasedPigAction(document.querySelector('main'));
      const input=(role,action)=>{const result=round.input(role,action);stage.render(round.snapshot());return result;};
      const touch=bindGreasedPigTouch({view:window,doc:document,buttons:stage.buttons,sim:{input}});
      function fits(){
        const canvas=document.querySelector('canvas').getBoundingClientRect(),target=document.querySelector('.pig-action-target');
        const b=target.getBoundingClientRect();
        return !target.hidden&&b.left>=canvas.left&&b.right<=canvas.right&&b.top>=canvas.top&&b.bottom<=canvas.bottom&&
          Object.values(stage.buttons).every(button=>{
            const r=button.getBoundingClientRect();
            return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=canvas.right&&r.right<=innerWidth;
          });
      }
      const advance=direction=>{round.move({human:direction});stage.render(round.snapshot());if(!fits())throw Error('Clipped view');};
      stage.render(round.snapshot());
      window.check={snapshot:round.snapshot,fits,
        chase(){
          for(let i=0;i<240;i++){
            const next=greasedPigBotIntent(round.snapshot(),'human');
            if(next?.kind==='grab')return;
            advance(next?.direction);
          }
          throw Error('No in-range grab');
        },
        cue(){while(round.snapshot().now<round.snapshot().grip.showAt)advance();},
        slip(){while(round.snapshot().carrier)advance();for(let i=0;i<10;i++)advance();}
      };
      </script>`});
  });
  await page.goto(url);
  await page.waitForFunction(()=>!!window.check);
  assert.equal(await page.evaluate(()=>check.fits()),true);
  const tap=selector=>page.tap(selector);
  await page.evaluate(()=>check.chase());
  await tap('.pig-control-grab');
  await page.evaluate(()=>check.cue());
  await tap('.pig-control-shiftLeft');
  assert.equal(await page.evaluate(()=>check.snapshot().grip.index),1);
  await page.evaluate(()=>check.slip());
  assert.match(await page.$eval('.pig-action-cue',p=>p.textContent),/slipped free/);
  assert.equal(await page.evaluate(()=>check.snapshot().catchLedger.length),0);
  if(process.env.GREASED_PIG_ACTION_OUTPUT)await page.screenshot({path:process.env.GREASED_PIG_ACTION_OUTPUT});
  await page.evaluate(()=>check.chase());
  await tap('.pig-control-grab');
  await page.evaluate(()=>check.cue());
  await tap('.pig-control-shiftLeft');
  await tap('.pig-control-shiftLeft');
  assert.deepEqual(await page.evaluate(()=>check.snapshot().result.scores),{human:1,farmhand:0});
  assert.equal(await page.evaluate(()=>check.fits()),true);
  assert.deepEqual(errors,[]);
});
