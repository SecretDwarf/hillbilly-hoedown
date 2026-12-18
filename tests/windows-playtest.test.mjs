import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import test from 'node:test';

test('one launcher serves the ranch, practice, TV preview and Wi-Fi room', async t=>{
 const child=spawn(process.execPath,['tools/windows-playtest/server.mjs','--lan'],{env:{...process.env,PORT:'0'}});
 t.after(()=>child.kill());
 const output=await new Promise((resolve,reject)=>{
  let log='';const timer=setTimeout(()=>reject(Error(log||'No launcher output')),8000);
  child.once('error',e=>{clearTimeout(timer);reject(e);});
  child.stdout.on('data',b=>{log+=b;if(log.includes('Ctrl+C stops')){clearTimeout(timer);resolve(log);}});
 });
 const port=output.match(/localhost:(\d+)\/playtest\//)[1],invite=output.match(/Room code: (\d+)/)[1];
 const base='http://127.0.0.1:'+port;
 const get=(s)=>fetch(base+s);
 for(const [path,fragment] of [
  ['/playtest/','Start a local party'],
  ['/playtest/','3D Minigame Browser'],
  ['/field-games/#feed','move-start-hint'],
  ['/art-prototype/lobby/?party=local','Granny’s supper'],
  ['/art-prototype/spectator/','Goose Cam'],
  ['/field-games/?farm=pie','Start round'],
  ['/art-prototype/','Hillbilly Hoedown'],
  ['/index.html','Shopping Cart Slalom'],
  ['/','Goose Cam'],
 ]){
  const res=await get(path);assert.equal(res.status,200,path);assert.ok((await res.text()).includes(fragment),path);
 }
 const module=await get('/art-prototype/lobby/local-party.mjs');
 assert.match(module.headers.get('content-type'),/^text\/javascript/);
 const headers={'content-type':'application/json'};
 const call=(path,method,token,data)=>fetch(base+'/api/'+path,{method,headers:{...headers,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});
 const seat=await call('join','POST',null,{role:'spectator',invite});assert.equal(seat.status,201);
 const {token}=await seat.json(),host=output.match(/#host=([^\s]+)/)[1],tv=output.match(/#tv=([^\s]+)/)[1];
 const payload={partyId:'a'.repeat(32),roundId:'b'.repeat(32),scores:{red:4,blue:2},winners:['red']};
 const readTv=async()=>(await fetch(base+'/api/tv',{headers:{Authorization:'Bearer '+tv}})).json();
 assert.equal((await call('round-result','POST',token,payload)).status,403);
 assert.equal((await call('round-result','POST',host,{...payload,winners:['blue']})).status,400);
 assert.equal((await call('round-result','POST',host,payload)).status,201);
 assert.deepEqual(await (await call('round-result','POST',host,payload)).json(),{accepted:true,duplicate:true});
 assert.equal((await call('round-result','POST',host,{...payload,scores:{red:5,blue:2}})).status,409);
 const noScores=async()=>{
  const view=await readTv();
  assert.ok(!Object.hasOwn(view,'roundResult'));
  assert.ok(!Object.hasOwn(view,'hayResult'));
 };
 const both={...payload,hay:{roundId:'c'.repeat(32),scores:{red:12,blue:12},fullTimes:[20500,20100]}};
 assert.equal((await call('round-result','POST',token,both)).status,403);
 assert.equal((await call('round-result','POST',host,{...both,hay:{...both.hay,fullTimes:[50000,20100]}})).status,400);
 assert.equal((await call('round-result','POST',host,both)).status,201);
 assert.deepEqual(await (await call('round-result','POST',host,both)).json(),{accepted:true,duplicate:true});
 assert.equal((await call('round-result','POST',host,{...both,hay:{...both.hay,fullTimes:[20400,20100]}})).status,409);
 assert.deepEqual(await (await call('round-result','POST',host,payload)).json(),{accepted:true,duplicate:true});
 await noScores();
 const seatView=await (await fetch(base+'/api/seat',{headers:{Authorization:'Bearer '+token}})).json();
 assert.ok(!Object.hasOwn(seatView,'hayResult'));
 assert.equal((await call('vote','PUT',token,{choice:'scores'})).status,200);
 assert.equal((await call('host','POST',host,{action:'break'})).status,200);
 await noScores();
 assert.equal((await call('host','POST',host,{action:'close'})).status,200);
 assert.deepEqual((await readTv()).roundResult,{
  scores:[{team:'Red',hens:4},{team:'Blue',hens:2}],verdict:'Red wins'
 });
 assert.deepEqual((await readTv()).hayResult,{
  roundId:'c'.repeat(32),scores:[{team:'Red',bales:12},{team:'Blue',bales:12}],fullTimes:[20500,20100],verdict:'Blue wins'
 });
 assert.equal((await call('host','POST',host,{action:'private'})).status,200);
 await noScores();
});
