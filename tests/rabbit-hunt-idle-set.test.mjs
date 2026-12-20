import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {rabbitHuntIdleSet,rabbitHuntIdleCamera,previewMarkers} from '../dist/art-prototype/rabbit-hunt/idle-set.mjs';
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

test('the static venue labels the round as Preview and offers no scoring or game actions',async()=>{
  const html=await readFile(new URL('../dist/art-prototype/rabbit-hunt/index.html',import.meta.url),'utf8');
  assert.match(html,/<h1>Rabbit Hunt <span>Preview<\/span>/);
  assert.match(html,/Scenery preview only\. No round or scoring yet\./);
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
    const loc=()=>page.$eval('#markers span',el=>[el.style.left,el.style.top]);
    const ready=await loc();
    await page.select('#prop-example','carried');
    await page.waitForSelector('#prop-cue[data-prop="carried"]:not([hidden])');
    assert.match(await page.$eval('#prop-cue',el=>el.textContent),/→ Busy: carrying, not banked/);
    assert.notDeepEqual(await loc(),ready);
    if(viewport.isMobile)assert.ok(await page.$eval('#prop-cue',el=>el.getBoundingClientRect().bottom<=innerHeight));
    await page.select('#prop-example','ready');
    assert.deepEqual(await loc(),ready);
    assert.equal(await page.$('#score'),null);
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    const screenshot=process.env.RABBIT_HUNT_PREVIEW_SCREENSHOTS;
    if(screenshot)await page.screenshot({path:screenshot+'-'+viewport.width+'.png'});
  }
});
