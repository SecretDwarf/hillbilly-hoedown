import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createRabbitHuntSoloSession} from '../dist/art-prototype/rabbit-hunt/solo-session.mjs';
import {mountRabbitHuntReturn} from '../dist/art-prototype/rabbit-hunt/return-view.mjs';
import {readHomeDeparture,recordHomeDeparture,homeTripRoundSource,takeHomeReturnDeparture} from '../dist/art-prototype/travel/home-departure.mjs';

const venue='rabbit-hunt', departureId='rabbit-trip-123', returnTarget={scene:'home',anchor:'noticeboard'};
const pose={x:1.43,y:.82,angle:.71};

function finish(game){
  for(const [dx,dy,count] of [[1,0,3],[0,-1,7],[0,0,0],[0,-1,18],[-1,0,26]]){
    if(!count){
      if(!game.input('rabbit',{type:'interact'}))throw Error('Could not take carrot');
      continue;
    }
    for(let i=0;i<count;i++)
      if(!game.input('rabbit',{type:'move',dx,dy}))throw Error('Could not walk to burrow');
  }
  if(!game.input('rabbit',{type:'interact'})||game.view().live.result?.status!=='completed')
    throw Error('Could not bank carrot');
}

for(const outcome of ['completed','cancelled']){
  test(outcome+' returns to the same saved pose once, without turning the trip official',()=>{
    const map=new Map(),storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
    assert.ok(recordHomeDeparture(departureId,venue,pose,storage));
    assert.equal(homeTripRoundSource(departureId,venue,storage),'practice');
    const link=Object.assign(new EventTarget(),{removeAttribute(){delete this.href;}});
    const host={ownerDocument:{createElement:()=>link},append(){}};
    const render=mountRabbitHuntReturn(host,{departureId,returnTarget,storage});
    const game=createRabbitHuntSoloSession({partyId:'local',readyMs:0,mintRoundId:()=> 'round-1'});
    game.ready();game.start();
    render(game.view());
    assert.equal(link.hidden,true);
    assert.equal(link.href,undefined);
    if(outcome==='completed')finish(game);
    else assert.ok(game.cancel());
    render(game.view());
    assert.equal(link.hidden,false);
    assert.equal(link.textContent,'Return to ranch');
    assert.equal(readHomeDeparture(departureId,venue,storage)[outcome],false);
    link.dispatchEvent(new Event('click'));
    assert.equal(link.href,'../homestead/?arrival=noticeboard&returnTrip=rabbit-trip-123&venue=rabbit-hunt');
    assert.equal(readHomeDeparture(departureId,venue,storage)[outcome],true);
    assert.equal(takeHomeReturnDeparture(departureId,'hay-yard',storage),null);
    assert.deepEqual(takeHomeReturnDeparture(departureId,venue,storage),pose);
    assert.equal(takeHomeReturnDeparture(departureId,venue,storage),null);
  });
}

const origin=process.env.RABBIT_HUNT_RETURN_ORIGIN;
test('both Rabbit Hunt terminal links navigate into the real Homestead with captured arrival',{
  skip:origin?false:'Set RABBIT_HUNT_RETURN_ORIGIN to a local dist server for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:960,height:640});
  const url=new URL('/art-prototype/rabbit-hunt/return-test.html',origin).href;
  await page.setRequestInterception(true);
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width"><main></main>
      <script type="module">
      import {createRabbitHuntSoloSession} from './solo-session.mjs';
      import {mountRabbitHuntReturn} from './return-view.mjs';
      import {recordHomeDeparture} from '../travel/home-departure.mjs';
      ${finish.toString()}
      const departureId='${departureId}',returnTarget=${JSON.stringify(returnTarget)};
      if(!recordHomeDeparture(departureId,'${venue}',${JSON.stringify(pose)}))throw Error('No saved departure');
      const render=mountRabbitHuntReturn(document.querySelector('main'),{departureId,returnTarget});
      const game=createRabbitHuntSoloSession({partyId:'local',readyMs:0});
      game.ready();game.start();
      render(game.view());
      window.finishRound=outcome=>{if(outcome==='completed')finish(game);else game.cancel();render(game.view());};
      </script>`});
  });
  for(const outcome of ['completed','cancelled']){
    const viewport=outcome==='completed'?{width:960,height:640}:
      {width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true};
    await page.setViewport(viewport);
    await page.goto(url);
    await page.waitForFunction(()=>!!window.finishRound);
    assert.equal(await page.$eval('main a',link=>link.hidden),true);
    await page.evaluate(outcome=>window.finishRound(outcome),outcome);
    await Promise.all([page.waitForNavigation(),page.click('main a')]);
    await page.waitForSelector('canvas[data-arrival="captured"]');
    assert.equal(new URL(page.url()).pathname,'/art-prototype/homestead/');
    assert.equal(new URL(page.url()).searchParams.get('returnTrip'),departureId);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('hillbilly:home:departure:v1')),null);
  }
});
