import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {rabbitHuntActionFrame,rabbitHuntResultFrame} from '../dist/art-prototype/rabbit-hunt/action-view.mjs';
import {createRabbitHuntWatch} from '../dist/art-prototype/rabbit-hunt/watch-round.mjs';
import {projectInteractionAnchor} from '../dist/art-prototype/interface/interaction-indicators.mjs';

test('live camera follows the same carrot into cover and through a legal tag',()=>{
  const watch=createRabbitHuntWatch({scenario:'recovery'});
  const states=new Set(),locations=new Set();
  let bank;
  for(let i=0;i<90;i++){
    const state=watch.step();
    const frame=rabbitHuntActionFrame(state,405,300);
    if(state.result){assert.equal(frame,null);bank=state.result;break;}
    assert.ok(frame?.marker);
    assert.ok(frame.marker.x>47&&frame.marker.x<358&&frame.marker.y>28&&frame.marker.y<300);
    for(const {position} of Object.values(state.actors))
      assert.ok(projectInteractionAnchor([...position,1.2],frame),'both players stay in frame');
    states.add(frame.stateName);
    if(frame.stateName==='carried'&&!states.has('loose'))locations.add(frame.carrot.slice(0,2).join(','));
    if(frame.stateName==='loose'){
      assert.equal(state.loose[0].id,'row-carrot');
      assert.equal(state.banked.length,0);
      assert.deepEqual(frame.carrot.slice(0,2),state.loose[0].position);
    }
  }
  assert.deepEqual([...states],['row','carried','loose']);
  assert.ok(locations.size>=3,'rabbit moves through the beds carrying before farmer intercepts');
  assert.equal(bank.scores.rabbit,1);
});

test('result camera shows the actual deposit or timeout carrot, without touching the round',()=>{
  for(const [options,expected] of [[{},'completed'],[{scenario:'recovery',durationMs:2000},'timeout'],[{durationMs:100},'timeout']]){
    const watch=createRabbitHuntWatch(options);
    assert.equal(rabbitHuntResultFrame(watch.snapshot(),400,300),null);
    let state;
    do{state=watch.step();}while(!state.result);
    assert.equal(state.result.status,expected);
    const before=structuredClone(state);
    const recorded=state.banked[0]??state.loose[0]??state.row[0];
    assert.ok(recorded);
    for(const [width,height] of [[1050,740],[405,300]]){
      const frame=rabbitHuntResultFrame(state,width,height);
      assert.deepEqual(frame.carrot.slice(0,2),recorded.position);
      assert.deepEqual(frame.target.slice(0,2),recorded.position);
      assert.ok(frame.marker.x>width*.3&&frame.marker.x<width*.7&&frame.marker.y>height*.22);
    }
    assert.deepEqual(watch.snapshot(),before);
  }
});

