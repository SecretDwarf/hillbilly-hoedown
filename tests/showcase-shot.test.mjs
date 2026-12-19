import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {showcaseShot,WATCH_LEAD_IN_SECONDS} from '../dist/art-prototype/showcase/showcase-shot.mjs';

function freeze(value){
 if(value&&typeof value==='object'){
  Object.freeze(value);
  Object.values(value).forEach(freeze);
 }
 return value;
}
const startSession=()=>{
 let id=0;
 const session=createShowcaseSession({id:()=>String(++id)});
 session.enter('watch');
 return session;
};
const opts={farmPosition:[0,0],watchTarget:'coop',flyTime:.3,aspect:1.8};
test('a still cut and a moving shot differ without changing the flyover snapshot',()=>{
 const session=startSession();
 const snapshot=freeze(structuredClone(session.view()));
 assert.notDeepEqual(showcaseShot(snapshot,{...opts,still:true}),showcaseShot(snapshot,{...opts,still:false}));
 assert.deepEqual(session.view(),snapshot);
 assert.deepEqual(showcaseShot(snapshot,{...opts,still:true}),showcaseShot(snapshot,{...opts,still:false,flyTime:WATCH_LEAD_IN_SECONDS}));
});
for(const activity of ['coop','hay']){
 test(activity+' stays in sync with an unobserved simulation through changing shots',()=>{
  const visible=startSession(), control=startSession();
  for(const session of [visible,control]){assert.ok(session.ready(activity));assert.ok(session.start());}
  for(let i=0;i<120;i++){
   const before=freeze(structuredClone(visible.view()));
   showcaseShot(before,{...opts,still:i%2===0,aspect:i%2===0?.45:1.8});
   assert.deepEqual(visible.view(),before);
   for(const session of [visible,control])session.tick(.08);
   assert.deepEqual(visible.view(),control.view());
  }
 });
}
