// A room owns its map instance. Clients send directions, never positions.
export const RANCH_MAP=Object.freeze({
 id:'grannys-ranch',name:"Granny's Ranch",width:640,height:340,
 stops:Object.freeze([
  {id:'granny',label:"Granny's porch",x:54,y:45,w:106,h:54,kind:'porch'},
  {id:'bake',label:'Bake Shed',x:194,y:89,w:78,h:43,kind:'shed'},
  {id:'coop',label:'Hen House',x:416,y:54,w:90,h:56,kind:'hen'},
  {id:'hay',label:'Hay Wagon',x:482,y:213,w:91,h:47,kind:'hay'},
  {id:'field',label:'Crop Fields',x:180,y:237,w:101,h:55,kind:'field'},
  {id:'pond',label:'Pond',x:43,y:181,w:98,h:105,kind:'water'},
 ].map(Object.freeze)),
});
const INPUT_MS=350, PRESENCE_MS=4500, SPEED=108, EDGE=12, RADIUS=7;
export function createSharedMap({map=RANCH_MAP,now=Date.now}={}){
 const players=new Map();
 let nextId=0;
 function touch(token,label){
  if(!players.has(token)){
   const id=nextId++;
   players.set(token,{id,label,x:294+(id%8)*7,y:164+Math.floor(id/8)*8,seen:now(),until:0,dx:0,dy:0,seq:0});
  }
  players.get(token).seen=now();
 }
 function input(token,data){
  const p=players.get(token);
  if(!p||data.mapId!==map.id)return 'closed';
  const {seq,x,y}=data;
  if(!Number.isSafeInteger(seq)||seq<1||![-1,0,1].includes(x)||![-1,0,1].includes(y))return 'invalid';
  if(seq<=p.seq)return 'ok';
  const length=Math.max(1,Math.hypot(x,y));
  Object.assign(p,{seq,dx:x/length,dy:y/length,until:now()+INPUT_MS,seen:now()});
  return 'ok';
 }
 function stop(){for(const p of players.values())p.until=0;}
 const walkable=(x,y)=>x>=EDGE&&y>=EDGE&&x<=map.width-EDGE&&y<=map.height-EDGE&&
  !map.stops.some(s=>x>=s.x-RADIUS&&x<=s.x+s.w+RADIUS&&y>=s.y-RADIUS&&y<=s.y+s.h+RADIUS);
 function tick(seconds){
  const d=Math.min(.08,Math.max(0,seconds))*SPEED;
  for(const p of players.values()){
   if(now()>=p.until)continue;
   if(walkable(p.x+p.dx*d,p.y))p.x+=p.dx*d;
   if(walkable(p.x,p.y+p.dy*d))p.y+=p.dy*d;
  }
 }
 function view(token){
  return {map,you:players.get(token)?.id,seq:players.get(token)?.seq??0,
   players:[...players.values()].filter(p=>now()-p.seen<=PRESENCE_MS)
    .map(({id,label,x,y})=>({id,label,x:Math.round(x*10)/10,y:Math.round(y*10)/10}))};
 }
 return {touch,input,stop,tick,view};
}
