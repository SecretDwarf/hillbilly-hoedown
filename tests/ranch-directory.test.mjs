import test from 'node:test';
import assert from 'node:assert/strict';
import {ranchDirectory, ranchGuide, ranchVenuePreview, ranchVenueLaunch} from '../dist/art-prototype/lobby/ranch-directory.mjs';
import {RANCH_STATION_ROUTE} from '../dist/art-prototype/lobby/ranch-station-route.mjs';
import {SUPPER_LOOKOUT, SUPPER_BELL} from '../dist/art-prototype/stations/stations.js';
import {createLobby, stepLobby, lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

const rows = ranchDirectory();
test('directory uses the scene landmarks and only Hen is enabled by default', () => {
  assert.deepEqual(rows.map(r=>r.label), ['Crossroads','Hen House','Hay Wagon','Pond',"Granny's Supper"]);
  assert.deepEqual(rows.map(r=>r.badge), ['Scenery','Play','Preview','Preview','Scenery']);
  assert.deepEqual(rows.filter(r=>r.watch).map(r=>r.id), ['coop']);
  for (const [i,s] of RANCH_STATION_ROUTE.entries()) {
    assert.equal(rows[i].arrival,s.arrival);
    assert.equal(rows[i].landmark,s.landmark);
  }
  assert.deepEqual(rows[4].arrival,[...SUPPER_LOOKOUT,0]);
  assert.equal(rows[4].landmark,SUPPER_BELL);
  assert.ok(rows.every(row=>row.hint && !lobbyBlocked(...row.arrival)));
});

test('explicit readiness replaces defaults and Play takes priority over Watch', () => {
  const ready = {hay:{watch:true}, pond:{play:true,watch:true}, supper:{play:'false'}};
  assert.deepEqual(ranchDirectory(ready).map(r=>r.badge), ['Scenery','Preview','Watch','Play','Scenery']);
  assert.equal(ranchDirectory()[1].badge,'Play');
  const previews = ranchDirectory({coop:{play:'true'}, hay:{watch:1}}).filter(r=>r.badge==='Preview');
  assert.deepEqual(previews.map(r=>r.id),['coop','hay','pond']);
  assert.ok(previews.every(r=>!r.play && !r.watch));
});

test('unknown destination and blocked origin cannot start a walk', () => {
  assert.equal(ranchGuide([0,0],'missing'),null);
  assert.equal(ranchGuide([-8,4],'coop'),null);
  assert.deepEqual(ranchGuide([0,0],'crossroads'),[]);
  assert.ok(ranchGuide(rows[3].arrival,'crossroads').length <= 2);
});

test('showcase stepping reaches every destination from each stop', () => {
  for (const from of rows) for (const to of rows) for (const dt of [1/60,1/30]) {
    let farm = {...createLobby(),position:from.arrival.slice(0,2)};
    const guide = ranchGuide(farm.position,to.id);
    assert.ok(guide);
    for (let frame=0; guide.length && frame<1200; frame++) {
      const delta = guide[0].map((p,i)=>p-farm.position[i]);
      const distance = Math.hypot(...delta);
      if (distance < .045) guide.shift();
      else farm = stepLobby(farm,{dt,move:delta.map(v=>v/Math.max(3*dt,distance))});
      assert.ok(!lobbyBlocked(...farm.position));
    }
    assert.equal(guide.length,0,from.id+' to '+to.id);
    assert.ok(Math.hypot(...farm.position.map((v,i)=>v-to.arrival[i])) < .045);
  }
});

test('canonical Fox metadata resolves its own venue, not a walkable ranch station',()=>{
  const fox=ranchVenuePreview('G01');
  assert.deepEqual(fox,{
    id:'G01',stationId:'fox-hen-house',landmark:'Coop',
    badge:'Practice',play:true,watch:true,note:'Separate Coop venue · Local practice'
  });
  assert.equal(ranchVenuePreview('coop'),null);
  assert.equal(ranchVenuePreview('hen-roundup'),null);

  assert.equal(ranchGuide([0,0],fox.stationId),null);
  assert.equal(ranchGuide([0,0],fox.id),null);
  const ready=ranchDirectory({G01:{play:true,watch:true}});
  assert.equal(ready.some(r=>r.id===fox.id||r.id===fox.stationId),false);
  assert.equal(ready.find(r=>r.id==='coop').play,false);
});


test('the canonical Fox card retains its own Watch and Solo routes',()=>{
  const watch = new URL(ranchVenueLaunch('G01','watch'),'http://localhost/art-prototype/showcase/');
  const solo = new URL(ranchVenueLaunch('G01','solo'),'http://localhost/art-prototype/showcase/');
  assert.equal(watch.pathname,'/art-prototype/fox-hen-house/');
  assert.equal(solo.pathname,watch.pathname);
  assert.equal(watch.searchParams.get('mode'),'watch');
  assert.equal(solo.searchParams.get('mode'),'solo');
  for(const id of ['coop','G22','G24'])assert.equal(ranchVenueLaunch(id,'solo'),null);
  assert.equal(ranchVenueLaunch('G01','official'),null);
});

test('Greased Pig stays Preview without matching G02 release evidence',()=>{
  const pig=ranchVenuePreview('G02',{});
  assert.deepEqual(pig,{
    id:'G02',stationId:'greased-pig',landmark:'Mud Pen Gate',
    badge:'Preview',play:false,watch:false,note:'Mud Pen Gate · Scenery only',
    previewHref:'../greased-pig/'
  });
  const preview=new URL(pig.previewHref,'http://localhost/art-prototype/showcase/');
  assert.equal(preview.pathname,'/art-prototype/greased-pig/');
  assert.equal(preview.search,'');
  for(const mode of ['solo','watch','official'])assert.equal(ranchVenueLaunch(pig.id,mode,{}),null);
  assert.equal(ranchVenuePreview(pig.stationId),null);
  assert.equal(ranchGuide([0,0],pig.stationId),null);
  assert.ok(!ranchDirectory().some(row=>row.id===pig.stationId));
});

test('Greased Pig local modes match the exact tested build recorded in the release evidence',async()=>{
  const {readFile}=await import('node:fs/promises');
  const evidence=await readFile(new URL('../docs/greased-pig-release-evidence.md',import.meta.url),'utf8');
  const build=evidence.match(/Exact build tested:\*\* `([a-f0-9]{40})`/)?.[1];
  assert.ok(build);
  for(const mode of ['watch','solo']){
    assert.equal(ranchVenueLaunch('G02',mode,{G01:build,G02:'wrong'}),null);
    assert.equal(ranchVenueLaunch('G02',mode,{G02:build}),'../greased-pig/playtest.html?mode='+mode);
    assert.equal(ranchVenueLaunch('G02',mode),ranchVenueLaunch('G02',mode,{G02:build}));
  }
  assert.equal(ranchVenuePreview('G02').badge,'Practice');
  assert.equal(ranchVenueLaunch('G02','official'),null);
});

test('Rabbit Hunt resolves only its canonical ID and remains scenery-only',()=>{
  const rabbit=ranchVenuePreview('G03');
  assert.deepEqual(rabbit,{
    id:'G03',stationId:'rabbit-hunt',landmark:'Carrot Patch Gate',
    badge:'Preview',play:false,watch:false,note:'Carrot Patch Gate · Scenery only',
    previewHref:'../rabbit-hunt/'
  });
  const preview=new URL(rabbit.previewHref,'http://localhost/art-prototype/showcase/');
  assert.equal(preview.pathname,'/art-prototype/rabbit-hunt/');
  assert.equal(preview.search,'');
  assert.equal(ranchVenuePreview(rabbit.stationId),null);
  for(const id of [rabbit.id,rabbit.stationId]){
    assert.equal(ranchGuide([0,0],id),null);
    assert.ok(!ranchDirectory().some(row=>row.id===id));
    for(const mode of ['solo','watch','official'])
      assert.equal(ranchVenueLaunch(id,mode,{G03:'fake-release'}),null);
  }
});

const previewOrigin=process.env.RANCH_DIRECTORY_BROWSER_ORIGIN;
test('the Showcase card opens real Greased Pig scenery, bot Watch and reward-free Solo',{
  skip:previewOrigin?false:'Set RANCH_DIRECTORY_BROWSER_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const {createRequire}=await import('node:module');
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--no-sandbox','--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:570,height:320,isLandscape:true,isMobile:true,hasTouch:true});
  await page.goto(new URL('/art-prototype/showcase/',previewOrigin).href);
  const row='#catalog-rows li[data-game="G02"][data-venue="greased-pig"]';
  await page.waitForSelector(row);
  assert.equal(await page.$(row+' small'),null);
  assert.equal(await page.$$eval(row+' a',links=>links.length),3);
  await page.click('#solo');
  await page.waitForSelector('#directory:not([hidden])');
  await page.click('#catalog-preview summary');
  await Promise.all([page.waitForNavigation(),page.click(row+' a:not([data-mode])')]);
  assert.equal(new URL(page.url()).pathname,'/art-prototype/greased-pig/');
  assert.equal(new URL(page.url()).search,'');
  await page.waitForSelector('#scene[data-state="preview"] canvas[data-camera="opening"]');
  assert.match(await page.$eval('#scene-caption',node=>node.textContent),/No round or scoring yet/);
  for(const [mode,phase,seat] of [['watch','playing',/2 farmhands/],['solo','ready',/1 player/]]){
    if(mode==='watch')await page.setViewport({width:1080,height:760});
    else await page.setViewport({width:570,height:320,isLandscape:true,isMobile:true,hasTouch:true});
    await page.goto(new URL('/art-prototype/showcase/',previewOrigin).href);
    await page.click('#solo');
    await page.waitForSelector('#directory:not([hidden])');
    await page.click('#catalog-preview summary');
    await Promise.all([page.waitForNavigation(),page.click(row+' [data-mode="'+mode+'"]')]);
    const url=new URL(page.url());
    assert.equal(url.pathname,'/art-prototype/greased-pig/playtest.html');
    assert.equal(url.search,'?mode='+mode);
    await page.waitForSelector('#playtest[data-mode="'+mode+'"][data-phase="'+phase+'"]');
    assert.match(await page.$eval('#seat-label',node=>node.textContent),seat);
    assert.match(await page.$eval('#playtest-kind',node=>node.textContent),/NO RANCH REWARDS/);
  }
});


