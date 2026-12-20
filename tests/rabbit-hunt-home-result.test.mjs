import test from 'node:test';
import assert from 'node:assert/strict';
import {armRabbitHuntRanchTrial,openRabbitHuntRanchTrial,readRabbitHuntRanchResult} from '../dist/art-prototype/rabbit-hunt/home-result.mjs';
import {createRabbitHuntSoloSession} from '../dist/art-prototype/rabbit-hunt/solo-session.mjs';
import {createRabbitHuntWatch} from '../dist/art-prototype/rabbit-hunt/watch-round.mjs';
import {recordHomeDeparture} from '../dist/art-prototype/travel/home-departure.mjs';
import {plainRanchResults} from '../dist/art-prototype/homestead/plain-results.mjs';

const departureId='carrot-trip-one',partyId='carrot-party-one',roundId='carrot-round-one';
const pose={x:1.75,y:1,angle:.3};
function memory(){
  const map=new Map(),writes=[];
  return {map,writes,getItem:k=>map.get(k)??null,setItem(k,v){writes.push(k);map.set(k,v);},removeItem:k=>map.delete(k)};
}
function play(){
  let starts=0;
  const game=createRabbitHuntSoloSession({partyId,mintRoundId:()=>++starts===1?roundId:'carrot-replay-'+starts,readyMs:0});
  assert.ok(game.ready()&&game.start());
  function move(dx,dy,n){
    for(let i=0;i<n;i++){
      game.tick(100);
      assert.ok(game.input('rabbit',{type:'move',dx,dy}),`blocked at ${i} of ${n}`);
    }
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
  return {view:game.view,carry,bank,replay:game.replay,cancel:game.cancel};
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

test('Watch, a cancelled carry, a duplicate terminal receipt, and a complete replay leave save bytes alone',()=>{
  const session=memory(),storage=memory();
  storage.map.set('existing-land-save','{"plots":["starter"]}');
  storage.map.set('existing-story-save','{"chapter":2}');
  const snapshot=()=>JSON.stringify([...storage.map]);
  const before=snapshot();

  prepare(session);
  const watch=createRabbitHuntWatch();
  let watched;
  do{watched=watch.step();}while(!watched.result);
  assert.equal(watched.result.scores.rabbit,1);
  assert.equal(openRabbitHuntRanchTrial(departureId,undefined,session,storage),null);
  assert.equal(snapshot(),before);

  const cancelled=play();
  const abandon=openRabbitHuntRanchTrial(departureId,cancelled.view().identity,session,storage);
  assert.equal(typeof abandon,'function');
  cancelled.carry();
  assert.ok(cancelled.cancel());
  assert.equal(abandon(cancelled.view()),'ineligible');
  assert.equal(snapshot(),before);

  const newTrip='carrot-trip-eligible';
  assert.ok(recordHomeDeparture(newTrip,'rabbit-hunt',pose,session));
  assert.ok(armRabbitHuntRanchTrial(newTrip,session));
  const solo=play();
  const accept=openRabbitHuntRanchTrial(newTrip,solo.view().identity,session,storage);
  solo.carry();
  const terminal=solo.bank();
  assert.equal(accept(terminal),'recorded');
  const saved=snapshot();
  assert.notEqual(saved,before);
  assert.deepEqual([...storage.map].slice(0,2),JSON.parse(before));
  assert.equal(storage.writes.length,1);
  assert.equal(accept(terminal),'ineligible');

  assert.ok(solo.replay());
  assert.notEqual(solo.view().identity.roundId,terminal.identity.roundId);
  assert.equal(solo.view().live.result,null);
  assert.equal(openRabbitHuntRanchTrial(newTrip,solo.view().identity,session,storage),null);
  assert.equal(snapshot(),saved);
  solo.carry();
  assert.equal(accept(solo.bank()),'ineligible');
  assert.equal(snapshot(),saved);
  assert.equal(storage.writes.length,1);
});

const origin=process.env.RABBIT_HUNT_HOME_TRIAL_ORIGIN;
test('Watch with a real Home trip and cancelling the armed Solo leave the browser save unchanged',{
  skip:!origin,timeout:120_000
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
  const readSave=()=>page.evaluate(()=>Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]));
  await page.evaluate(()=>localStorage.setItem('rabbit-no-write-check','existing ranch data'));
  const before=await readSave();
  await Promise.all([
    page.waitForNavigation(),
    page.$eval('#travel-rabbit-trial',el=>el.click())
  ]);
  const url=new URL(page.url());
  assert.equal(url.pathname,'/art-prototype/rabbit-hunt/playtest.html');
  assert.equal(url.searchParams.get('mode'),'solo');
  assert.ok(url.searchParams.get('departure'));
  const soloUrl=url.href;
  url.searchParams.set('mode','watch');
  await page.goto(url.href);
  await page.waitForSelector('#playtest[data-mode=watch][data-phase=result]');
  assert.match(await page.$eval('[data-field=score]',el=>el.textContent),/^1 carrot stashed$/);
  assert.deepEqual(await readSave(),before);
  await page.goto(soloUrl);
  await page.waitForSelector('#playtest[data-mode=solo][data-phase=ready]');
  await page.waitForSelector('#start:not(:disabled)');
  await page.click('#start');
  await page.waitForSelector('#playtest[data-phase=playing][data-round-id]');
  assert.match(await page.$eval('#playtest-kind',el=>el.textContent),/Recorded ranch trial/);
  await page.click('#leave');
  await page.waitForSelector('#playtest[data-phase=cancelled]');
  assert.equal(await page.$('#return a:not([hidden])')!==null,true);
  assert.deepEqual(await readSave(),before);
});
