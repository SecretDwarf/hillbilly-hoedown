import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createRoom} from './server.mjs';
async function scenario(t){
 const r=createRoom();r.server.listen(0,'127.0.0.1');await once(r.server,'listening');
 t.after(()=>new Promise(done=>r.server.close(done)));
 const url='http://127.0.0.1:'+r.server.address().port;
 const call=async(path,method='GET',token,data,want=200)=>{
  const reply=await fetch(url+'/api/'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});
  assert.equal(reply.status,want);
  return reply.json();
 };
 const join=role=>call('join','POST',null,{role,invite:r.invite},201);
 return {...r,call,join,url};
}
test('independent seat and TV clients keep ballots off the TV and retain one vote on reconnect',async t=>{
 const {call,join,hostKey,tvKey,url}=await scenario(t);
 assert.match(await (await fetch(url)).text(),/Goose Cam room/);
 assert.equal((await fetch(url+'/client.js')).status,200);
 const spectator=await join('spectator'),player=await join('player'),other=await join('player');
 await call('ballot','PUT',player.token,{choice:'blue'});
 assert.equal((await call('seat','GET',player.token)).privateBallot,'blue');
 assert.equal((await call('seat','GET',other.token)).privateBallot,null);
 await call('vote','PUT',spectator.token,{choice:'highlights'});
 await call('vote','PUT',spectator.token,{choice:'goose'});
 await call('vote','PUT',player.token,{choice:'scores'});
 await call('vote','PUT',other.token,{choice:'scores'});
 const tvBefore=await call('tv','GET',tvKey);
 assert.deepEqual(Object.keys(tvBefore).sort(),['feed','notice','phase','version']);
 assert.equal(tvBefore.feed,'goose');
 const reconnect=await call('seat','GET',spectator.token);
 assert.equal(reconnect.seat,spectator.seat);assert.equal(reconnect.requested,'goose');
 assert.equal((await call('host','GET',hostKey)).votes,3);
 await call('host','POST',hostKey,{action:'break'});
 await call('host','POST',hostKey,{action:'close'});
 assert.equal((await call('tv','GET',tvKey)).feed,'goose');
 assert.equal((await call('seat','GET',player.token)).privateBallot,null);
 await call('vote','PUT',player.token,{choice:'scores'},409);
});
test('only the host settles a spectator tie using a tied safe view',async t=>{
 const {call,join,hostKey,tvKey}=await scenario(t);
 const a=await join('spectator'),b=await join('spectator');
 await call('vote','PUT',a.token,{choice:'highlights'});
 await call('vote','PUT',b.token,{choice:'scores'});
 await call('host','POST',hostKey,{action:'break'});
 const closed=await call('host','POST',hostKey,{action:'close'});
 assert.deepEqual(closed.ties,['scores','highlights']);assert.equal(closed.feed,'goose');
 await call('host','POST',hostKey,{action:'tie',choice:'goose'},409);
 await call('host','POST',hostKey,{action:'tie',choice:'highlights'});
 assert.equal((await call('tv','GET',tvKey)).feed,'highlights');
});
test('TV, player and host operations are separated',async t=>{
 const {call,join,hostKey,tvKey,invite}=await scenario(t);
 const player=await join('player'),watcher=await join('spectator');
 await call('join','POST',null,{role:'host',invite},400);
 await call('host','POST',player.token,{action:'break'},403);
 await call('seat','GET',tvKey,null,403);
 await call('tv','GET',watcher.token,null,403);
 await call('ballot','PUT',watcher.token,{choice:'red'},403);
 await call('host','POST',hostKey,{action:'close'},409);
 await call('host','POST',hostKey,{action:'break'});
 await call('vote','PUT',player.token,{choice:'scores'});
 await call('host','POST',hostKey,{action:'close'});
 assert.equal((await call('tv','GET',tvKey)).feed,'scores');
 await call('host','POST',hostKey,{action:'private'});
 assert.equal((await call('tv','GET',tvKey)).feed,'goose');
});
