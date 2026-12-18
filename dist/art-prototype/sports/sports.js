// Original low-poly party/sports equipment for Hillbilly Hoedown.
// +Z up, +Y forward. Game interaction anchors are model-local coordinates.
import {toolMesh} from '../tools/tools.js';
import {kitchenMesh} from '../kitchen/kitchen.js';
export const SPORTS_TEAMS={neutral:[.44,.40,.32],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const BOARD_PATTERNS=['classic','sunburst','split','patchwork'];
export const SPORTS_CATALOG={
 board:{label:'Cornhole board',states:BOARD_PATTERNS,use:'Individual board selection and shared courses',carry:'station'},
 beanbag:{label:'Beanbag',states:['ready','landed'],use:'Cornhole throwing',carry:'one-hand'},
 club:{label:'Homemade golf club',states:['putter','branch','broom','pan'],use:'Country golf and novelty club selection',carry:'two-hand'},
 golfBall:{label:'Golf ball',states:['white','team'],use:'Putting and course play',carry:'one-hand'},
 golfFlag:{label:'Golf cup & flag',states:['ready','flagOut'],use:'Golf hole marker',carry:'station'},
 horseshoe:{label:'Horseshoe',states:['ready'],use:'Horseshoe toss',carry:'one-hand'},
 ringToss:{label:'Ring toss stand',states:['rings','empty'],use:'Ring tossing',carry:'station'},
 cans:{label:'Can stack',states:['stacked','scattered'],use:'Stacking, throwing and party booth targets',carry:'station'},
 target:{label:'Throwing target',states:['ready'],use:'Beanbags and produce accuracy games',carry:'station'},
 baton:{label:'Relay baton',states:['ready'],use:'Relay and obstacle races',carry:'one-hand'},
 ring:{label:'Toss ring',states:['ready'],use:'Individual ring toss projectile',carry:'one-hand'},
 stake:{label:'Horseshoe stake',states:['ready'],use:'Horseshoe scoring point',carry:'station'},
 looseCan:{label:'Individual can',states:['upright','knocked'],use:'Stacking and knockdown games',carry:'one-hand'}
};
const wood=[.65,.46,.26],light=[.78,.59,.36],darkwood=[.43,.29,.16],cream=[.96,.91,.76],iron=[.30,.34,.33],steel=[.63,.66,.64],leaf=[.31,.52,.27],red=[.76,.20,.17];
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
function torus(b,position,R,r,col,n=20){const pts=Array.from({length:n+1},(_,i)=>[position[0]+R*Math.cos(i*TAU/n),position[1]+R*Math.sin(i*TAU/n),position[2]]);b.path(pts,r,col,6);}
function can(b,pos,team,tilt=0,angle=0){const q=builder();q.lathe([[0,.006],[.084,.006],[.089,.016],[.086,.19],[.088,.207],[0,.207]],steel,12);q.lathe([[.086,.045],[.090,.048],[.090,.159],[.086,.162]],team,12);q.lathe([[.076,.208],[.081,.211],[.081,.216],[.071,.216]],cream,12);q.rod([-.018,0,.219],[.018,0,.219],.010,iron,6);b.append(q.finish(),pos,angle,tilt);}
function ball(b,center,r,col){const rings=Array.from({length:9},(_,j)=>[r*Math.sin(Math.PI*j/8),r*(1-Math.cos(Math.PI*j/8))]);b.lathe(rings,col,12,[center[0],center[1],center[2]-r]);}
export function sportsMesh({type='board',team='red',state,boardColor,ringTeam}={}){
 const spec=SPORTS_CATALOG[type],accent=SPORTS_TEAMS[team];if(!spec||!accent)throw Error('Unknown sports asset or team');state??=spec.states[0];if(!spec.states.includes(state))throw Error('Unknown sport item state');
 const design=SPORTS_TEAMS[boardColor??team],ringAccent=SPORTS_TEAMS[ringTeam??team];if(!design||!ringAccent)throw Error('Unknown board or ring color');
 const b=builder(),{tri,quad,box,rod,path,lathe,append}=b;
 let grip=null,support=null,hitPoint=null,goal=null,targetZones=[],spawnPoints=[];
 if(type==='board'){
  // Rectangular inclined deck with a physical through-hole. Exact same hole geometry in all patterns.
  const W=.61,L=1.21,hy=.32,r=.112,z=y=>.09+(y+L/2)/L*.30;
  // Angles include rays through every outer corner, so the rim remains exactly rectangular.
  const angles=Array.from({length:32},(_,i)=>i*TAU/32);for(const x of [-W/2,W/2])for(const y of [-L/2,L/2]){let a=Math.atan2(y-hy,x);if(a<0)a+=TAU;angles.push(a);}angles.sort((a,c)=>a-c);
  function point(a,outer,low=0){let dx=Math.cos(a),dy=Math.sin(a),t=outer?Math.min(dx>0?(W/2)/dx:dx<0?(-W/2)/dx:Infinity,dy>0?(L/2-hy)/dy:dy<0?(-L/2-hy)/dy:Infinity):r;let x=dx*t,y=hy+dy*t;return [x,y,z(y)-low];}
  function paint(i,a){if(state==='classic')return light;if(state==='sunburst')return i%2?cream:design;if(state==='split')return Math.cos(a)>0?design:cream;return (Math.floor((a+TAU/16)/(TAU/8))%2)?design:darkwood;}
  for(let i=0;i<angles.length;i++){const a=angles[i],c=angles[(i+1)%angles.length],P=point(a,true),Q=point(c,true),R=point(c,false),S=point(a,false),p=point(a,true,.055),q=point(c,true,.055),r0=point(c,false,.055),s=point(a,false,.055),col=paint(i,a);quad(P,Q,R,S,col);quad(p,s,r0,q,wood);quad(P,p,q,Q,design);quad(S,R,r0,s,darkwood);}
  // Structural supports under the board, outside its hole; unobstructed beneath.
  for(const x of [-.26,.26]){box(x-.027,x+.027,.36,.44,.015,z(.40)-.055,darkwood);box(x-.026,x+.026,-.59,-.50,.01,z(-.52)-.052,darkwood);}
  goal={kind:'throughHole',center:[0,hy,z(hy)],radius:r,normal:[0,-.30/L,1],deck:{width:W,length:L,frontHeight:z(-L/2),rearHeight:z(L/2)}};
  spawnPoints=[[0,-2.7,0]];
 }else if(type==='beanbag'){
  const h=state==='landed'?.035:.071,poly=[[-.084,-.067],[.084,-.067],[.106,-.041],[.106,.041],[.084,.067],[-.084,.067],[-.106,.041],[-.106,-.041]];
  const p=(i,z,s)=>[poly[i][0]*s,poly[i][1]*s,z];
  for(let i=0;i<8;i++){let j=(i+1)%8;quad(p(i,.01,.89),p(j,.01,.89),p(j,h*.50,1),p(i,h*.50,1),accent);quad(p(i,h*.50,1),p(j,h*.50,1),p(j,h,.88),p(i,h,.88),accent);tri([0,0,h+.009],p(i,h,.88),p(j,h,.88),accent);tri([0,0,.01],p(j,.01,.89),p(i,.01,.89),accent);rod(p(i,h*.50,1),p(j,h*.50,1),.004,cream,5);}
  grip=[0,0,h*.5];
 }else if(type==='club'){
  if(state==='putter'){rod([0,0,.085],[0,0,1.27],.023,.016,wood,8);rod([0,0,.95],[0,0,1.22],.036,.036,accent,8);box(-.19,.12,-.045,.045,.015,.11,iron);box(-.19,.12,.045,.054,.03,.096,steel);grip=[0,0,1.10];support=[0,0,.98];hitPoint=[-.04,.054,.065];}
  else if(state==='branch'){path([[0,0,1.20],[.02,.01,.96],[-.035,0,.65],[.03,.04,.35],[.16,.05,.11],[.28,.06,.085]],.034,darkwood,7);rod([.16,.05,.11],[.36,.095,.10],.052,.038,wood,8);rod([0,0,1.20],[.02,.01,.96],.042,accent,8);grip=[.01,.005,1.08];support=[.02,.01,.96];hitPoint=[.29,.095,.10];}
  else if(state==='broom'){const m=toolMesh({type:'broom',team});append(m.data);grip=[0,0,.93];support=[0,0,.75];hitPoint=[0,.02,.12];}
  else {const m=kitchenMesh({type:'fryingPan',state:'empty',team});append(m.data);grip=[.44,0,.09];support=null;hitPoint=[-.20,0,.09];}
 }else if(type==='golfBall'){
  ball(b,[0,0,.062],.062,state==='white'?cream:accent);grip=[0,0,.062];
 }else if(type==='golfFlag'){
  // Visible cup and grass practice insert, deliberately open recess.
  lathe([[.0,.008],[.24,.008],[.25,.035],[.088,.035],[.075,.045],[.075,.013],[0,.013]],leaf,24);
  lathe([[.075,.013],[.080,.013],[.085,.045],[.075,.045]],cream,16);
  if(state==='ready'){rod([0,0,.017],[0,0,1.08],.018,steel,8);quad([0,0,.79],[.35,0,.89],[0,0,1.05],[0,0,.79],accent);tri([0,.006,.79],[0,.006,1.05],[.35,.006,.89],accent);}
  goal={kind:'cup',center:[0,0,.035],radius:.075};grip=null;spawnPoints=[[0,-1.8,0]];
 }else if(type==='horseshoe'){
  // Actual open horseshoe arc, with raised nail impressions.
  const N=16,R=.17,r=.108,start=-.23,end=Math.PI+.23,p=(a,s,h)=>[s*Math.cos(a),s*Math.sin(a),h];for(let i=0;i<N;i++){let a=start+(end-start)*i/N,c=start+(end-start)*(i+1)/N;quad(p(a,r,.025),p(c,r,.025),p(c,R,.025),p(a,R,.025),steel);quad(p(a,r,.005),p(a,R,.005),p(c,R,.005),p(c,r,.005),iron);quad(p(a,R,.005),p(a,R,.025),p(c,R,.025),p(c,R,.005),iron);quad(p(a,r,.005),p(c,r,.005),p(c,r,.025),p(a,r,.025),iron);}
  for(const a of [start,end])quad(p(a,r,.005),p(a,R,.005),p(a,R,.025),p(a,r,.025),accent);
  for(let i=1;i<7;i++){let a=start+(end-start)*i/7;box(.139*Math.cos(a)-.008,.139*Math.cos(a)+.008,.139*Math.sin(a)-.008,.139*Math.sin(a)+.008,.025,.029,iron);}
  grip=[-.14,.005,.016];
 }else if(type==='ringToss'){
  // Three scoring posts with distinct ring-coded targets; optional loose rings.
  box(-.48,.48,-.34,.34,.015,.08,wood);for(const [x,y,H] of [[-.30,.10,.28],[0,-.10,.42],[.30,.10,.28]]){rod([x,y,.08],[x,y,H],.030,cream,10);rod([x,y,H-.05],[x,y,H],.033,design,10);targetZones.push({center:[x,y,H],radius:.031});}
  if(state==='rings'){torus(b,[-.23,-.15,.102],.106,.017,ringAccent);torus(b,[.23,-.15,.102],.106,.017,[.93,.68,.19]);}
  spawnPoints=[[0,-1.8,0]];
 }else if(type==='cans'){
  box(-.44,.44,-.21,.21,.04,.10,wood);for(const x of [-.35,.35])box(x-.04,x+.04,-.16,.16,0,.04,darkwood);
  if(state==='stacked'){for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){let p=[(i-(2-j)/2)*.19,0,.10+j*.217];can(b,p,accent);targetZones.push({center:[p[0],p[1],p[2]+.10],radius:.089});}}
  else for(let i=0;i<6;i++){let x=(i%3-1)*.27,y=Math.floor(i/3)*.16-.23;can(b,[x,y,.10],accent,i%2?Math.PI/2:0,.2*i);}
  spawnPoints=[[0,-2,0]];
 }else if(type==='target'){
  // Freestanding circular target for tossed produce or beanbags.
  for(const s of [-1,1])rod([s*.38,-.23,.04],[s*.20,0,.86],.045,wood);
  rod([0,-.55,.04],[0,0,.77],.045,wood);
  const p=(a,r,y)=>[r*Math.cos(a),y,.85+r*Math.sin(a)],N=24;
  for(const [outer,inner,col] of [[.38,.30,wood],[.30,.21,cream],[.21,.12,design],[.12,0,cream]])for(let i=0;i<N;i++){let a=i*TAU/N,c=(i+1)*TAU/N;quad(p(a,outer,.055),p(c,outer,.055),p(c,inner,.055),p(a,inner,.055),col);if(outer===.38)quad(p(a,outer,-.025),p(c,outer,-.025),p(c,outer,.055),p(a,outer,.055),darkwood);}
  targetZones=[{center:[0,.055,.85],radii:[.12,.21,.30,.38]}];spawnPoints=[[0,-2.0,0]];
 }else if(type==='ring'){
  torus(b,[0,0,.019],.106,.019,ringAccent);grip=[.106,0,.019];
 }else if(type==='stake'){
  box(-.20,.20,-.20,.20,.008,.055,light);rod([0,0,.055],[0,0,.40],.027,iron,10);rod([0,0,.355],[0,0,.40],.029,accent,10);
  goal={kind:'stake',center:[0,0,.23],radius:.027};spawnPoints=[[0,-2,0]];
 }else if(type==='looseCan'){
  if(state==='upright'){can(b,[0,0,0],accent);grip=[0,0,.10];}else{can(b,[0,0,.09],accent,Math.PI/2);grip=[0,-.10,.09];}
 }else if(type==='baton'){
  lathe([[0,.014],[.034,.014],[.043,.025],[.043,.34],[.034,.355],[0,.355]],accent,12);
  for(const z of [.045,.29])lathe([[.043,z],[.045,z+.006],[.045,z+.027],[.043,z+.03]],cream,12);
  grip=[0,0,.17];
 }
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,state,team,boardColor:boardColor??team,data,triangles:data.length/18,bounds:{min,max},carry:spec.carry,grip,support,hitPoint,goal,targetZones,spawnPoints};
}

