import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {rabbitHuntActionFrame} from '../dist/art-prototype/rabbit-hunt/action-view.mjs';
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
      const buttons=[...panel.querySelectorAll('button')];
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
