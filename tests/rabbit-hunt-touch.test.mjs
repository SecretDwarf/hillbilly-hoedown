import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {bindRabbitHuntTouch} from '../dist/art-prototype/rabbit-hunt/touch-controls.mjs';

function button(){
  const node=new EventTarget(), held=new Set();
  node.setPointerCapture=id=>held.add(id);
  node.hasPointerCapture=id=>held.has(id);
  return node;
}
test('landscape touch routes the same actions and clears every stale direction on interruption',()=>{
  const doc=new EventTarget(),view=new EventTarget(),portrait=new EventTarget();
  const buttons=Object.fromEntries(['left','right','up','down','interact'].map(key=>[key,button()]));
  const actions=[];
  view.matchMedia=()=>portrait;
  const touch=bindRabbitHuntTouch({view,doc,buttons,sim:{input:(role,action)=>{
    if(action.type==='move')return [action.dx,action.dy];
    actions.push([role,action]);
  }}});
  const press=()=>buttons.right.dispatchEvent(Object.assign(new Event('pointerdown'),{button:0,pointerId:17}));
  for(const [source,type] of [[view,'blur'],[view,'pointercancel'],[doc,'visibilitychange'],[portrait,'change']]){
    press();
    assert.deepEqual(touch.tick(),[1,0]);
    source.dispatchEvent(new Event(type));
    assert.deepEqual(touch.tick(),[0,0]);
  }
  press();
  buttons.right.dispatchEvent(Object.assign(new Event('lostpointercapture'),{pointerId:17}));
  assert.deepEqual(touch.tick(),[0,0]);
  buttons.interact.dispatchEvent(new Event('click'));
  assert.deepEqual(actions,[['rabbit',{type:'interact'}]]);
  portrait.matches=true;
  press();
  buttons.interact.dispatchEvent(new Event('click'));
  assert.equal(actions.length,1);
  assert.deepEqual(touch.tick(),[0,0]);
  touch.detach();
});

const origin=process.env.RABBIT_HUNT_TOUCH_ORIGIN;
test('native landscape touch banks the same carrot as keyboard and clears on blur and rotation',{
  skip:origin?false:'Set RABBIT_HUNT_TOUCH_ORIGIN to a local dist server for Chromium',timeout:90_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[]});
  t.after(()=>browser.close());
  const page=await browser.newPage(), landscape={width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true};
  await page.setViewport(landscape);
  await page.setRequestInterception(true);
  const url=new URL('/rabbit-hunt-touch-test.html',origin).href;
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width"><style>
      button{touch-action:none;width:80px;height:75px}
    </style>${['left','right','up','down','interact'].map(key=>`<button id="${key}">${key}</button>`).join('')}
    <script type="module">
      import {bindRabbitHuntTouch} from '/art-prototype/rabbit-hunt/touch-controls.mjs';
      import {createRabbitHuntInput} from '/art-prototype/rabbit-hunt/round-input.mjs';
      const sim=createRabbitHuntInput();
      const buttons=Object.fromEntries([...document.querySelectorAll('button')].map(el=>[el.id,el]));
      const touch=bindRabbitHuntTouch({view:window,doc:document,buttons,sim});
      window.fixture={snapshot:sim.snapshot,tick:touch.tick};
    </script>`});
  });
  await page.goto(url);
  await page.waitForFunction(()=>!!window.fixture);
  const session=await page.createCDPSession();
  const tick=()=>page.evaluate(()=>window.fixture.tick());
  const snap=()=>page.evaluate(()=>window.fixture.snapshot());
  const start=async(...keys)=>{
    const points=await page.evaluate(keys=>keys.map((key,id)=>{
      const r=document.getElementById(key).getBoundingClientRect();
      return {id,x:r.left+r.width/2,y:r.top+r.height/2};
    }),keys);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
  };
  const end=()=>session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const tap=async key=>{await start(key);await end();};
  const position=async()=>(await snap()).actors.rabbit.position;
  const walk=async(key,count)=>{
    await start(key);
    for(let i=0;i<count;i++)assert.equal(await tick(),true);
    await end();
    assert.equal(await tick(),false,'touch release stops movement');
  };
  await tap('interact');
  assert.deepEqual((await snap()).held,[]);
  await start('right');
  assert.equal(await tick(),true);
  const afterBlur=await position();
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.equal(await tick(),false);
  assert.deepEqual(await position(),afterBlur);
  await end();
  await start('right');
  assert.equal(await tick(),true);
  const beforeTurn=await position();
  await page.setViewport({...landscape,width:360,height:740,isLandscape:false});
  await page.waitForFunction(()=>matchMedia('(orientation: portrait)').matches);
  assert.equal(await tick(),false);
  await page.setViewport(landscape);
  await page.waitForFunction(()=>!matchMedia('(orientation: portrait)').matches);
  assert.equal(await tick(),false);
  assert.deepEqual(await position(),beforeTurn);
  await end();

  // The interruptions above account for the first two right steps.
  await walk('right',1);
  await walk('up',7);
  await tap('interact');
  assert.deepEqual((await snap()).held,[{actorId:'rabbit',objectId:'row-carrot'}]);
  await walk('up',18);
  await walk('left',26);
  await tap('interact');
  assert.deepEqual((await snap()).banked,[{objectId:'row-carrot',position:[-4.14,-3.28]}]);
  assert.deepEqual((await snap()).held,[]);
});
