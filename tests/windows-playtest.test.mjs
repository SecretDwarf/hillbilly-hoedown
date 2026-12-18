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
  ['/art-prototype/lobby/?party=local','Granny’s supper'],
  ['/art-prototype/spectator/','Goose Cam'],
  ['/field-games/?farm=pie','Start round'],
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
 assert.equal((await call('vote','PUT',token,{choice:'highlights'})).status,200);
 assert.equal((await call('host','POST',host,{action:'break'})).status,200);
 assert.equal((await call('host','POST',host,{action:'close'})).status,200);
 const view=await fetch(base+'/api/tv',{headers:{Authorization:'Bearer '+tv}});
 assert.equal((await view.json()).feed,'highlights');
});
