import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {bindGreasedPigTouch} from '../dist/art-prototype/greased-pig/touch-controls.mjs';

function button(){
  const node=new EventTarget(), held=new Set();
  node.setPointerCapture=id=>held.add(id);
  node.hasPointerCapture=id=>held.has(id);
  return node;
}
test('landscape touch routes the same actions and clears every stale direction on interruption',()=>{
  const doc=new EventTarget(),view=new EventTarget(),portrait=new EventTarget();
  const buttons=Object.fromEntries(['left','right','up','down','grab','shiftLeft','shiftRight'].map(key=>[key,button()]));
  const actions=[];
  view.matchMedia=()=>portrait;
  const touch=bindGreasedPigTouch({view,doc,buttons,sim:{move:({human})=>human,input:(role,action)=>actions.push([role,action])}});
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
  buttons.grab.dispatchEvent(new Event('click'));
  buttons.shiftLeft.dispatchEvent(new Event('click'));
  buttons.shiftRight.dispatchEvent(new Event('click'));
  assert.deepEqual(actions,[['human',{kind:'grab'}],['human',{kind:'shift',side:'left'}],['human',{kind:'shift',side:'right'}]]);
  portrait.matches=true;
  press();
  buttons.grab.dispatchEvent(new Event('click'));
  assert.equal(actions.length,3);
  assert.deepEqual(touch.tick(),[0,0]);
  touch.detach();
});

const origin=process.env.GREASED_PIG_TOUCH_ORIGIN;
test('native landscape touch completes the real moving-pig keyboard fixture and clears on blur and rotation',{
  skip:origin?false:'Set GREASED_PIG_TOUCH_ORIGIN to a local dist server for Chromium',timeout:90_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[]});
  t.after(()=>browser.close());
  const page=await browser.newPage(), landscape={width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true};
  await page.setViewport(landscape);
  await page.setRequestInterception(true);
  const url=new URL('/greased-pig-touch-test.html',origin).href;
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width"><style>
      button{touch-action:none;width:80px;height:75px}
    </style>${['left','right','up','down','grab','shiftLeft','shiftRight'].map(key=>`<button id="${key}">${key}</button>`).join('')}
    <script type="module">
      import {bindGreasedPigTouch} from '/art-prototype/greased-pig/touch-controls.mjs';
      import {createGreasedPigInput} from '/art-prototype/greased-pig/round-input.mjs';
      const rolls=[.25,.75],sim=createGreasedPigInput({random:()=>rolls.shift()??.25});
      const buttons=Object.fromEntries([...document.querySelectorAll('button')].map(el=>[el.id,el]));
      const touch=bindGreasedPigTouch({view:window,doc:document,buttons,sim});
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
  const initial=(await snap()).positions.human;
  await start('down');
  const moved=(await tick()).positions.human;
  assert.notDeepEqual(moved,initial);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.deepEqual((await tick()).positions.human,moved);
  await end();
  await start('down');
  const beforeTurn=(await tick()).positions.human;
  assert.notDeepEqual(beforeTurn,moved);
  await page.setViewport({...landscape,width:360,height:740,isLandscape:false});
  await page.waitForFunction(()=>matchMedia('(orientation: portrait)').matches);
  assert.deepEqual((await tick()).positions.human,beforeTurn);
  await page.setViewport(landscape);
  await page.waitForFunction(()=>!matchMedia('(orientation: portrait)').matches);
  assert.deepEqual((await tick()).positions.human,beforeTurn);
  await end();

  for(let i=0;i<240;i++){
    const {positions:{human},pig}=await snap(), [x,y]=pig.map((p,j)=>p-human[j]);
    if(Math.hypot(x,y)<=.75)break;
    const controls=[Math.abs(x)>.14&&(x<0?'left':'right'),Math.abs(y)>.14&&(y<0?'up':'down')].filter(Boolean);
    await start(...controls);
    await tick();
    await end();
  }
  await tap('grab');
  assert.equal((await snap()).carrier,'human');
  assert.deepEqual((await snap()).catchLedger,[]);
  await page.evaluate(()=>{while(fixture.snapshot().now<fixture.snapshot().grip.showAt)fixture.tick();});
  await tap('shiftLeft');
  assert.equal((await snap()).grip.index,1);
  await tap('shiftRight');
  const {now,catchLedger}=await snap();
  assert.deepEqual(catchLedger,[{kind:'catch',role:'human',at:now}]);
});
