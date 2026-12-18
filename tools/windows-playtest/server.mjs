import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRoom} from '../goose-cam-lan/server.mjs';

const dist=fileURLToPath(new URL('../../dist/',import.meta.url));
const hub=new URL('./start.html',import.meta.url);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.wasm':'application/wasm','.bin':'application/octet-stream','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
async function servePlaytest(req,res,path){
 let file;
 if(path==='/playtest') {res.writeHead(302,{location:'/playtest/'});res.end();return true;}
 if(path==='/playtest/') file=hub;
 else {
  const segments=path.split('/').slice(1).map(decodeURIComponent);
  if(segments.some(s=>s.startsWith('.')||/[\\/:%\0]/.test(s)))return false;
  file=resolve(dist,...segments.filter(Boolean));
  if(!file.startsWith(dist.endsWith(sep)?dist:dist+sep))return false;
  if(!extname(file)){
   const directory=await stat(file).catch(()=>null);
   if(!directory?.isDirectory())return false;
   if(!path.endsWith('/')){res.writeHead(302,{location:path+'/'});res.end();return true;}
   file=resolve(file,'index.html');
  }
 }
 const type=typeof file==='string'?mime[extname(file)]:'text/html; charset=utf-8';
 if(!type)return false;
 const info=await stat(file).catch(()=>null);if(!info?.isFile())return false;
 res.writeHead(200,{'content-type':type,'content-length':info.size,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});
 if(req.method==='HEAD')res.end();
 else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
 return true;
}
const lan=process.argv.includes('--lan'),port=Number(process.env.PORT||8080);
const room=createRoom({servePlaytest});
room.server.on('error',e=>{console.error('Unable to start the playtest: '+e.message);process.exitCode=1;});
room.server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
 const p=room.server.address().port;
 console.log('\nHILLBILLY HOEDOWN / PRIVATE PLAYTEST');
 console.log('Ranch and games: http://localhost:'+p+'/playtest/');
 console.log('Goose Cam host (keep private): http://localhost:'+p+'/#host='+room.hostKey);
 console.log('Shared ranch host (keep private): http://localhost:'+p+'/art-prototype/lobby/?party=local&shared=ranch#broadcast='+room.hostKey);
 console.log('Goose Cam TV: http://localhost:'+p+'/#tv='+room.tvKey);
 console.log('Room code: '+room.invite+'\n');
 if(lan){
  let adapters={};
  try{adapters=networkInterfaces();}catch{}
  const addresses=[...new Set(Object.values(adapters).flat().filter(n=>n?.family==='IPv4'&&!n.internal).map(n=>n.address))];
  for(const ip of addresses){
   console.log('Phone join (pick Player for the shared ranch and games): http://'+ip+':'+p+'/#join='+room.invite);
   console.log('Phone ranch (separate local game): http://'+ip+':'+p+'/playtest/');
  }
  if(!addresses.length)console.log('No Wi-Fi address detected. Run ipconfig, then use http://YOUR-WIFI-IP:'+p+'/#join='+room.invite+' on the phone.');
 }
 if(!lan)console.log('Local only. Use --lan for trusted home Wi-Fi.');
 console.log('\nLeave this window open. Ctrl+C stops the playtest.');
});
