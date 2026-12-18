import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {attachAssetTour,TOUR_STOPS,tourTarget} from '../dist/art-prototype/lobby/asset-tour.mjs';

test('tour uses exactly fourteen existing preview controls with explicit first and last stops',()=>{
 assert.equal(TOUR_STOPS.length,14);
 assert.equal(new Set(TOUR_STOPS.map(s=>s.id)).size,14);
 assert.equal(tourTarget(-1,'next'),0);
 assert.equal(tourTarget(0,'previous'),null);
 assert.equal(tourTarget(13,'next'),null);
 assert.equal(tourTarget(0,'awards'),13);
 assert.equal(tourTarget(0,'unknown'),null);
 const html=readFileSync(new URL('../dist/art-prototype/lobby/index.html',import.meta.url),'utf8');
 for(const {button,condition} of TOUR_STOPS){
  assert.ok(html.includes('id="'+button+'"'));
  if(condition)assert.ok(html.includes('id="'+condition+'"'));
 }
 assert.match(html,/state=\{\.\.\.state,position:\[\.\.\.where\.position\],angle:where\.angle,message:/);
});
class Element extends EventTarget{
 options=[];value='';disabled=false;hidden=false;textContent='';
 ownerDocument={createElement:()=>new Element()};
 append(o){this.options.push(o);}
 replaceChildren(...options){this.options=options;}
 cloneNode(){return Object.assign(new Element(),{value:this.value,textContent:this.textContent});}
}
test('tour visits, mirrors scene controls, and returns without changing unrelated farm state',()=>{
 const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
 for(const stop of TOUR_STOPS.filter(p=>p.condition)){
  const original=get(stop.condition);
  original.append(Object.assign(new Element(),{value:'first'}));
  original.append(Object.assign(new Element(),{value:'second'}));
  original.value='first';
 }
 let blocked=false,where={position:[-4,1],angle:.45,dest:'bake'},points=27;
 const visited=[];
 const tour=attachAssetTour({get,canVisit:()=>!blocked,readOrigin:()=>({...where,position:[...where.position]}),
  visit:stop=>{visited.push(stop.id);where={position:[0,5],angle:.5,dest:stop.id};return true;},
  restore:origin=>{where=origin;}
 });
 get('tour-start').onclick();
 assert.equal(get('tour-stop').value,'gate');
 assert.ok(get('tour-prev').disabled);
 get('tour-condition').value='second';get('tour-condition').onchange();
 assert.equal(get('gate-condition').value,'second');
 get('tour-next').onclick();
 assert.equal(get('tour-stop').value,'paper');
 get('paper-condition').value='second';get('paper-condition').dispatchEvent(new Event('change'));
 assert.equal(get('tour-condition').value,'second');
 get('tour-stop').value='pond';get('tour-stop').onchange();assert.ok(get('tour-setting').hidden);
 blocked=true;tour.update();get('tour-next').onclick();assert.ok(get('tour-prev').disabled);
 assert.deepEqual(visited,['gate','paper','pond']);
 blocked=false;tour.update();get('tour-end').onclick();
 assert.deepEqual(where,{position:[-4,1],angle:.45,dest:'bake'});assert.equal(points,27);
 assert.equal(get('tour-stop').value,'');
 assert.equal(get('gate-condition').value,'second');
});
