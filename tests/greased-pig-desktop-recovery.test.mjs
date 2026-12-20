import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createGreasedPigSolo} from '../dist/art-prototype/greased-pig/solo-round.mjs';
import {greasedPigBotIntent} from '../dist/art-prototype/greased-pig/bot-intent.mjs';
import {GREASED_PIG_STEP_MS} from '../dist/art-prototype/greased-pig/movement.mjs';

async function recovery(t,origin,touch,{lifecycle=false,recorded=false,isolation=false}={}){
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport(touch?{width:570,height:320,isLandscape:true,hasTouch:true,isMobile:true}:{width:1080,height:760});
  const tap=selector=>touch?page.tap(selector):page.click(selector);
  // This only makes elapsed time and the grip pattern reproducible. All
  // actual player actions go through Chromium's native inputs and the real page.
  await page.evaluateOnNewDocument(()=>{
    const queued=[];
    let now=0;
    window.requestAnimationFrame=fn=>queued.push(fn);
    Math.random=()=>.25;
    const set=Storage.prototype.setItem;
    window.ranchWrites=[];
    Storage.prototype.setItem=function(key,value){
      if(this===localStorage&&key.startsWith('hillbilly:home'))ranchWrites.push(key);
      return set.call(this,key,value);
    };
    window.stepPresentation=(count,ms)=>{
      for(let i=0;i<count;i++){
        const active=queued.splice(0);
        now+=ms;
        for(const fn of active)fn(now);
      }
    };
  });
  const route=new URL('/art-prototype/greased-pig/playtest.html',origin).href;
  const save=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('hillbilly:home'))));
  let departure,beforeSave;
  await page.goto(route);
  const enterRecorded=async()=>{
    await page.goto(new URL('/art-prototype/homestead/?ranch-qa=greased-pig',origin).href);
    const before=await save();
    await Promise.all([page.waitForNavigation(),page.click('#travel-pig-practice')]);
    departure=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('hillbilly:home:departure:v1')));
    assert.equal(departure.venue,'greased-pig');
    return before;
  };
  if(recorded)beforeSave=await enterRecorded();
  else if(lifecycle){
    await Promise.all([page.waitForNavigation(),page.click('#practice-from-home')]);
    beforeSave=await save();
    await Promise.all([page.waitForNavigation(),page.click('#travel-pig-practice')]);
    departure=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('hillbilly:home:departure:v1')));
    assert.equal(departure.venue,'greased-pig');
    assert.equal(new URL(page.url()).searchParams.get('departure'),departure.id);
    assert.ok([departure.pose.x,departure.pose.y,departure.pose.angle].every(Number.isFinite));
  }
  const advance=(count=1)=>page.evaluate((n,ms)=>stepPresentation(n,ms),count,GREASED_PIG_STEP_MS);
  const cue=()=>page.$eval('.pig-action-cue',n=>n.textContent);
  const resultHidden=()=>page.$eval('.pig-round-result',n=>n.hidden);
  async function startSolo(){
    await tap('#solo');
    await advance(40);
    await tap('#start');
  }
  if(isolation){
    // Try Watch and Cancel from a properly armed Home departure, not just
    // the standalone page with an empty session marker.
    await page.click('#watch');
    for(let n=0;n<20&&await page.$eval('main',el=>el.dataset.phase)!=='result';n++)
      await advance(12);
    assert.match(await page.$eval('[data-field="title"]',n=>n.textContent),/farmhand caught the pig!/);
    assert.deepEqual(await save(),beforeSave);
    assert.deepEqual(await page.evaluate(()=>ranchWrites),[]);
    assert.deepEqual(await enterRecorded(),beforeSave);
    await startSolo();
    await advance(12);
    await page.click('#leave');
    assert.equal(await page.$eval('main',el=>el.dataset.phase),'cancelled');
    assert.ok(await resultHidden());
    assert.deepEqual(await save(),beforeSave);
    assert.deepEqual(await page.evaluate(()=>ranchWrites),[]);
    await Promise.all([page.waitForNavigation(),page.click('#return a')]);
    await page.waitForSelector('canvas[data-arrival="captured"]');
    assert.deepEqual(await save(),beforeSave);
    assert.deepEqual(await enterRecorded(),beforeSave);
  }
  await startSolo();
  assert.equal(await page.$eval('main',n=>n.dataset.humanSeat),'human');
  await advance();
  const roundId=await page.$eval('main',node=>node.dataset.roundId);
  async function controlsFit(){
    assert.ok(await page.$$eval('.pig-action-controls button',buttons=>buttons.every(button=>{
      const r=button.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        document.elementFromPoint(x,y)===button;
    })));
  }
  if(touch)await controlsFit();
  const cdp=touch?await page.createCDPSession():null;
  const keyNames=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  let held=new Set();
  async function move(direction){
    const [x,y]=direction;
    const wanted=new Set([x<0?'ArrowLeft':x>0?'ArrowRight':null,y<0?'ArrowUp':y>0?'ArrowDown':null].filter(Boolean));
    if(touch){
      if(wanted.size===held.size&&[...wanted].every(key=>held.has(key)))return;
      if(held.size)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      if(wanted.size){
        const touchPoints=await page.evaluate(keys=>keys.map((key,i)=>{
          const button=document.querySelector('.pig-control-'+key.slice(5).toLowerCase());
          const r=button.getBoundingClientRect();
          return {id:i+1,x:r.left+r.width/2,y:r.top+r.height/2};
        }),[...wanted]);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
      }
      held=wanted;
      return;
    }
    for(const key of keyNames){
      if(held.has(key)&&!wanted.has(key))await page.keyboard.up(key);
      if(!held.has(key)&&wanted.has(key))await page.keyboard.down(key);
    }
    held=wanted;
  }
  async function playToCatch(){
    const reference=createGreasedPigSolo({random:()=>.25});
    let grabs=0,shifted=false,missAt=-1, chaseAfterMiss=0;
    for(let i=0;i<160&&!reference.snapshot().result;i++){
      const live=reference.snapshot();
      const intent=greasedPigBotIntent(live,'human');
      if(missAt<0&&live.lastSlip?.role==='human'){
        assert.match(await cue(),/slipped free/);
        assert.ok(await resultHidden());
        if(touch)await controlsFit();
        assert.deepEqual(live.catchLedger,[]);
        missAt=i;
      }
      const letPigRun=missAt>=0&&i<missAt+8;
      if(!letPigRun&&intent?.kind==='grab'&&reference.input('human',intent)){
        if(touch){await move([0,0]);await tap('.pig-control-grab');}
        else await page.keyboard.press('Space');
        grabs++;
      }
      if(intent?.kind==='shift'&&!(grabs===1&&shifted)&&reference.input('human',intent)){
        assert.equal(await cue(),'Shift '+intent.side);
        if(touch){await move([0,0]);await tap(intent.side==='left'?'.pig-control-shiftLeft':'.pig-control-shiftRight');}
        else await page.keyboard.press(intent.side==='left'?'Digit1':'Digit3');
        shifted=true;
      }
      const direction=!letPigRun&&intent?.kind==='move'?intent.direction.map(Math.sign):[0,0];
      if(missAt>=0&&grabs===1&&direction.some(Boolean))chaseAfterMiss++;
      await move(direction);
      reference.move({human:direction});
      await advance();
    }
    await move([0,0]);
    assert.ok(missAt>=0&&chaseAfterMiss>0);
    assert.equal(grabs,2);
    assert.deepEqual(reference.snapshot().result.scores,{human:1,farmhand:0});
    assert.equal(await page.$eval('main',n=>n.dataset.phase),'result');
    assert.equal(await page.$eval('[data-field="title"]',n=>n.textContent),'Player caught the pig!');
    assert.equal(await page.$eval('[data-field="score"]',n=>n.textContent),'Player: 1 · Farmhand: 0');
  }
  await playToCatch();
  if(recorded){
    assert.equal(await page.$eval('#trial-status',n=>n.textContent),'Catch recorded in the ranch ledger.');
    const saved=await save();
    const key='hillbilly:home-greased-pig-result:v1';
    assert.deepEqual(JSON.parse(saved[key]),{version:1,activity:'G02',roundId,catches:1});
    const {[key]:receipt,...others}=saved;
    assert.deepEqual(others,beforeSave);
    await advance(10);
    assert.deepEqual(await save(),saved);
    if(isolation){
      assert.deepEqual(await page.evaluate(()=>ranchWrites),[key]);
      await page.click('#replay');
      assert.notEqual(await page.$eval('main',node=>node.dataset.roundId),roundId);
      assert.ok(await resultHidden());
      await advance();
      await playToCatch();
      assert.deepEqual(await page.evaluate(()=>ranchWrites),[key]);
      assert.deepEqual(await save(),saved);
    }
    await Promise.all([page.waitForNavigation(),page.click('#return a')]);
    await page.waitForSelector('canvas[data-arrival="captured"]');
    assert.equal(new URL(page.url()).searchParams.get('returnTrip'),departure.id);
    async function checkRecordedHome(){
      const entries=await page.$$eval('#plain-results li',rows=>rows.map(row=>row.textContent));
      assert.deepEqual(entries.filter(row=>row.startsWith('Greased Pig:')),['Greased Pig: 1 confirmed catch.']);
      assert.deepEqual(await save(),saved);
      assert.deepEqual(await page.evaluate(()=>ranchWrites),[]);
      assert.equal(await page.evaluate(()=>sessionStorage.getItem('hillbilly:home:departure:v1')),null);
    }
    await checkRecordedHome();
    for(let refresh=0;refresh<2;refresh++){
      await page.reload();
      await page.waitForSelector('canvas[data-arrival="noticeboard"]');
      await checkRecordedHome();
    }
  }
  if(lifecycle){
    await page.click('#replay');
    assert.equal(await page.$eval('main',node=>node.dataset.phase),'playing');
    assert.notEqual(await page.$eval('main',node=>node.dataset.roundId),roundId);
    assert.equal(await page.$eval('#round-clock',node=>node.textContent),'30 s');
    assert.ok(await resultHidden());
    assert.equal(await page.$eval('[data-field="score"]',node=>node.textContent),'');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('hillbilly:home:departure:v1'))),departure);
    // Move during the replay before cancelling; no result is submitted.
    await page.keyboard.down('ArrowLeft');
    await advance(4);
    await page.keyboard.up('ArrowLeft');
    await page.click('#leave');
    assert.equal(await page.$eval('main',node=>node.dataset.phase),'cancelled');
    assert.ok(await resultHidden());
    const link='#return a';
    assert.equal(await page.$eval(link,node=>node.textContent),'Return to ranch');
    await Promise.all([page.waitForNavigation(),page.click(link)]);
    await page.waitForSelector('canvas[data-arrival="captured"]');
    assert.equal(new URL(page.url()).searchParams.get('returnTrip'),departure.id);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('hillbilly:home:departure:v1')),null);
    assert.deepEqual(await save(),beforeSave);
    await page.reload();
    await page.waitForSelector('canvas[data-arrival="noticeboard"]');
    assert.deepEqual(await save(),beforeSave);
  }
  assert.deepEqual(errors,[]);
}

