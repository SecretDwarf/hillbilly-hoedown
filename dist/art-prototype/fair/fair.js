// Original reusable low-poly fair props; +Z up, +Y front.
// All anchors are local and intended for future gameplay integration.
import {vehicleMesh} from '../vehicles/vehicles.js';
import {sportsMesh} from '../sports/sports.js';
import {toolMesh} from '../tools/tools.js';
export const FAIR_TEAMS={neutral:[.49,.43,.34],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
// Color-independent navigation shapes, NOT cattle-brand identities.
export const FAIR_LANE_SHAPES=Object.freeze({neutral:'bar',red:'circle',blue:'square',green:'triangle',gold:'diamond'});
export const FAIR_CATALOG={
 booth:{label:'Open game booth',states:['open','closed'],use:'Ring toss, shooting gallery, can knockdown'},
 teamBooth:{label:'Team-lane booth',states:['open','closed'],use:'Shared booth shell with removable color and shape badge'},
 laneBadge:{label:'Team lane badge',states:['ready'],use:'Removable color and shape identification plate; not a cattle brand'},
 laneMarker:{label:'Team lane marker',states:['ready'],use:'Queue entrance with a color-independent wayfinding shape'},
 toolRack:{label:'Team tool rack',states:['stocked','empty'],use:'Standardized rack for shared farm tools'},
 teamRow:{label:'Four-team fair row',states:['open','closed'],use:'Four equal booth footprints and offset entrance markers'},
 tent:{label:'Festival tent',states:['open','sidewalls'],use:'Gathering and judging shelter'},
 concession:{label:'Concession cart',states:['open','closed'],use:'Food and refreshments'},
 judging:{label:'Judging table',states:['empty','display'],use:'Pie, produce and craft competitions'},
 podium:{label:'Winner podium',states:['ready'],use:'Awards and team ceremonies'},
 ribbon:{label:'Prize rosette',states:['first','second','third'],use:'Wearable or display award'},
 banner:{label:'Team pennant arch',states:['ready'],use:'Team entrance and event lanes'},
 sign:{label:'A-frame event sign',states:['arrowLeft','arrowRight','blank'],use:'Wayfinding and activity markers'},
 ticket:{label:'Admission ticket',states:['single','stack'],use:'Lobby voting and fair rewards'},
 boothCounter:{label:'Portable counter',states:['ready'],use:'Reusable stall add-on'},
 prize:{label:'Prize basket',states:['empty','filled'],use:'Rewards and produce displays'},
 bunting:{label:'Bunting span',states:['ready'],use:'Connects stalls and decorates festival routes'},
 bench:{label:'Spectator bench',states:['ready'],use:'Waiting, spectators and lobby seating'}
};
const wood=[.64,.43,.24],light=[.83,.64,.39],dark=[.38,.26,.16],cream=[.96,.91,.77],canvas=[.88,.81,.64],iron=[.33,.37,.36],gold=[.98,.73,.23];
const TAU=2*Math.PI;
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 function tri(a,b,c,col){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function rod(a,b,r1,r2,col,n=8){if(Array.isArray(r2)){if(Number.isInteger(col))n=col;col=r2;r2=r1;}const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,r,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*TAU/n)+v[k]*Math.sin(i*TAU/n)));for(let i=0;i<n;i++){quad(p(a,r1,i),p(a,r1,i+1),p(b,r2,i+1),p(b,r2,i),col);tri(a,p(a,r1,i+1),p(a,r1,i),col);tri(b,p(b,r2,i),p(b,r2,i+1),col);}}
 function path(p,r,col,n=6){for(let i=1;i<p.length;i++)rod(p[i-1],p[i],r,r,col,n);}
 function lathe(rings,col,n=16,o=[0,0,0]){let p=(j,i)=>[o[0]+rings[j][0]*Math.cos(i*TAU/n),o[1]+rings[j][0]*Math.sin(i*TAU/n),o[2]+rings[j][1]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function append(data,pos=[0,0,0],angle=0,tilt=0,scale=1){const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt);for(let i=0;i<data.length;i+=6){const x=data[i],y=data[i+1]*u-data[i+2]*v,z=data[i+1]*v+data[i+2]*u;out.push((x*c-y*s)*scale+pos[0],(x*s+y*c)*scale+pos[1],z*scale+pos[2],data[i+3],data[i+4],data[i+5]);}}
 return {tri,quad,box,rod,path,lathe,append,finish:()=>new Float32Array(out)};
}
function legs(b,w,d,h,r=.06){for(const x of [-w,w])for(const y of [-d,d])b.box(x-r,x+r,y-r,y+r,0,h,wood);}
function planks(b,w,d,z,depth=.07,n=6){for(let i=0;i<n;i++){const a=-w+2*w*i/n; b.box(a,a+2*w/n-.008,-d,d,z,z+depth,i%2?wood:light);}}
function canopy(b,w,d,eave,peak,col,n=8){for(let i=0;i<n;i++){const a=-w+2*w*i/n,c=-w+2*w*(i+1)/n,shade=i%2?cream:col;for(const s of [-1,1]){b.quad([a,s*d,eave],[c,s*d,eave],[c,0,peak],[a,0,peak],shade);b.quad([a,s*d,eave-.14],[c,s*d,eave-.14],[c,s*d,eave],[a,s*d,eave],shade);}}for(const s of [-1,1])b.tri([s*w,-d,eave],[s*w,d,eave],[s*w,0,peak],cream);}
function flag(b,x,y,z,col,s=.22){b.tri([x-s/2,y,z],[x+s/2,y,z],[x,y,z-s*1.35],col);}
function rosette(b,rank,col){const metal=rank==='first'?gold:rank==='second'?[.73,.76,.76]:[.72,.42,.22];const p=(r,a,y)=>[r*Math.cos(a),y,.31+r*Math.sin(a)];for(let i=0;i<20;i++){let a=i*TAU/20,c=(i+1)*TAU/20;const r=i%2?.146:.17;b.quad(p(.087,a,.025),p(r,a,0),p(i%2?.17:.146,c,0),p(.087,c,.025),col);b.tri([0,.045,.31],p(.087,a,.045),p(.087,c,.045),metal);}for(const s of [-1,1]){b.quad([s*.035,.007,.23],[s*.10,.007,.01],[s*.045,.007,.055],[s*.005,.007,.21],col);b.tri([s*.10,.007,.01],[s*.02,.007,.012],[s*.045,.007,.055],col);}}
function basket(b,x,y,z,w,d,h){for(const s of [-1,1]){b.quad([x+s*w*.76,y-d*.76,z],[x+s*w*.76,y+d*.76,z],[x+s*w,y+d,z+h],[x+s*w,y-d,z+h],wood);b.quad([x-w*.76,y+s*d*.76,z],[x+w*.76,y+s*d*.76,z],[x+w,y+s*d,z+h],[x-w,y+s*d,z+h],light);b.box(x-w,x+w,y+s*d-.025,y+s*d+.025,z+h-.025,z+h+.02,dark);}b.box(x-w*.76,x+w*.76,y-d*.76,y+d*.76,z,z+.035,dark);}
// The same badge appears at booth Fascia, lane post and storage rack.
// Each side has a readable simple shape; existing brand surfaces stay untouched.
export function fairLaneBadgeMesh(team='neutral'){
 if(!Object.hasOwn(FAIR_LANE_SHAPES,team))throw new RangeError('Unknown lane team');
 const b=builder(),accent=FAIR_TEAMS[team],ink=team==='gold'?[.20,.15,.09]:cream;
 b.box(-.34,.34,-.045,.045,0,.40,dark);
 b.box(-.31,.31,-.05,.05,.035,.365,accent);
 const kind=FAIR_LANE_SHAPES[team];
 for(const side of [-1,1]){
  const y=.052*side,pt=(x,z)=>[x,y,z+.20];
  const polygon=kind==='circle'?Array.from({length:16},(_,i)=>[.115*Math.cos(i*TAU/16),.115*Math.sin(i*TAU/16)]):
   kind==='square'?[[-.103,-.103],[.103,-.103],[.103,.103],[-.103,.103]]:
   kind==='triangle'?[[-.123,-.102],[.123,-.102],[0,.13]]:
   kind==='diamond'?[[0,-.132],[.132,0],[0,.132],[-.132,0]]:
   [[-.13,-.05],[.13,-.05],[.13,.05],[-.13,.05]];
  const points=polygon.map(([x,z])=>pt(x,z));
  for(let i=1;i<points.length-1;i++)b.tri(points[0],points[i],points[i+1],ink);
 }
 return {data:b.finish(),shape:kind};
}
export function fairMesh({type='booth',state,team='red'}={}){
 const spec=FAIR_CATALOG[type],accent=FAIR_TEAMS[team];if(!spec||!accent)throw Error('Unknown fair type or team');state=state??spec.states[0];if(!spec.states.includes(state))throw Error('Unknown fair state');
 const b=builder(),{box,rod,quad,tri,path,lathe}=b;let grip=null,support=null,sockets=[],approach=[],display=[];
 if(type==='booth'){
  legs(b,.96,.63,2.1,.055);box(-1.03,1.03,-.71,-.61,.06,1.90,wood);for(const s of [-1,1])box(s*.99-.035,s*.99+.035,-.62,.62,.06,.82,light);
  box(-1.03,1.03,.43,.70,.08,.91,accent);box(-1.13,1.13,.36,.80,.91,1.01,light);
  box(-1.12,1.12,.61,.73,1.88,2.05,wood);canopy(b,1.18,.87,2.15,2.57,accent);
  if(state==='closed'){for(let i=0;i<8;i++)box(-1.04+i*.26,-1.04+(i+1)*.26-.006,.57,.64,1.01,1.88,i%2?wood:light);}
  else{box(-.86,.86,-.48,.28,.80,.87,wood);display=[[-.57,-.1,.87],[0,-.1,.87],[.57,-.1,.87]];}
  sockets=[[-.96,.63,2.11],[.96,.63,2.11]];approach=[[0,1.3,0]];
 }else if(type==='laneBadge'){
  b.append(fairLaneBadgeMesh(team).data);sockets=[[0,-.05,.20]];
 }else if(type==='laneMarker'){
  box(-.23,.23,-.23,.23,0,.08,dark);
  box(-.065,.065,-.065,.065,.08,1.15,wood);
  box(-.09,.09,-.09,.09,1.10,1.17,light);
  b.append(fairLaneBadgeMesh(team).data,[0,.09,.78]);sockets=[[0,.09,.98]];
 }else if(type==='teamBooth'){
  const shell=fairMesh({type:'booth',state,team});
  b.append(shell.data);b.append(fairLaneBadgeMesh(team).data,[0,.94,1.78]);
  display=shell.display;sockets=shell.sockets.concat([[0,.89,1.98]]);approach=shell.approach;
 }else if(type==='toolRack'){
  for(const x of [-.95,.95]){
   box(x-.06,x+.06,-.09,.09,.10,1.85,wood);
   box(x-.19,x+.19,-.29,.30,0,.10,dark);
  }
  box(-1.01,1.01,-.10,.10,.11,.24,light);
  box(-1.01,1.01,-.10,.07,1.12,1.23,wood);
  box(-1.01,1.01,-.10,.08,1.72,1.85,wood);
  b.append(fairLaneBadgeMesh(team).data,[0,.12,1.68]);
  for(const [i,id] of ['shovel','rake','pitchfork'].entries()){
   const x=(i-1)*.65,origin=[x,.18,.22];
   box(x-.085,x+.085,.07,.22,1.08,1.15,iron);
   const tool=toolMesh({type:id,team});
   if(state==='stocked')b.append(tool.data,origin);
   display.push(tool.grip.map((v,j)=>v+origin[j]));
  }
  approach=[[0,.85,0]];sockets=[[0,.07,1.88]];
 }else if(type==='teamRow'){
  for(const [i,lane] of ['red','blue','green','gold'].entries()){
   const x=(i-1.5)*3.10,shell=fairMesh({type:'teamBooth',state,team:lane});
   b.append(shell.data,[x,0,0]);b.append(fairMesh({type:'laneMarker',team:lane}).data,[x+.92,2.10,0]);
   for(const p of shell.display)display.push([p[0]+x,p[1],p[2]]);
   for(const p of shell.sockets)sockets.push([p[0]+x,p[1],p[2]]);
   approach.push([x,1.30,0]);
  }
 }else if(type==='tent'){
  legs(b,1.4,1.15,2.1,.045);canopy(b,1.54,1.29,2.16,2.81,accent,10);
  if(state==='sidewalls'){box(-1.40,1.40,-1.17,-1.13,.1,2.08,canvas);for(const s of [-1,1])box(s*1.4-.025,s*1.4+.025,-1.15,1.15,.1,2.08,canvas);}
  approach=[[0,1.6,0]];sockets=[[-1.4,1.15,2.1],[1.4,1.15,2.1]];
 }else if(type==='concession'){
  box(-.85,.85,-.46,.46,.36,.94,accent);box(-.94,.94,-.52,.52,.94,1.02,light);
  for(const s of [-1,1]){rod([-.55,s*.49,.32],[-.55,s*.56,.32],.31,iron,12);rod([-.55,s*.56,.32],[-.55,s*.59,.32],.18,wood,10);rod([.66,s*.35,0],[.66,s*.35,.38],.05,wood);}
  for(const x of [-.76,.76])for(const y of [-.38,.38])rod([x,y,1.02],[x,y,1.72],.035,wood);
  canopy(b,.91,.57,1.74,2.01,accent);rod([.85,-.34,.81],[1.17,-.34,.81],.035,wood);rod([1.17,-.34,.81],[1.17,.34,.81],.035,wood);rod([1.17,.34,.81],[.85,.34,.81],.035,wood);
  if(state==='closed')box(-.76,.76,.36,.41,1.02,1.72,canvas);else display=[[-.55,.10,1.02],[0,.10,1.02],[.55,.10,1.02]];
  grip=[1.17,0,.81];approach=[[0,.9,0]];
 }else if(type==='judging'||type==='boothCounter'){
  const w=type==='judging'?.98:.70,d=type==='judging'?.46:.32;legs(b,w-.12,d-.09,.86);planks(b,w,d,.86,.075);
  if(type==='judging'){box(-w-.02,w+.02,-d-.02,d+.02,.937,.957,cream);box(-w-.02,w+.02,d-.015,d+.02,.40,.937,cream);box(-w-.02,w+.02,d+.021,d+.027,.73,.82,accent);}
  else box(-w+.05,w-.05,d-.05,d+.015,.08,.82,accent);
  display=[[-w*.58,0,.957],[0,0,.957],[w*.58,0,.957]];if(type==='judging'&&state==='display'){for(let i=0;i<3;i++){const x=(i-1)*.55;lathe([[0,.96],[.18,.96],[.19,.98],[.17,1.01],[0,1.01]],cream,12,[x,0,0]);box(x-.12,x+.12,-.13,.13,1.01,1.04,light);}}
  approach=[[0,d+.45,0]];
 }else if(type==='podium'){
  for(const [x,h,col] of [[-.67,.46,accent],[0,.69,gold],[.67,.30,accent]]){box(x-.32,x+.32,-.36,.36,0,h,col);box(x-.33,x+.33,-.37,.37,h-.035,h+.025,light);display.push([x,0,h+.025]);const rank=x===0?1:x<0?3:2,segments={1:['b','c'],2:['a','b','g','e','d'],3:['a','b','g','c','d']}[rank];for(const seg of segments){const cx=x,cz=h*.51,yy=.361;const hs={a:.073,g:0,d:-.073};if(seg in hs)box(cx-.047,cx+.047,yy,yy+.008,cz+hs[seg]-.009,cz+hs[seg]+.009,cream);else{const xx=cx+(['b','c'].includes(seg)?-.047:.047),zz=cz+(['b','f'].includes(seg)?.037:-.037);box(xx-.009,xx+.009,yy,yy+.008,zz-.037,zz+.037,cream);}}}
 }else if(type==='ribbon'){rosette(b,state,accent);grip=[0,0,.31];}
 else if(type==='banner'||type==='bunting'){
  const w=type==='banner'?1.42:1.65,z=type==='banner'?2.12:.95;
  if(type==='banner')for(const s of [-1,1]){box(s*w-.16,s*w+.16,-.16,.16,0,.09,dark);rod([s*w,0,.09],[s*w,0,z+.2],.043,wood);lathe([[.07,z+.17],[.07,z+.22],[0,z+.30]],gold,8,[s*w,0,0]);}
  const ps=Array.from({length:13},(_,i)=>{let x=-w+2*w*i/12;return [x,0,z-.29*(1-(x/w)**2)];});path(ps,.012,dark,5);for(let i=1;i<12;i++)flag(b,...ps[i],i%2?accent:cream,.23);sockets=[ps[0],ps[12]];
 }else if(type==='sign'){
  for(const x of [-.31,.31])for(const s of [-1,1])rod([x,s*.31,0],[x,s*.055,.85],.035,wood,6);
  quad([-.36,.28,.15],[.36,.28,.15],[.36,.075,.79],[-.36,.075,.79],cream);
  if(state!=='blank'){const d=state==='arrowLeft'?1:-1,z=.47,pt=(x,h)=>[x,.28-(h-.15)*.205/.64+.008,h];quad(pt(-d*.23,z-.035),pt(d*.09,z-.035),pt(d*.09,z+.035),pt(-d*.23,z+.035),accent);tri(pt(d*.27,z),pt(d*.06,z-.12),pt(d*.06,z+.12),accent);}
  grip=[0,0,.85];
 }else if(type==='ticket'){
  const count=state==='stack'?5:1;for(let i=0;i<count;i++){let z=i*.012;box(-.16,.16,-.085,.085,z,z+.01,cream);box(-.14,.14,-.06,.06,z+.01,z+.012,accent);box(-.08,.085,-.012,.012,z+.012,z+.014,cream);box(.10,.114,-.06,.06,z+.012,z+.014,cream);}grip=[0,0,.025];
 }else if(type==='prize'){
  basket(b,0,0,.01,.31,.23,.23);path([[-.31,0,.24],[-.22,0,.44],[0,0,.52],[.22,0,.44],[.31,0,.24]],.022,dark,7);
  if(state==='filled'){for(const [x,y,c] of [[-.14,-.06,accent],[.13,-.07,gold],[0,.10,[.36,.58,.28]]])lathe([[0,.15],[.12,.18],[.135,.27],[.10,.35],[0,.38]],c,9,[x,y,0]);} grip=[0,0,.51];
 }else if(type==='bench'){
  legs(b,.63,.23,.43,.045);planks(b,.78,.32,.43,.07,5);for(const x of [-.65,.65])rod([x,-.25,.43],[x,-.32,.91],.045,wood);box(-.78,.78,-.33,-.25,.73,.89,light);display=[[-.46,0,.50],[0,0,.50],[.46,0,.50]];approach=[[0,.75,0]];
 }
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}return {type,state,team,data,triangles:data.length/18,bounds:{min,max},grip,support,sockets,approach,display};
}