test('Showcase opens Rabbit Hunt scenery without offering an unfinished round',{
  skip:!previewOrigin,timeout:150_000
},async t=>{
  const {createRequire}=await import('node:module');
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage();
  page.setDefaultTimeout(40_000);
  // Keep software-rendered ranch frames from starving DOM interaction.
  // The directory is built before the first frame; this test checks its links.
  await page.evaluateOnNewDocument(()=>{
    if(location.pathname!=='/art-prototype/showcase/')return;
    window.requestAnimationFrame=()=>1;
    window.cancelAnimationFrame=()=>{};
  });
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isLandscape:true,isMobile:true,hasTouch:true}]){
    await page.setViewport(viewport);
    await page.goto(new URL('/art-prototype/showcase/',previewOrigin).href,{waitUntil:'domcontentloaded'});
    const row='#catalog-rows li[data-game="G03"][data-venue="rabbit-hunt"]';
    assert.equal(await page.$$eval(row,nodes=>nodes.length),1);
    assert.equal(await page.$eval(row+' small',node=>node.textContent),'Preview');
    assert.match(await page.$eval(row+' .catalog-venue-note',node=>node.textContent),/Carrot Patch Gate · Scenery only/);
    assert.equal(await page.$$eval(row+' a',links=>links.length),1);
    assert.equal(await page.$(row+' [data-mode], '+row+' button'),null);
    const href=await page.$eval(row+' a',link=>link.href);
    await page.goto(href,{waitUntil:'domcontentloaded'});
    const url=new URL(page.url());
    assert.equal(url.pathname,'/art-prototype/rabbit-hunt/');
    assert.equal(url.search,'');
    await page.waitForSelector('#scene[data-state="preview"]');
    assert.match(await page.$eval('#scene-caption',node=>node.textContent),/Examples are not playable rounds/);
    assert.equal(await page.$('button'),null);
  }
});
