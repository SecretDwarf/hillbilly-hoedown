import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {rabbitHuntIdleSet,rabbitHuntIdleCamera,previewMarkers,rabbitHuntEntryAnchor} from '../dist/art-prototype/rabbit-hunt/idle-set.mjs';
import {projectInteractionAnchor} from '../dist/art-prototype/interface/interaction-indicators.mjs';
import {venue,canWalkRabbitHunt} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

test('Rabbit Hunt preview uses real 3D assets and keeps every raised bed within authored collision',()=>{
  const props=rabbitHuntIdleSet();
  for(const {data} of props){
    assert.ok(data instanceof Float32Array&&data.length>0&&data.length%18===0&&data.every(Number.isFinite));
  }
  const beds=props.filter(p=>p.kind==='bed');
  assert.equal(beds.length,4);
  for(const [i,{data}] of beds.entries()){
    const b=venue.beds[i];
    for(let j=0;j<data.length;j+=6)assert.ok(data[j]>=b.minX&&data[j]<=b.maxX&&data[j+1]>=b.minY&&data[j+1]<=b.maxY);
  }
  const select=kind=>props.find(p=>p.kind===kind);
  assert.deepEqual(select('gate').position,venue.landmark.position);
  assert.deepEqual(select('carrot').position.slice(0,2),venue.objective);
  assert.deepEqual(select('rabbit').position.slice(0,2),venue.seats.rabbit.position);
  for(const kind of ['carrot','burrow','stash'])assert.ok(canWalkRabbitHunt(select(kind).position.slice(0,2)));
});

test('the objective markers fit and remain distinct at desktop and short landscape sizes',()=>{
  assert.deepEqual(previewMarkers.map(m=>m.name),['Take a carrot','Rabbit burrow','Carrot stash']);
  for(const [w,h] of [[1060,525],[547,208],[455,165]]){
    const {markers}=rabbitHuntIdleCamera(w,h);
    for(const [i,p] of markers.entries()){
      assert.ok(p.x>12&&p.y>12&&p.x<w-12&&p.y<h-12);
      for(const other of markers.slice(i+1))assert.ok(Math.hypot(other.x-p.x,other.y-p.y)>20);
    }
  }
});

test('the establishing shot fits the real gate mesh, both opening seats and entry badge at narrow and desktop sizes',()=>{
  const {position,mesh}=venue.landmark,vertices=mesh().data;
  for(const [width,height] of [[1060,525],[547,208],[455,165]]){
    const frame=rabbitHuntIdleCamera(width,height);
    const safe=point=>{
      const p=projectInteractionAnchor(point,frame);
      assert.ok(p&&p.x>12&&p.x<width-12&&p.y>12&&p.y<height-12);
      return p;
    };
    for(let i=0;i<vertices.length;i+=6)safe(position.map((axis,k)=>axis+vertices[i+k]));
    for(const seat of Object.values(venue.seats))safe([...seat.position,.55]);
    assert.deepEqual(rabbitHuntEntryAnchor.slice(0,2),venue.landmark.position.slice(0,2));
    assert.deepEqual(frame.entryMarker,safe(rabbitHuntEntryAnchor));
    for(const p of frame.markers)
      assert.ok(Math.hypot(p.x-frame.entryMarker.x,p.y-frame.entryMarker.y)>24);
  }
});

test('the static venue labels the round as Preview and offers no scoring or game actions',async()=>{
  const html=await readFile(new URL('../dist/art-prototype/rabbit-hunt/index.html',import.meta.url),'utf8');
  assert.match(html,/<h1>Rabbit Hunt <span>Preview<\/span>/);
  assert.match(html,/Preview only\. Examples are not playable rounds\./);
  assert.doesNotMatch(html,/<button\b|id="score"|[?&]mode=/);
});

test('the controlled fixture carries the same carrot and never fabricates a bank or score',async()=>{
  const {rabbitHuntPropPreview:fixture}=await import('../dist/art-prototype/rabbit-hunt/prop-preview.mjs');
  const ready=fixture('ready'),carried=fixture('carried');
  assert.equal(fixture('scored'),null);
  assert.deepEqual(ready.carrot.slice(0,2),venue.objective);
  assert.notDeepEqual(carried.carrot,ready.carrot);
  assert.ok(Math.hypot(carried.carrot[0]-carried.rabbit.position[0],carried.carrot[1]-carried.rabbit.position[1])<.3);
  assert.ok(canWalkRabbitHunt(ready.rabbit.position,carried.rabbit.position));
  assert.match(ready.label,/Ready/);assert.match(carried.label,/Busy: carrying, not banked/);
  assert.notEqual(ready.symbol,carried.symbol);
  for(const frame of [ready,carried])assert.deepEqual(Object.keys(frame).sort(),['carrot','label','rabbit','state','symbol']);
});

