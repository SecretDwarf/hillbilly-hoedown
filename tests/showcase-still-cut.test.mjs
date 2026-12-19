import test from 'node:test';
import assert from 'node:assert/strict';
import {bindStillCamera,readStillCamera,saveStillCamera} from '../dist/art-prototype/showcase/access-preferences.mjs';
import {showcaseShot,WATCH_LEAD_IN_SECONDS} from '../dist/art-prototype/showcase/showcase-shot.mjs';

test('device reduced motion locks each Watch intro to its final shot and preserves the stored choice',()=>{
 const entries=new Map();
 const storage={getItem:key=>entries.get(key),setItem:(key,value)=>entries.set(key,value)};
 const control=new EventTarget(),media=new EventTarget(),notice={};
 media.matches=false;
 saveStillCamera(false,storage);
 const camera=bindStillCamera({control,media,notice,storage});
 const changeDevice=matches=>{media.matches=matches;media.dispatchEvent(new Event('change'));};
 assert.equal(control.checked,false);
 changeDevice(true);
 assert.equal(control.checked,true);
 assert.equal(control.disabled,true);
 assert.equal(notice.hidden,false);
 control.checked=false;
 control.dispatchEvent(new Event('change'));
 assert.equal(control.checked,true,'a manual toggle cannot override device reduced motion');
 assert.equal(readStillCamera(true,storage),false,'the device override does not overwrite storage');

 for(const watchTarget of ['coop','hay']){
  const view={phase:'flyover'};
  const opts={farmPosition:[0,0],watchTarget,aspect:1.8};
  const apply=flyTime=>showcaseShot(view,{...opts,flyTime,still:camera.active()});
  const final=showcaseShot(view,{...opts,flyTime:WATCH_LEAD_IN_SECONDS,still:false});
  for(let i=0;i<16;i++)assert.deepEqual(apply(WATCH_LEAD_IN_SECONDS*i/15),final);
  changeDevice(false);
  assert.notDeepEqual(apply(0),apply(WATCH_LEAD_IN_SECONDS));
  changeDevice(true);
 }
 changeDevice(false);
 assert.equal(control.disabled,false);
 assert.equal(notice.hidden,true);
 assert.equal(camera.active(),false);
 control.checked=true;
 control.dispatchEvent(new Event('change'));
 assert.equal(camera.active(),true);
 assert.equal(readStillCamera(false,storage),true);
});
