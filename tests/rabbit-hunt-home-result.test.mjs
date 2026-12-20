import test from 'node:test';
import assert from 'node:assert/strict';
import {armRabbitHuntRanchTrial,openRabbitHuntRanchTrial,readRabbitHuntRanchResult} from '../dist/art-prototype/rabbit-hunt/home-result.mjs';
import {createRabbitHuntSoloSession} from '../dist/art-prototype/rabbit-hunt/solo-session.mjs';
import {recordHomeDeparture} from '../dist/art-prototype/travel/home-departure.mjs';
import {plainRanchResults} from '../dist/art-prototype/homestead/plain-results.mjs';

const departureId='carrot-trip-one',partyId='carrot-party-one',roundId='carrot-round-one';
const pose={x:1.75,y:1,angle:.3};
function memory(){
  const map=new Map(),writes=[];
  return {map,writes,getItem:k=>map.get(k)??null,setItem(k,v){writes.push(k);map.set(k,v);},removeItem:k=>map.delete(k)};
}
function play(){
  const game=createRabbitHuntSoloSession({partyId,mintRoundId:()=>roundId,readyMs:0});
  assert.ok(game.ready()&&game.start());
  function move(dx,dy,n){
    for(let i=0;i<n;i++)assert.ok(game.input('rabbit',{type:'move',dx,dy}),`blocked at ${i} of ${n}`);
  }
  function carry(){
    move(1,0,3);move(0,-1,7);
    assert.ok(game.input('rabbit',{type:'interact'}));
    assert.equal(game.view().live.held[0].objectId,'row-carrot');
  }
  function bank(){
    move(0,-1,18);move(-1,0,26);
    assert.ok(game.input('rabbit',{type:'interact'}));
    assert.equal(game.view().live.result.reason,'carrot-stashed');
    return game.view();
  }
  return {view:game.view,carry,bank};
}
function prepare(session){
  assert.ok(recordHomeDeparture(departureId,'rabbit-hunt',pose,session));
  assert.ok(armRabbitHuntRanchTrial(departureId,session));
}

test('a genuine G03 deposit records exactly one plain result for the active trip and original round',()=>{
  const session=memory(),storage=memory(),run=play();
  storage.map.set('existing-ranch-state','unchanged');
  assert.equal(armRabbitHuntRanchTrial(departureId,session),false);
  assert.ok(recordHomeDeparture(departureId,'rabbit-hunt',pose,session));
  assert.equal(openRabbitHuntRanchTrial(departureId,run.view().identity,session,storage),null);
  assert.ok(armRabbitHuntRanchTrial(departureId,session));
  assert.equal(openRabbitHuntRanchTrial('other-carrot-trip',run.view().identity,session,storage),null);
  assert.equal(openRabbitHuntRanchTrial(departureId,{...run.view().identity,activity:'G02'},session,storage),null);
  const accept=openRabbitHuntRanchTrial(departureId,run.view().identity,session,storage);
  assert.equal(openRabbitHuntRanchTrial(departureId,run.view().identity,session,storage),null);
  run.carry();
  assert.equal(accept(run.view()),'ineligible');
  const result=run.bank();
  assert.equal(accept({...result,identity:{...result.identity,roundId:'other-carrot-round'}}),'ineligible');
  assert.equal(accept({...result,identity:{...result.identity,partyId:'other-carrot-party'}}),'ineligible');
  assert.equal(storage.writes.length,0);
  assert.equal(accept(result),'recorded');
  assert.equal(accept(result),'ineligible');
  assert.equal(storage.writes.length,1);
  assert.equal(storage.map.get('existing-ranch-state'),'unchanged');
  assert.deepEqual(readRabbitHuntRanchResult(storage),{version:1,activity:'G03',departureId,roundId,stashed:1});
  assert.deepEqual(plainRanchResults(storage),['Rabbit Hunt: 1 carrot stashed.']);
});

test('a replaced departure or unsubstantiated deposit cannot record a trial result',()=>{
  for(const invalidate of ['trip','deposit']){
    const session=memory(),storage=memory(),run=play();
    prepare(session);
    const accept=openRabbitHuntRanchTrial(departureId,run.view().identity,session,storage);
    run.carry();
    let terminal=run.bank();
    if(invalidate==='trip')recordHomeDeparture('carrot-trip-two','rabbit-hunt',pose,session);
    else terminal={...terminal,live:{...terminal.live,banked:[]}};
    assert.equal(accept(terminal),'ineligible');
    assert.equal(storage.writes.length,0);
  }
});

const origin=process.env.RABBIT_HUNT_HOME_TRIAL_ORIGIN;
test('the opt-in My Ranch link arms the real local Solo host, not standalone play',{
  skip:!origin,timeout:90_000
},async t=>{
  const {createRequire}=await import('node:module');
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:1080,height:760});
  await page.goto(new URL('/art-prototype/homestead/?ranch-qa=rabbit-hunt',origin).href);
  await page.waitForSelector('#travel-rabbit-trial');
  await Promise.all([
    page.waitForNavigation(),
    page.$eval('#travel-rabbit-trial',el=>el.click())
  ]);
  const url=new URL(page.url());
  assert.equal(url.pathname,'/art-prototype/rabbit-hunt/playtest.html');
  assert.equal(url.searchParams.get('mode'),'solo');
  assert.ok(url.searchParams.get('departure'));
  await page.waitForSelector('#playtest[data-mode=solo][data-phase=ready]');
  await page.waitForSelector('#start:not(:disabled)');
  await page.click('#start');
  await page.waitForSelector('#playtest[data-phase=playing][data-round-id]');
  assert.match(await page.$eval('#playtest-kind',el=>el.textContent),/Recorded ranch trial/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hillbilly:home-rabbit-hunt-result:v1')),null);
});