for(const [device,touch,origin] of [
  ['Desktop',false,process.env.GREASED_PIG_DESKTOP_ORIGIN],
  ['Narrow-landscape touch',true,process.env.GREASED_PIG_NARROW_RECOVERY_ORIGIN]
]){
  test(device+' playtest chases, slips on an early hold, and retries to earn a real catch',{
    skip:origin?false:'Set the Greased Pig recovery origin for Chromium',timeout:90_000
  },t=>recovery(t,origin,touch));
}

const lifecycleOrigin=process.env.GREASED_PIG_LIFECYCLE_ORIGIN;
test('the real practice trip returns to the captured ranch station after replay and active cancellation',{
  skip:lifecycleOrigin?false:'Set GREASED_PIG_LIFECYCLE_ORIGIN for Chromium',timeout:90_000
},t=>recovery(t,lifecycleOrigin,false,{lifecycle:true}));

const recordedOrigin=process.env.GREASED_PIG_RECORDED_ORIGIN;
test('a Home-armed G02 result returns to the ranch and survives refresh exactly once',{
  skip:recordedOrigin?false:'Set GREASED_PIG_RECORDED_ORIGIN for Chromium',timeout:90_000
},t=>recovery(t,recordedOrigin,false,{recorded:true}));

const isolationOrigin=process.env.GREASED_PIG_ISOLATION_ORIGIN;
test('Watch, cancel, duplicate ticks and a complete replay leave the recorded ranch save unchanged',{
  skip:isolationOrigin?false:'Set GREASED_PIG_ISOLATION_ORIGIN for Chromium',timeout:90_000
},t=>recovery(t,isolationOrigin,false,{recorded:true,isolation:true}));
