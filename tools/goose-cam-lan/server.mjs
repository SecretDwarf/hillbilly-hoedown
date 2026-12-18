import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes,randomInt} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {pathToFileURL} from 'node:url';

const key=()=>randomBytes(18).toString('base64url');
const FEEDS=['goose','scores','highlights'];
const page=await readFile(new URL('./index.html',import.meta.url));
const client=await readFile(new URL('./client.js',import.meta.url));
const send=(res,status,json)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(json));};
async function body(req){
 if(!req.headers['content-type']?.startsWith('application/json'))throw Error('Expected JSON');
 let size=0,parts=[];
 for await(const chunk of req){size+=chunk.length;if(size>1024)throw Error('Request too large');parts.push(chunk);}
 const value=JSON.parse(Buffer.concat(parts));
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Expected object');
 return value;
}
export function createRoom({servePlaytest}={}){
 const hostKey=key(),tvKey=key(),invite=String(randomInt(100000,1000000));
 const seats=new Map(),votes=new Map(),ballots=new Map();
 let phase='private',feed='goose',open=true,ties=[],result='',version=0;
 const publicView=()=>({phase,feed:phase==='private'?'goose':feed,version,notice:phase==='private'?'Private ballot in progress':result||'Round break'});
 const seatView=seat=>({phase,role:seat.role,seat:seat.label,requested:votes.get(seat.token)||null,voteOpen:open&&!ties.length,privateBallot:seat.role==='player'&&phase==='private'?ballots.get(seat.token)||null:null});
 const apply=(choice,why)=>{feed=choice;result=why;open=false;ties=[];version++;};
 let badJoinCount=0,badJoinSince=Date.now();
 const server=http.createServer(async(req,res)=>{
  try{
   const path=new URL(req.url,'http://localhost').pathname;
   if(req.method==='GET'&&(path==='/'||path==='/client.js')){
    res.writeHead(200,{'content-type':path==='/'?'text/html; charset=utf-8':'text/javascript; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"});return res.end(path==='/'?page:client);
   }
   const auth=req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
   const seat=seats.get(auth);
   if(req.method==='POST'&&path==='/api/join'){
    const data=await body(req),now=Date.now();
    if(now-badJoinSince>=60000){badJoinSince=now;badJoinCount=0;}
    if(badJoinCount>=30)return send(res,429,{error:'Too many failed attempts. Wait a minute.'});
    if(data.invite!==invite){badJoinCount++;return send(res,403,{error:'Wrong room code'});}
    if(!['spectator','player'].includes(data.role))return send(res,400,{error:'Choose player or spectator'});
    if(seats.size>=32)return send(res,409,{error:'This test room is full'});
    const token=key(),next={token,role:data.role,label:(data.role==='spectator'?'Spectator ':'Player ')+(seats.size+1)};
    seats.set(token,next);return send(res,201,{token,...seatView(next)});
   }
   if(req.method==='GET'&&path==='/api/tv')return auth===tvKey||auth===hostKey?send(res,200,publicView()):send(res,403,{error:'TV link required'});
   if(req.method==='GET'&&path==='/api/seat')return seat?send(res,200,seatView(seat)):send(res,403,{error:'Join the room first'});
   if(req.method==='GET'&&path==='/api/host')return auth===hostKey?send(res,200,{...publicView(),open,ties:[...ties],votes:votes.size}):send(res,403,{error:'Host link required'});
   if(req.method==='PUT'&&path==='/api/vote'){
    if(!seat)return send(res,403,{error:'Join the room first'});
    const {choice}=await body(req);
    if(!open||ties.length)return send(res,409,{error:'The TV vote is closed'});
    if(!FEEDS.includes(choice))return send(res,400,{error:'Unknown TV view'});
    votes.set(seat.token,choice);return send(res,200,seatView(seat));
   }
   if(req.method==='PUT'&&path==='/api/ballot'){
    if(seat?.role!=='player')return send(res,403,{error:'Player seat required'});
    const {choice}=await body(req);
    if(phase!=='private')return send(res,409,{error:'Private ballot is closed'});
    if(!['red','blue'].includes(choice))return send(res,400,{error:'Unknown sample choice'});
    ballots.set(seat.token,choice);return send(res,200,seatView(seat));
   }
   if(req.method==='POST'&&path==='/api/host'){
    if(auth!==hostKey)return send(res,403,{error:'Host link required'});
    const {action,choice}=await body(req);
    if(action==='private'){phase='private';feed='goose';open=true;ties=[];result='';votes.clear();ballots.clear();version++;}
    else if(action==='break'&&phase==='private'){phase='break';ballots.clear();result='';version++;}
    else if(action==='close'&&phase==='break'&&open&&!ties.length){
      const entries=[...votes],spectators=entries.filter(([t])=>seats.get(t).role==='spectator'),pool=spectators.length?spectators:entries;
      const ranked=FEEDS.map(f=>[f,pool.filter(([,v])=>v===f).length]);const max=Math.max(...ranked.map(([,n])=>n));
      ties=max?ranked.filter(([,n])=>n===max).map(([f])=>f):[];
      const why=spectators.length?'Spectators chose the view':'Players chose the view';
      if(!ties.length)apply(feed,'No requests; continuing the current view');
      else if(ties.length===1)apply(ties[0],why);
      else{result='Vote tied; waiting for the host';version++;}
    }else if(action==='tie'&&phase==='break'&&ties.length>1&&ties.includes(choice))apply(choice,'Host broke the tie');
    else return send(res,409,{error:'That host action is not available now'});
    return send(res,200,{...publicView(),open,ties:[...ties],votes:votes.size});
   }
   if(servePlaytest&&['GET','HEAD'].includes(req.method)&&!path.startsWith('/api/')&&await servePlaytest(req,res,path))return;
   return send(res,404,{error:'Not found'});
  }catch{return send(res,400,{error:'Invalid request'});}
 });
 return {server,hostKey,tvKey,invite};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const room=createRoom(),lan=process.argv.includes('--lan'),port=Number(process.env.PORT||8080);
 room.server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  const p=room.server.address().port;
  console.log('Goose Cam prototype. No gameplay; room resets when this process stops.');
  console.log('Host (keep private): http://localhost:'+p+'/#host='+room.hostKey);
  console.log('TV display: http://localhost:'+p+'/#tv='+room.tvKey);
  console.log('Room code: '+room.invite);
  if(lan){for(const list of Object.values(networkInterfaces()))for(const n of list||[])if(n.family==='IPv4'&&!n.internal)console.log('Phone: http://'+n.address+':'+p+'/#join='+room.invite);}
  elseconsole.log('For a trusted Wi-Fi playtest, restart with --lan.');
 });
}