test('resolved prop frames distinguish a real bank from a dropped carrot at timeout without mutating the round',async()=>{
  const {rabbitHuntResolvedProps:frame}=await import('../dist/art-prototype/rabbit-hunt/prop-preview.mjs');
  const {createRabbitHuntWatch}=await import('../dist/art-prototype/rabbit-hunt/watch-round.mjs');
  for(const [options,state] of [[{},'banked'],[{scenario:'recovery',durationMs:2000},'missed']]){
    const watch=createRabbitHuntWatch(options);
    assert.equal(frame(watch.snapshot()),null);
    let snapshot;
    for(let i=0;i<120&&!snapshot?.result;i++)snapshot=watch.step();
    assert.ok(snapshot.result);
    const before=structuredClone(snapshot),projected=frame(snapshot);
    assert.equal(projected.state,state);
    assert.equal(projected.rabbit,snapshot.actors.rabbit);
    if(state==='banked'){
      assert.equal(snapshot.result.scores.rabbit,1);
      assert.deepEqual(projected.carrot.slice(0,2),venue.burrow);
      assert.equal(projected.symbol,'✓');
    }else{
      assert.equal(snapshot.result.scores.rabbit,0);
      assert.deepEqual(projected.carrot.slice(0,2),snapshot.loose[0].position);
      assert.notDeepEqual(projected.carrot.slice(0,2),venue.burrow);
      assert.equal(projected.symbol,'×');
    }
    assert.deepEqual(watch.snapshot(),before);
    assert.equal(watch.step().result,snapshot.result);
  }
});

const origin=process.env.RABBIT_HUNT_PREVIEW_ORIGIN;
test('real Chromium renders the garden, carrot, burrow and stash in desktop and phone-landscape Preview',{
  skip:origin?false:'Set RABBIT_HUNT_PREVIEW_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    await page.goto(new URL('/art-prototype/rabbit-hunt/',origin).href);
    await page.waitForSelector('#scene[data-state="preview"]');
    assert.equal(await page.$('button'),null);
    assert.equal(await page.$$eval('#markers span',m=>m.filter(e=>e.style.top&&e.style.left).length),3);
    assert.equal(await page.$eval('canvas',el=>el.getContext('webgl').getError()),0);
    if(viewport.isMobile)assert.ok(await page.$eval('#landmarks',el=>el.getBoundingClientRect().bottom<=innerHeight));
    assert.match(await page.$eval('#scene-caption strong',el=>el.textContent),/Carrot Patch Gate/);
    assert.equal(await page.$eval('#start-marker',el=>el.textContent),'Start');
    assert.ok(await page.$eval('#start-marker',el=>{
      const start=el.getBoundingClientRect(),canvas=document.querySelector('canvas').getBoundingClientRect();
      return !el.hidden&&start.left>=canvas.left&&start.right<=canvas.right&&start.top>=canvas.top&&start.bottom<=canvas.bottom;
    }));
    const loc=()=>page.$eval('#markers span',el=>[el.style.left,el.style.top]);
    const ready=await loc();
    await page.select('#prop-example','carried');
    await page.waitForSelector('#prop-cue[data-prop="carried"]:not([hidden])');
    assert.match(await page.$eval('#prop-cue',el=>el.textContent),/→ Busy: carrying, not banked/);
    assert.notDeepEqual(await loc(),ready);
    if(viewport.isMobile)assert.ok(await page.$eval('#prop-cue',el=>el.getBoundingClientRect().bottom<=innerHeight));
    await page.select('#prop-example','finish');
    await page.waitForSelector('#prop-cue[data-prop="banked"]');
    assert.match(await page.$eval('#prop-cue',el=>el.textContent),/✓ Carrot stashed at burrow/);
    const banked=await loc();
    await page.select('#prop-example','miss');
    await page.waitForSelector('#prop-cue[data-prop="missed"]');
    assert.match(await page.$eval('#prop-cue',el=>el.textContent),/× Time’s up: carrot dropped/);
    assert.notDeepEqual(await loc(),banked);
    assert.equal(await page.$eval('canvas',el=>el.getContext('webgl').getError()),0);
    if(viewport.isMobile)assert.ok(await page.$eval('#prop-cue',el=>el.getBoundingClientRect().bottom<=innerHeight));
    await page.select('#prop-example','ready');
    assert.deepEqual(await loc(),ready);
    assert.equal(await page.$('#score'),null);
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    const screenshot=process.env.RABBIT_HUNT_PREVIEW_SCREENSHOTS;
    if(screenshot)await page.screenshot({path:screenshot+'-'+viewport.width+'.png'});
  }
});