const origin=process.env.RABBIT_HUNT_ACTION_ORIGIN;
test('Chromium landscape keeps live carrot and touch rail visible through pickup, carry, and interception',{
  skip:!origin,timeout:60_000
},async t=>{
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewport({width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true});
  await page.goto(new URL('/art-prototype/rabbit-hunt/',origin).href);
  await page.evaluate(async()=>{
    const path='/art-prototype/rabbit-hunt/';
    const meta=document.querySelector('meta[name=viewport]');
    meta.content='width=device-width, initial-scale=1';
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=path+'action.css';
    document.head.append(link);
    await new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=reject;});
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:6px;display:block;max-width:none;margin:0;padding:0';
    document.body.replaceChildren(host);
    const {mountRabbitHuntAction}=await import(path+'action-view.mjs');
    const {createRabbitHuntWatch}=await import(path+'watch-round.mjs');
    const {createRabbitHuntStandardRound}=await import(path+'round-model.mjs');
    const {bindRabbitHuntTouch}=await import(path+'touch-controls.mjs');
    const watch=createRabbitHuntWatch({scenario:'recovery'}),round=createRabbitHuntStandardRound();
    const view=mountRabbitHuntAction(host);
    bindRabbitHuntTouch({view:window,doc:document,buttons:view.buttons,sim:{
      input(role,action){const accepted=round.input(role,action);view.render(round.snapshot());return accepted;}
    }});
    view.render(round.snapshot());
    window.probe={
      step(){
        watch.step();round.advance(100);
        let takes=false;
        for(const {role,action} of watch.lastActions()){
          if(action.type==='take'){takes=true;continue;}
          if(!round.input(role,action))throw Error('Recorded legal action was rejected');
        }
        view.render(round.snapshot());
        return takes;
      },
      snapshot:round.snapshot
    };
  });
  const stages=new Set();
  for(let i=0;i<22;i++){
    if(await page.evaluate(()=>probe.step()))await page.tap('.rabbit-action-interact');
    const proof=await page.evaluate(()=>{
      const panel=document.querySelector('.rabbit-action');
      const marker=panel.querySelector('.rabbit-action-marker'),canvas=panel.querySelector('canvas');
      const within=(r,b)=>r.left>=b.left&&r.right<=b.right&&r.top>=b.top&&r.bottom<=b.bottom;
      const buttons=[...panel.querySelectorAll('.rabbit-action-controls button')];
      return {state:panel.dataset.target,marker:!marker.hidden&&within(marker.getBoundingClientRect(),canvas.getBoundingClientRect()),
        controls:buttons.length===5&&buttons.every(b=>{
          const r=b.getBoundingClientRect();
          return !b.disabled&&r.height>=44&&r.width>=44&&within(r,{left:0,top:0,right:innerWidth,bottom:innerHeight})&&
            !document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('canvas');
        }),webgl:canvas.getContext('webgl').getError(),round:probe.snapshot()};
    });
    assert.ok(proof.marker,`carrot marker at step ${i+1}`);
    assert.ok(proof.controls,`controls at step ${i+1}`);
    assert.equal(proof.webgl,0);
    assert.equal(proof.round.banked.length,0);
    if(proof.state==='loose')assert.equal(proof.round.loose[0].id,'row-carrot');
    stages.add(proof.state);
  }
  assert.deepEqual([...stages],['row','carried','loose']);
  assert.deepEqual(errors,[]);
});


test('Chromium shows the real bank and the dropped carrot in the result shot on both layouts',{
  skip:!origin,timeout:60_000
},async t=>{
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage();
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    await page.goto(new URL('/art-prototype/rabbit-hunt/',origin).href);
    const results=await page.evaluate(async()=>{
      const path='/art-prototype/rabbit-hunt/';
      const link=document.createElement('link');
      link.rel='stylesheet';link.href=path+'action.css';document.head.append(link);
      await new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=reject;});
      const host=document.createElement('main');
      host.style.cssText='position:fixed;inset:6px;display:block;max-width:none;margin:0;padding:0';
      document.body.replaceChildren(host);
      const {mountRabbitHuntAction,rabbitHuntResultFrame}=await import(path+'action-view.mjs');
      const {createRabbitHuntWatch}=await import(path+'watch-round.mjs');
      const view=mountRabbitHuntAction(host);
      return [{},{scenario:'recovery',durationMs:2000}].map(options=>{
        const watch=createRabbitHuntWatch(options);
        let state;
        do{state=watch.step();}while(!state.result);
        view.render(state);
        const panel=host.firstElementChild,canvas=panel.querySelector('canvas');
        const marker=panel.querySelector('.rabbit-action-marker'),cue=panel.querySelector('[role="status"]');
        const r=marker.getBoundingClientRect(),b=canvas.getBoundingClientRect();
        const frame=rabbitHuntResultFrame(state,canvas.clientWidth,canvas.clientHeight);
        return {status:state.result.status,shot:canvas.dataset.camera,kind:panel.dataset.target,label:cue.textContent,
          score:state.result.scores.rabbit,carrot:frame.carrot.slice(0,2),expected:(state.banked[0]??state.loose[0]).position,
          inside:!marker.hidden&&r.top>=b.top&&r.bottom<=b.bottom&&r.left>=b.left&&r.right<=b.right&&b.bottom<=innerHeight,
          disabled:[...panel.querySelectorAll('.rabbit-action-controls button')].every(button=>button.disabled),
          error:canvas.getContext('webgl').getError()};
      });
    });
    assert.deepEqual(results.map(r=>[r.status,r.kind,r.score]),[['completed','banked',1],['timeout','missed',0]]);
    assert.match(results[0].label,/stashed at burrow/);
    assert.match(results[1].label,/carrot dropped/);
    assert.notDeepEqual(results[0].carrot,results[1].carrot);
    for(const r of results){
      assert.deepEqual(r.carrot,r.expected);
      assert.equal(r.shot,'result');
      assert.ok(r.inside&&r.disabled);
      assert.equal(r.error,0);
    }
  }
});


