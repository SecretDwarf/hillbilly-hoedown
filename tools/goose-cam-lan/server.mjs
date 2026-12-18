import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes,randomInt} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createSharedHen} from './shared-hen.mjs';
import {createSharedMap} from './shared-map.mjs';

const key=()=>randomBytes(18).toString('base64url');
const loopback=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
const FEEDS=['goose','scores','highlights'];
const TEAMS={red:'Red',blue:'Blue',green:'Green',gold:'Gold'};
const roundKeyPart=/^[0-9a-f]{32}$/;
function publishedHay(hay,henRoundId){
 if(!hay||typeof hay.roundId!=='string'||!roundKeyPart.test(hay.roundId)||hay.roundId===henRoundId)return null;
 const {scores,fullTimes}=hay;
 if(!scores||Object.keys(scores).length!==2||!['red','blue'].every(id=>Object.hasOwn(scores,id)&&Number.isInteger(scores[id])&&scores[id]>=0&&scores[id]<=12))return null;
 const full=scores.red===12&&scores.blue===12;
 if(full?(!Array.isArray(fullTimes)||fullTimes.length!==2||fullTimes.some(ms=>!Number.isInteger(ms)||ms<=0||ms>45000)):fullTimes!==undefined)return null;
 const order=scores.red-scores.blue||(full?fullTimes[1]-fullTimes[0]:0);
 return {roundId:hay.roundId,scores:[{team:'Red',bales:scores.red},{team:'Blue',bales:scores.blue}],...(full?{fullTimes}:{}),verdict:order>0?'Red wins':order<0?'Blue wins':'Tie'};
}
function publishedRound(data){
 if(typeof data.partyId!=='string'||typeof data.roundId!=='string'||!roundKeyPart.test(data.partyId)||!roundKeyPart.test(data.roundId)||!data.scores||!Array.isArray(data.winners))return null;
 const entries=Object.entries(data.scores);
 if(entries.length!==2||entries.some(([id,n])=>!Object.hasOwn(TEAMS,id)||!Number.isInteger(n)||n<0||n>6))return null;
 entries.sort(([a],[b])=>Object.keys(TEAMS).indexOf(a)-Object.keys(TEAMS).indexOf(b));
 const top=Math.max(...entries.map(([,n])=>n));
 const highest=entries.filter(([,n])=>n===top).map(([id])=>id);
 if(data.winners.length!==highest.length||new Set(data.winners).size!==highest.length||!data.winners.every(id=>highest.includes(id)))return null;
 const hay=data.hay===undefined?null:publishedHay(data.hay,data.roundId);
 if(data.hay!==undefined&&!hay)return null;
 return {hay,id:data.partyId+':'+data.roundId,summary:{scores:entries.map(([id,hens])=>({team:TEAMS[id],hens})),verdict:data.winners.length===2?'Tie':TEAMS[data.winners[0]]+' wins'}};
}
const page=await readFile(new URL('./index.html',import.meta.url));
const client=await readFile(new URL('./client.js',import.meta.url));
const henClient=await readFile(new URL('./shared-hen-client.js',import.meta.url));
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
 const shared=servePlaytest?createSharedHen():null;
 const ranchMap=shared?createSharedMap():null;
 const sharedView=(auth,seat)=>{
  const round=shared.view(auth);
  if(round.phase!=='waiting'||seat?.role!=='player')return round;
  ranchMap.touch(seat.token,seat.label);
  return {...round,ranch:ranchMap.view(auth)};
 };
 let last=performance.now();
 const henTimer=shared?setInterval(()=>{const time=performance.now();const elapsed=(time-last)/1000;shared.tick(elapsed);ranchMap.tick(elapsed);last=time;},40):null;
 henTimer?.unref();
 let phase='private',feed='goose',open=true,ties=[],result='',version=0;
 let ranchResult=null;
 const published=new Map();
 const publicView=()=>({phase,...(shared?{roomPlaytest:true}:{}),feed:phase==='private'?'goose':feed,version,notice:phase==='private'?'Private ballot in progress':result||'Round break',...(phase==='break'&&!open&&feed==='scores'&&ranchResult?{roundResult:ranchResult.summary,...(ranchResult.hay?{hayResult:ranchResult.hay}:{})}:{})});
 const seatView=seat=>({phase,...(shared?{roomPlaytest:true}:{}),role:seat.role,seat:seat.label,requested:votes.get(seat.token)||null,voteOpen:open&&!ties.length,privateBallot:seat.role==='player'&&phase==='private'?ballots.get(seat.token)||null:null});
 const apply=(choice,why)=>{feed=choice;result=why;open=false;ties=[];version++;};
 let badJoinCount=0,badJoinSince=Date.now();
 const server=http.createServer(async(req,res)=>{
  try{
   const path=new URL(req.url,'http://localhost').pathname;
   if(req.method==='GET'&&(path==='/'||path==='/client.js'||path==='/shared-hen-client.js')){
    res.writeHead(200,{'content-type':path==='/'?'text/html; charset=utf-8':'text/javascript; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"});return res.end(path==='/'?page:path==='/client.js'?client:henClient);
   }
   const auth=req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
   const seat=seats.get(auth);
   if(shared&&path==='/api/shared-hen'){
    if(req.method==='GET'){
     if(!seat&&auth!==tvKey&&auth!==hostKey)return send(res,403,{error:'Join the room first'});
     if(seat)shared.touch(seat.token,seat.role);
     return send(res,200,sharedView(auth,seat));
    }
    if(req.method==='POST'){
     if(auth!==hostKey||!loopback(req))return send(res,403,{error:'Start this round from the laptop host panel'});
     const {action,activity}=await body(req);
     if(action==='start'&&activity!==undefined&&!['coop','hay'].includes(activity))return send(res,400,{error:'This activity is not available in the shared room'});
     if(action==='start'&&!shared.start(activity))return send(res,409,{error:'Two connected players are required and no round can be running'});
     if(action==='start')ranchMap.stop();
     if(action==='reset')shared.reset();
     if(action==='release'&&!shared.releaseSeats())return send(res,409,{error:'Finish or return from the round first'});
     if(!['start','reset','release'].includes(action))return send(res,400,{error:'Unknown round action'});
     return send(res,200,sharedView(auth,seat));
    }
    if(req.method==='PUT'){
     if(seat?.role!=='player')return send(res,403,{error:'An active player seat is required'});
     const data=await body(req);
     if(Object.hasOwn(data,'mapId')){
      if(shared.view(auth).phase!=='waiting')return send(res,409,{error:'The ranch is paused during a round'});
      ranchMap.touch(seat.token,seat.label);
      const result=ranchMap.input(auth,data);
      if(result==='invalid')return send(res,400,{error:'Invalid ranch input'});
      if(result==='closed')return send(res,409,{error:'That ranch map is not active'});
      shared.touch(seat.token,seat.role);
      return send(res,200,sharedView(auth,seat));
     }
     const result=shared.input(auth,data);
     if(result==='seat')return send(res,403,{error:'This seat is observing'});
     if(result==='closed')return send(res,409,{error:'This round is no longer live'});
     if(result==='invalid')return send(res,400,{error:'Invalid player input'});
     shared.touch(seat.token,seat.role);
     return send(res,200,sharedView(auth,seat));
    }
   }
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
   if(req.method==='POST'&&path==='/api/round-result'){
    if(!servePlaytest||auth!==hostKey||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))return send(res,403,{error:'Use the Ranch link in the laptop host panel.'});
    const round=publishedRound(await body(req));
    if(!round)return send(res,400,{error:'A valid completed ranch result is required.'});
    const previous=published.get(round.id),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    if(previous){
     if(!equal(round.summary,previous.summary)||(round.hay&&previous.hay&&!equal(round.hay,previous.hay)))return send(res,409,{error:'That round ID already has a different result.'});
     if(!round.hay||previous.hay)return send(res,200,{accepted:true,duplicate:true});
     if(ranchResult?.id!==round.id)return send(res,409,{error:'That ranch party is no longer on the TV.'});
    }else if(published.size>=256)return send(res,409,{error:"This room's playtest result limit was reached."});
    published.set(round.id,round);ranchResult=round;version++;
    return send(res,201,{accepted:true});
   }
   if(req.method==='GET'&&path==='/api/host')return auth===hostKey?send(res,200,{...publicView(),roomPlaytest:!!servePlaytest,open,ties:[...ties],votes:votes.size}):send(res,403,{error:'Host link required'});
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
    return send(res,200,{...publicView(),roomPlaytest:!!servePlaytest,open,ties:[...ties],votes:votes.size});
   }
   if(servePlaytest&&['GET','HEAD'].includes(req.method)&&!path.startsWith('/api/')&&await servePlaytest(req,res,path))return;
   return send(res,404,{error:'Not found'});
  }catch{return send(res,400,{error:'Invalid request'});}
 });
 server.on('close',()=>clearInterval(henTimer));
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
