import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {greasedPigResultText,mountGreasedPigResult} from '../dist/art-prototype/greased-pig/result-view.mjs';
import {createGreasedPigRound} from '../dist/art-prototype/greased-pig/round-model.mjs';

function completed(role){
  const round=createGreasedPigRound({random:()=>.25});
  for(let i=0;i<240;i++){
    const {positions,pig}=round.snapshot(),delta=pig.map((n,j)=>n-positions[role][j]);
    const distance=Math.hypot(...delta);
    if(distance<=(role==='human'?.75:.34))break;
    round.move({[role]:delta.map(n=>n/distance)});
  }
  if(!round.input(role,{kind:'grab'}))throw Error('Did not reach the pig');
  const cue=round.snapshot().grip.showAt;
  while(round.snapshot().now<cue)round.move();
  if(!round.input(role,{kind:'shift',side:'left'})||!round.input(role,{kind:'shift',side:'left'}))
    throw Error('Could not confirm the real grip');
  return round.snapshot().result;
}

test('result card displays totals and reasons from real terminal objects, not live state',()=>{
  const round=createGreasedPigRound();
  assert.equal(greasedPigResultText(round.snapshot().result),null);
  assert.equal(greasedPigResultText({carrier:'human',clicks:9,scores:{human:9,farmhand:0}}),null);
  assert.deepEqual(greasedPigResultText(completed('human')),{
    title:'Player caught the pig!',reason:'A full grip was confirmed.',score:'Player: 1 · Farmhand: 0'
  });
  assert.deepEqual(greasedPigResultText(completed('farmhand')),{
    title:'Farmhand caught the pig!',reason:'A full grip was confirmed.',score:'Player: 0 · Farmhand: 1'
  });
  while(!round.snapshot().result)round.move();
  assert.deepEqual(greasedPigResultText(round.snapshot().result),{
    title:'Time ran out',reason:'No winner before the timer expired.',score:'Player: 0 · Farmhand: 0'
  });
});

test('result card starts hidden, updates one status region, then clears between rounds',()=>{
  function element(tag){
    return {tag,children:[],dataset:{},attributes:{},textContent:'',
      append(el){this.children.push(el);},setAttribute(name,value){this.attributes[name]=value;}};
  }
  const host=Object.assign(element('main'),{ownerDocument:{createElement:element}});
  const render=mountGreasedPigResult(host),[card]=host.children;
  assert.equal(card.hidden,true);
  assert.equal(card.attributes.role,'status');
  const terminal=completed('human');
  render(terminal);render(terminal);
  assert.equal(card.hidden,false);
  assert.equal(host.children.length,1);
  assert.deepEqual(card.children.map(el=>el.textContent),
    ['Player caught the pig!','A full grip was confirmed.','Player: 1 · Farmhand: 0']);
  render(null);
  assert.equal(card.hidden,true);
  assert.ok(card.children.every(el=>!el.textContent));
});

const origin=process.env.GREASED_PIG_RESULT_ORIGIN;
test('result component paints genuine catch and timeout on desktop and phone landscape',{
  skip:origin?false:'Set GREASED_PIG_RESULT_ORIGIN to a local dist server for Chromium',timeout:60_000
},async t=>{
  const puppeteer=createRequire(import.meta.url)('puppeteer-core');
  const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.env.CHROMIUM_PATH?.startsWith('/tmp/')?['--no-sandbox']:[]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const url=new URL('/greased-pig-result-test.html',origin).href;
  await page.setRequestInterception(true);
  page.on('request',request=>{
    if(request.url()!==url)return request.continue();
    return request.respond({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width">
      <link rel="stylesheet" href="/art-prototype/greased-pig/preview.css"><main></main><script type="module">
      import {mountGreasedPigResult} from '/art-prototype/greased-pig/result-view.mjs';
      import {createGreasedPigRound} from '/art-prototype/greased-pig/round-model.mjs';
      ${completed.toString()}
      const render=mountGreasedPigResult(document.querySelector('main'));
      window.run=(mode)=>{
        if(mode==='catch')return render(completed('human'));
        const round=createGreasedPigRound();
        while(!round.snapshot().result)round.move();
        render(round.snapshot().result);
      };
      </script>`});
  });
  for(const viewport of [{width:1024,height:700},{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true}]){
    await page.setViewport(viewport);
    await page.goto(url);
    await page.waitForFunction(()=>!!window.run);
    assert.equal(await page.$eval('[role=status]',node=>node.hidden),true);
    for(const [mode,title,tally] of [['catch','Player caught the pig!','Player: 1 · Farmhand: 0'],
      ['timeout','Time ran out','Player: 0 · Farmhand: 0']]){
      await page.evaluate(mode=>window.run(mode),mode);
      await page.waitForSelector('[role=status]',{visible:true});
      const rendered=await page.$eval('[role=status]',node=>({
        title:node.querySelector('h2').textContent,tally:node.querySelector('[data-field=score]').textContent,
        reason:node.querySelector('[data-field=reason]').textContent,
        fits:node.scrollWidth<=node.clientWidth&&node.getBoundingClientRect().bottom<=innerHeight
      }));
      assert.equal(rendered.title,title);
      assert.equal(rendered.tally,tally);
      assert.match(rendered.reason,mode==='catch'?/full grip/:/timer expired/);
      assert.ok(rendered.fits);
    }
  }
});
