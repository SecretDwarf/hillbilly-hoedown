import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createGreasedPigRound} from '../dist/art-prototype/greased-pig/round-model.mjs';
import {greasedPigResultCamera} from '../dist/art-prototype/greased-pig/result-camera.mjs';
import {projectInteractionAnchor} from '../dist/art-prototype/interface/interaction-indicators.mjs';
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

test('result camera frames the pig and the recorded winner without changing the round',()=>{
  for(const mode of ['catch','miss']){
    const {live,done,round}=resolve(mode);
    for(const [width,height] of [[1080,760],[570,320],[300,204]]){
      assert.equal(greasedPigResultCamera(live,width,height),null);
      const camera=greasedPigResultCamera(done,width,height);
      const subjects=[[...done.pig,.035],[...done.pig,1.15]];
      if(done.result.winner)subjects.push([...done.positions[done.result.winner],1.7]);
      for(const point of subjects){
        const at=projectInteractionAnchor(point,camera);
        assert.ok(at&&at.x>width*.15&&at.x<width*.85&&at.y>height*.15&&at.y<height*.85);
      }
      assert.deepEqual(round.snapshot(),done);
    }
  }
});

const origin=process.env.GREASED_PIG_ART_ORIGIN;
test('WebGL catch and timeout agree across normal, Skip and both still-camera preferences',{
  skip:origin?false:'Set GREASED_PIG_ART_ORIGIN for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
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
      window.transition=({mode,still})=>{
        localStorage.setItem('hillbilly:showcase:still-camera',still?'1':'0');
        const spawn=JSON.stringify(createGreasedPigRound({random:()=>.25}).snapshot());
        const {live,done,round}=resolve(mode), before=JSON.stringify(round.snapshot());
        const canvas=document.querySelector('canvas'), skip=document.querySelector('.pig-action-skip');
        const marker=document.querySelector('.pig-action-target'), cue=document.querySelector('.pig-action-cue');
        stage.render(live);
        stage.render(done);
        const skipped=!skip.hidden;
        const animation=canvas.getAnimations().length;
        if(skipped){skip.focus();skip.click();}
        const sameState=JSON.stringify(round.snapshot())===before;
        const sameSpawn=JSON.stringify(createGreasedPigRound({random:()=>.25}).snapshot())===spawn;
        return {skipped,animation,sameState,sameSpawn,hidden:skip.hidden,
          remainingAnimations:canvas.getAnimations().length,
          result:[canvas.dataset.pigPose,canvas.dataset.camera,marker.textContent,marker.style.left,marker.style.top,cue.textContent]};
      };
      window.show=mode=>{
        const {done,round}=resolve(mode),before=JSON.stringify(done);
        stage.render(done);stage.render(done);
        return before===JSON.stringify(round.snapshot());
      };
      </script>`});
  });
  await page.goto(url);
  await page.waitForFunction(()=>!!window.show);
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    await page.waitForFunction(width=>window.innerWidth===width,{},viewport.width);
    for(const [mode,outcome,pose,border] of [['catch','caught','held','solid'],['miss','missed','loose','dashed']]){
      assert.ok(await page.evaluate(mode=>show(mode),mode));
      await page.waitForSelector(`.pig-action-target[data-outcome="${outcome}"]`,{visible:true});
      assert.equal(await page.$eval('canvas',canvas=>canvas.dataset.pigPose),pose);
      assert.equal(await page.$eval('canvas',canvas=>canvas.dataset.camera),'result');
      assert.ok(await page.$eval('.pig-action-target',node=>{
        const a=node.getBoundingClientRect(),b=node.parentElement.getBoundingClientRect();
        return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom;
      }));
      if(process.env.GREASED_PIG_SHOT_DIR)
        await page.screenshot({path:process.env.GREASED_PIG_SHOT_DIR+'/g02-result-'+viewport.width+'-'+mode+'.png'});
      assert.equal(await page.$eval('.pig-action-target',node=>getComputedStyle(node).borderTopStyle),border);
    }
    for(const mode of ['catch','miss']){
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      const normal=await page.evaluate(mode=>transition({mode,still:false}),mode);
      const saved=await page.evaluate(mode=>transition({mode,still:true}),mode);
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      const system=await page.evaluate(mode=>transition({mode,still:false}),mode);
      assert.equal(normal.skipped,true);
      assert.equal(normal.animation,1);
      for(const still of [saved,system]){
        assert.equal(still.skipped,false);
        assert.equal(still.animation,0);
        assert.deepEqual(still.result,normal.result);
      }
      for(const path of [normal,saved,system]){
        assert.ok(path.hidden&&path.sameState&&path.sameSpawn);
        assert.equal(path.remainingAnimations,0);
      }
    }
  }
});