// Two opposing boards plus chalk pitcher's marks. This is scenery, not a toss simulator.
export const CORNHOLE_YARD=Object.freeze([-3.15,3.05,0]);
export const CORNHOLE_LOOKOUT=Object.freeze([-1.62,3.53]);
export const CORNHOLE_STATES=Object.freeze(['ready','scattered']);
const boardSpacing=1.40;
export const CORNHOLE_COLLIDERS=Object.freeze([-1,1].flatMap(side=>[
 {kind:'box',x:CORNHOLE_YARD[0],y:CORNHOLE_YARD[1]+side*boardSpacing,w:.61,h:1.21},
 {kind:'box',x:CORNHOLE_YARD[0]+side*.70,y:CORNHOLE_YARD[1]+side*boardSpacing,w:.34,h:.32},
]).map(Object.freeze));

export function cornholeYardMeshes(state='ready'){
 if(!CORNHOLE_STATES.includes(state))throw new RangeError('Unknown cornhole art state');
 const props=builder(),field=builder();
 const chalk=[.90,.86,.67],grass=[.37,.46,.24];
 for(let i=0;i<10;i++){
  const y=-2.26+i*.451,w=1.06+Math.sin(i*2.2)*.038;
  field.quad([-w,y,.016],[w,y,.016],[w,y+.451,.016],[-w,y+.451,.016],grass.map(v=>v*(.95+i%2*.047)));
 }
 for(const side of [-1,1]){
  const y=side*boardSpacing,angle=side===1?0:Math.PI,team=side===1?'blue':'red',other=side===1?'gold':'green';
  props.append(sportsMesh({type:'board',team,state:side===1?'sunburst':'split',ringTeam:other}).data,[0,y,.025],angle);
  const line=y-side*.48;
  for(const x of [-.71,.71])field.box(x-.30,x+.30,line-.027,line+.027,.019,.024,chalk);
  const cx=side*.70;
  props.box(cx-.17,cx+.17,y-.16,y+.16,.025,.076,darkwood);
  for(const x of [cx-.151,cx+.151])props.box(x-.019,x+.019,y-.16,y+.16,.075,.153,wood);
  for(const dy of [-.143,.143])props.box(cx-.168,cx+.168,y+dy-.015,y+dy+.015,.075,.153,light);
  for(let i=0;i<4;i++){
   const bag=sportsMesh({type:'beanbag',team:i%2?other:team,state:'landed'}).data;
   if(state==='ready'||i<2){
    props.append(bag,[cx+(i%2?.064:-.064),y+(i<2?-.056:.056),.077],i%2?.14:-.12,0,.62);
   }else if(i===2){
    // Deck height from the board's own slope; the bag sits below the hole.
    const v=-.28,slope=Math.atan2(.30,1.21);
    props.append(bag,[-side*.087,y+side*v,.025+.09+(v+.605)*.30/1.21],angle,slope,.86);
   }else props.append(bag,[-side*.52,y-side*.78,.025],angle+.35,0,.89);
  }
 }
 return {ground:field.finish(),objects:props.finish()};
}