// A farm landmark assembled from the booth and handcart used elsewhere.
export const FEED_STORE_POSITION=Object.freeze([8.1,1.85,0]);
export const FEED_STORE_LOOKOUT=Object.freeze([8.1,3.3]);
export const FEED_STORE_CART=Object.freeze([9.86,1.72,0]);
export const FEED_STORE_STATES=Object.freeze(['stocked','collected']);
export const FEED_STORE_COLLIDERS=Object.freeze([
 {kind:'box',x:FEED_STORE_POSITION[0],y:FEED_STORE_POSITION[1],w:2.28,h:1.62},
 {kind:'box',x:FEED_STORE_CART[0],y:FEED_STORE_CART[1]+.20,w:.96,h:1.65},
].map(Object.freeze));

function feedSack(b,x,y,z,scale,band){
 const burlap=[.78,.63,.40],fold=[.63,.48,.29],o=[x,y,z],rings=[[0,0],[.12,.005],[.18,.045],[.20,.19],[.18,.32],[.096,.39],[.055,.41],[.069,.44],[0,.452]];
 b.lathe(rings.map(([r,h])=>[r*scale,h*scale]),burlap,12,o);
 b.lathe([[.055,.401],[.065,.409],[.061,.429],[.053,.432]].map(([r,h])=>[r*scale,h*scale]),fold,12,o);
 b.box(x-.084*scale,x+.084*scale,y+.173*scale,y+.197*scale,z+.136*scale,z+.239*scale,band);
 for(const k of [-1,0,1])b.rod([x+k*.037*scale,y+.198*scale,z+.153*scale],[x+(k*.037+.012)*scale,y+.198*scale,z+.22*scale],.008*scale,cream,5);
}
function feedSign(b){
 b.box(-.62,.62,.698,.732,.630,.905,dark);
 b.box(-.58,.58,.73,.743,.660,.880,FAIR_TEAMS.green);
 const glyphs={F:['111','100','110','100','100'],E:['111','100','110','100','111'],D:['110','101','101','101','110']};
 const p=.032;
 // The counter faces +Y, so local X increases from right to left in front view.
 for(const [i,l] of [...'FEED'].entries())for(const [row,line] of glyphs[l].entries())for(const [j,v] of [...line].entries()){
  if(v==='1'){const x=(7-i*4-j)*p,z=.691+(4-row)*p;b.box(x,x+p,.743,.75,z,z+p,cream);}
 }
 for(const x of [-.405,.405])for(let k=0;k<3;k++)b.rod([x,.753,.70+k*.04],[x+(k%2?.037:-.037),.754,.74+k*.04],.009,gold,5);
}
export function feedStoreProps(status='stocked'){
 if(!FEED_STORE_STATES.includes(status))throw new RangeError('Unknown feed store art state');
 const counter=builder(),cart=builder();
 const paint=[[.36,.50,.26],[.62,.27,.16],[.27,.42,.53]];
 counter.append(fairMesh({type:'booth',state:'open',team:'green'}).data);
 feedSign(counter);
 // Small stock sacks stay on the rear shelf; only the front order changes.
 for(let i=0;i<3;i++)feedSack(counter,-.51+i*.49,-.24,.875,.82,paint[i]);
 cart.append(vehicleMesh({type:'handcart',team:'green'}).data);
 const target=status==='stocked'?counter:cart,z=status==='stocked'?1.011:.42,y=status==='stocked'?.58:0;
 for(const [i,x] of [-.18,.18].entries())feedSack(target,x,y,z,.75,paint[i+1]);
 return [{id:'feed-counter',position:FEED_STORE_POSITION,data:counter.finish()},{id:'feed-cart',position:FEED_STORE_CART,data:cart.finish()}];
}

