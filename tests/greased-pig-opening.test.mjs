import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {greasedPigOpeningCamera} from '../dist/art-prototype/greased-pig/opening-camera.mjs';
import {venue} from '../dist/art-prototype/greased-pig/venue.mjs';
import {projectInteractionAnchor} from '../dist/art-prototype/interface/interaction-indicators.mjs';

test('the opening camera fits the real gate mesh, entry and pig on desktop and narrow landscape',()=>{
  for(const [width,height] of [[1024,480],[546,205],[360,190]]){
    const frame=greasedPigOpeningCamera(width,height);
    const {position,mesh}=venue.landmark, data=mesh().data;
    const points=[[...venue.entry,0],[...venue.objective,.5]];
    for(let i=0;i<data.length;i+=6)points.push(position.map((n,k)=>n+data[i+k]));
    for(const point of points){
      const pixel=projectInteractionAnchor(point,frame);
      assert.ok(pixel&&pixel.x>=width*.07&&pixel.x<=width*.93);
      assert.ok(pixel.y>=height*.09&&pixel.y<=height*.91);
    }
    assert.ok(frame.entryMarker);
  }
});

const origin=process.env.GREASED_PIG_OPENING_ORIGIN;
test('the actual WebGL Preview shows its entry marker and renders both layouts from the opening camera',{
  skip:origin?false:'Set GREASED_PIG_OPENING_ORIGIN to a local dist server for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    await page.goto(new URL('/art-prototype/greased-pig/',origin).href);
    await page.waitForSelector('canvas[data-camera="opening"]');
    assert.equal(await page.$eval('#scene',n=>n.dataset.state),'preview');
    const {text,caption,inside}=await page.evaluate(()=>{
      const c=document.querySelector('#yard').getBoundingClientRect(),node=document.querySelector('#entry-marker');
      const r=node.getBoundingClientRect();
      return {text:node.textContent,caption:document.querySelector('#scene-caption strong').textContent,
        inside:!node.hidden&&r.width>0&&r.left>=c.left&&r.right<=c.right&&r.top>=c.top&&r.bottom<=c.bottom};
    });
    assert.equal(text,'Round starts here');
    assert.equal(caption,'Mud Pen Gate');
    assert.ok(inside);
    if(process.env.GREASED_PIG_OPENING_OUTPUT)await page.screenshot({path:process.env.GREASED_PIG_OPENING_OUTPUT+'-'+viewport.width+'.png'});
  }
  assert.deepEqual(errors,[]);
});

test('the playable Watch and Solo kickoffs frame the Mud Pen Gate in both layouts',{
  skip:origin?false:'Set GREASED_PIG_OPENING_ORIGIN to a local dist server for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[])]});
  t.after(()=>browser.close());
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const url=new URL('/art-prototype/greased-pig/playtest.html',origin).href;
  for(const viewport of [{width:1080,height:760},{width:570,height:320,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    for(const mode of ['watch','solo']){
      await page.goto(url);
      await page.click('#'+mode);
      if(mode==='solo'){
        await page.waitForSelector('#start:not(:disabled)');
        await page.click('#start');
      }
      await page.waitForSelector('main[data-phase="playing"] .pig-action-entry:not([hidden])',{visible:true});
      const shown=await page.$eval('.pig-action-entry',node=>{
        const r=node.getBoundingClientRect(),c=node.parentElement.getBoundingClientRect();
        return {text:node.textContent,inside:r.width>0&&r.left>=c.left&&r.right<=c.right&&r.top>=c.top&&r.bottom<=c.bottom};
      });
      assert.deepEqual(shown,{text:venue.landmark.name,inside:true});
      if(process.env.GREASED_PIG_OPENING_OUTPUT)
        await page.screenshot({path:process.env.GREASED_PIG_OPENING_OUTPUT+'-'+viewport.width+'-'+mode+'.png'});
      await page.waitForSelector('.pig-action-entry[hidden]');
    }
  }
  assert.deepEqual(errors,[]);
});