test('Chromium Skip and still-camera paths retain the same result and replay spawn',{
  skip:!origin,timeout:60_000
},async t=>{
  const browser=await createRequire(import.meta.url)('puppeteer-core').launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.setViewport({width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true});
  await page.goto(new URL('/art-prototype/rabbit-hunt/',origin).href);
  await page.evaluate(async()=>{
    const path='/art-prototype/rabbit-hunt/';
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:6px;display:block;max-width:none;margin:0;padding:0';
    document.body.replaceChildren(host);
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=path+'action.css';document.head.append(link);
    await new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=reject;});
    const {mountRabbitHuntAction}=await import(path+'action-view.mjs');
    const {createRabbitHuntWatch}=await import(path+'watch-round.mjs');
    const {saveStillCamera}=await import('/art-prototype/showcase/access-preferences.mjs');
    const view=mountRabbitHuntAction(host);
    let round;
    window.motionProbe={
      play(saved){
        saveStillCamera(saved);
        round=createRabbitHuntWatch({scenario:'recovery'});
        view.render(round.snapshot());
        let frame;
        do{frame=round.step();}while(!frame.result);
        view.render(frame);
        for(const animation of host.querySelector('canvas').getAnimations())animation.pause();
      },
      state(){
        const panel=host.firstElementChild,canvas=panel.querySelector('canvas'),cue=panel.querySelector('[role=status]');
        return {data:round.snapshot(),label:cue.textContent,shot:canvas.dataset.camera,target:panel.dataset.target};
      },
      replay(){
        round=createRabbitHuntWatch({scenario:'recovery'});
        view.render(round.snapshot());
        return this.state();
      }
    };
  });
  await page.evaluate(()=>motionProbe.play(false));
  const rendered=await page.evaluate(()=>motionProbe.state());
  await page.waitForSelector('.rabbit-action-skip',{visible:true});
  assert.equal(await page.$eval('canvas',el=>el.getAnimations().length),1);
  // Check the keyboard-operable Skip button, not equivalent programmatic cancellation.
  await page.focus('.rabbit-action-skip');
  await page.keyboard.press('Enter');
  assert.equal(await page.$eval('.rabbit-action-skip',el=>el.hidden),true);
  assert.equal(await page.$eval('[role=status]',el=>document.activeElement===el),true);
  assert.equal(await page.$eval('canvas',el=>el.getAnimations().length),0);
  assert.deepEqual(await page.evaluate(()=>motionProbe.state()),rendered);
  const spawn=await page.evaluate(()=>motionProbe.replay());
  for(const [saved,media] of [[true,'no-preference'],[false,'reduce']]){
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:media}]);
    await page.evaluate(value=>motionProbe.play(value),saved);
    assert.equal(await page.$eval('.rabbit-action-skip',el=>el.hidden),true);
    assert.equal(await page.$eval('canvas',el=>el.getAnimations().length),0);
    assert.deepEqual(await page.evaluate(()=>motionProbe.state()),rendered);
    assert.deepEqual(await page.evaluate(()=>motionProbe.replay()),spawn);
  }
});