// Shared fair booth used by two display setups. No toss physics or prizes awarded.
export const MIDWAY_POSITION=Object.freeze([11.83,7.67,0]);
export const MIDWAY_LOOKOUT=Object.freeze([11.87,9.29]);
export const MIDWAY_COLLIDER=Object.freeze({kind:'box',x:MIDWAY_POSITION[0],y:MIDWAY_POSITION[1],w:2.26,h:1.57});
export const MIDWAY_STATES=Object.freeze(['rings','stacked','scattered']);
export function midwayBoothMeshes(state='rings'){
 if(!MIDWAY_STATES.includes(state))throw new RangeError('Unknown midway booth setup');
 const b=builder(),floor=builder();
 const rings=state==='rings',panel=[.31,.23,.15],line=[.88,.82,.58];
 // One permanent striped shell and two swappable arrangements on its back shelf.
 b.append(fairMesh({type:'booth',state:'open',team:'red'}).data);
 b.append(sportsMesh(rings?{type:'ringToss',state:'rings',team:'gold',ringTeam:'blue'}:{type:'cans',state,team:'blue'}).data,[0,-.10,.871]);
 b.append(fairMesh({type:'prize',state:'filled',team:'gold'}).data,[-.75,.59,1.011],.3,0,.50);
 if(rings){
  for(let i=0;i<3;i++)b.append(sportsMesh({type:'ring',team:['blue','gold','green'][i]}).data,[.59+i*.012,.60,1.016+i*.037],i*.19,0,.91);
 }else{
  for(let i=0;i<3;i++)b.append(sportsMesh({type:'beanbag',team:['green','gold','red'][i]}).data,[.42+i*.176,.59,1.016],i*.21,0,.82);
 }
 // A raised symbol visible from the approach, even if the color isn't legible.
 b.box(-.44,.44,.70,.744,.52,.83,panel);
 b.box(-.40,.40,.744,.755,.553,.796,[.69,.51,.29]);
 if(rings){
  const a=Array.from({length:21},(_,i)=>[.101*Math.cos(i*TAU/20),.767,.675+.092*Math.sin(i*TAU/20)]);
  b.path(a,.015,cream,6);
  for(const x of [-.235,.235])b.box(x-.012,x+.012,.762,.778,.599,.747,cream);
 }else for(const [x,z] of [[-.139,.576],[0,.576],[.139,.576],[-.069,.658],[.069,.658],[0,.739]]){
  b.box(x-.050,x+.050,.76,.776,z,z+.047,cream);
 }
 // Chalk throw mark as a shallow dashed stripe, not a physical barrier.
 for(let i=0;i<7;i++){
  const x=-.72+i*.24;
  floor.box(x-.088,x+.088,1.43,1.472,.016,.020,line);
 }
 return {objects:b.finish(),ground:floor.finish()};
}

