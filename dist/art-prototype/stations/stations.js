// Original low-poly farmhouse furniture. Z up, +Y is the access/front side.
// Interaction anchors, floor footprints and prop sockets are local coordinates.
import {kitchenMesh} from '../kitchen/kitchen.js';
import {produceMesh} from '../produce/produce.js';
import {pieMesh} from '../pie/pie.js';
export const STATION_FINISHES={
 oak:{wood:[.59,.40,.24],light:[.77,.57,.35],paint:[.44,.54,.35],trim:[.88,.81,.62]},
 cream:{wood:[.58,.39,.23],light:[.76,.57,.35],paint:[.86,.81,.65],trim:[.96,.90,.75]},
 blue:{wood:[.54,.37,.23],light:[.73,.55,.34],paint:[.35,.54,.63],trim:[.80,.87,.85]}
};
export const STATION_CATALOG={
 range:{label:'Farmhouse range',states:['closed','open','hot'],use:'Frying and stove-top cooking',size:[1.40,.88,1.22],access:[0,.91,0],sockets:[{type:'fryingPan',state:'eggs',position:[-.34,-.14,.97],angle:Math.PI/2},{type:'cookingPot',state:'covered',position:[.34,.10,.97]}]},
 breadOven:{label:'Brick bread oven',states:['closed','open','hot'],use:'Bread and pie baking',size:[1.55,1.00,2.22],access:[0,.98,0],sockets:[{type:'bakingTray',state:'cookies',position:[0,.07,.69]}]},
 sink:{label:'Wash station',states:['empty','filled'],use:'Washing ingredients and tools',size:[1.35,.80,1.30],access:[0,.82,0],sockets:[]},
 prepTable:{label:'Preparation table',states:['ready'],use:'Cutting, mixing and assembly',size:[1.95,1.04,.94],access:[0,.92,0],sockets:[{type:'cuttingBoard',state:'ingredients',position:[-.49,.06,.92]},{type:'bowl',state:'batter',position:[.51,-.12,.92]},{type:'rollingPin',state:'ready',position:[.45,.33,.92]}]},
 shelf:{label:'Open pantry shelf',states:['ready'],use:'Ingredient storage',size:[1.32,.55,1.94],access:[0,.71,0],sockets:[{type:'milk',kind:'produce',state:'sealed',position:[-.30,0,.46]},{type:'apple',kind:'produce',state:'whole',position:[.26,0,.46]},{type:'potato',kind:'produce',state:'whole',position:[-.28,0,1.00]},{type:'bowl',state:'empty',position:[.27,0,1.00]},{type:'egg',kind:'produce',state:'whole',position:[0,0,1.54]}]},
 cupboard:{label:'Pantry cupboard',states:['closed','open'],use:'Store recipes and supplies',size:[1.25,.62,1.91],access:[0,.78,0],sockets:[{type:'bowl',state:'empty',position:[-.25,0,.58]},{type:'milk',kind:'produce',state:'sealed',position:[.29,0,1.10]}]},
 diningTable:{label:'Supper table',states:['ready'],use:'Serving and shared meals',size:[1.68,1.04,.88],access:[0,.94,0],sockets:[{type:'bakingTray',state:'cookies',position:[-.18,0,.88]},{type:'milk',kind:'produce',state:'sealed',position:[.57,-.19,.88]}]},
 stool:{label:'Wooden stool',states:['ready'],use:'Seating and farmhouse decor',size:[.54,.54,.62],access:[0,.63,0],sockets:[]}
};
const iron=[.23,.25,.24],metal=[.53,.57,.56],cream=[.92,.89,.78],brick=[.66,.35,.23],mortar=[.65,.59,.47],black=[.15,.16,.15],heat=[.99,.42,.12];
function builder(){
 const out=[];
 function tri(a,b,c,col){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-10)return;const shade=.76+.24*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function lathe(rings,col,n=14,o=[0,0,0]){const p=(j,i)=>[o[0]+rings[j][0]*Math.cos(i*2*Math.PI/n),o[1]+rings[j][0]*Math.sin(i*2*Math.PI/n),o[2]+rings[j][1]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function rod(a,b,r,col,n=8){const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],w=unit(b.map((v,i)=>v-a[i])),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*2*Math.PI/n)+v[k]*Math.sin(i*2*Math.PI/n)));for(let i=0;i<n;i++){quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),col);tri(a,p(a,i+1),p(a,i),col);tri(b,p(b,i),p(b,i+1),col);}}
 function path(points,r,col){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,6);}
 function append(data,pos=[0,0,0],angle=0){const c=Math.cos(angle),s=Math.sin(angle);for(let i=0;i<data.length;i+=6)out.push(data[i]*c-data[i+1]*s+pos[0],data[i]*s+data[i+1]*c+pos[1],data[i+2]+pos[2],data[i+3],data[i+4],data[i+5]);}
 return {tri,quad,box,lathe,rod,path,append,finish:()=>new Float32Array(out)};
}
function planks(b,x,y,z,w,d,col,n=5){for(let i=0;i<n;i++){const a=x-w/2+i*w/n;b.box(a+.003,a+w/n-.003,y-d/2,y+d/2,z-.055,z,col.map(v=>v*(.96+.04*Math.cos(i*2.4))));}}
function legs(b,w,d,h,p){for(const x of [-w/2+.09,w/2-.09])for(const y of [-d/2+.09,d/2-.09])b.box(x-.05,x+.05,y-.05,y+.05,0,h,p.wood);}
function panelDoor(b,{x0,x1,y,z0,z1,open,p,side=1}){const sub=builder();sub.box(x0,x1,y,y+.055,z0,z1,p.paint);sub.box(x0+.06,x1-.06,y+.055,y+.065,z0+.07,z1-.07,p.wood);sub.box(x0+.09,x1-.09,y+.065,y+.08,z0+.10,z1-.10,p.paint);const k=side===1?x1-.09:x0+.09;sub.rod([k,y+.08,(z0+z1)/2],[k,y+.13,(z0+z1)/2],.029,metal);let a=open?side*Math.PI/2:0;const pivot=side===1?[x0,y,0]:[x1,y,0],d=sub.finish();for(let i=0;i<d.length;i+=6){d[i]-=pivot[0];d[i+1]-=pivot[1]}b.append(d,pivot,a);}
function ovenDoor(b,x0,x1,y,z0,z1,open){const d=builder();d.box(x0,x1,y,y+.055,z0,z1,iron);d.box(x0+.09,x1-.09,y+.055,y+.067,z0+.11,z1-.12,black);d.rod([x0+.11,y+.105,z1-.075],[x1-.11,y+.105,z1-.075],.028,metal);
 const data=d.finish();if(open){for(let i=0;i<data.length;i+=6){const t=data[i+1]-y,h=data[i+2]-z0;data[i+1]=y+h;data[i+2]=z0-t;}}b.append(data);}
export function stationMesh({type='range',state,finish='oak',props=false}={}){
 const spec=STATION_CATALOG[type],p=STATION_FINISHES[finish];if(!spec||!p)throw Error('Unknown station/finish');state??=spec.states[0];if(!spec.states.includes(state))throw Error('Unknown station state');
 const b=builder(),{box,lathe,path,rod}=b;
 if(type==='range'){
  legs(b,1.35,.81,.13,p);
  // Real oven cavity with interior floor, rear and side walls.
  box(-.69,.69,-.42,.40,.12,.28,p.paint);
  box(-.69,-.54,-.42,.40,.28,.73,p.paint);box(.54,.69,-.42,.40,.28,.73,p.paint);
  box(-.54,.54,-.42,-.33,.28,.73,iron);box(-.54,.54,-.33,.40,.68,.92,p.paint);
  box(-.54,.54,-.33,.40,.28,.30,iron);box(-.54,.54,-.33,-.32,.30,.68,black);
  box(-.57,-.52,.40,.45,.28,.70,iron);box(.52,.57,.40,.45,.28,.70,iron);
  box(-.57,.57,.40,.45,.66,.73,iron);
  box(-.69,.69,-.45,.45,.92,.97,iron);
  for(const x of [-.34,.34])for(const y of [-.18,.17]){
   lathe([[.03,0],[.16,0],[.17,.012],[.15,.025],[0,.025]],metal,16,[x,y,.972]);
   lathe([[.04,0],[.11,0],[.115,.014],[.08,.02]],state==='hot'?heat:iron,14,[x,y,.997]);
  }
  box(-.69,.69,-.43,-.35,.97,1.20,p.paint);box(-.63,.63,-.352,-.342,1.06,1.15,iron);
  for(let i=0;i<4;i++){let x=-.45+i*.30;rod([x,.405,.805],[x,.477,.805],.055,iron);}
  ovenDoor(b,-.57,.57,.46,.28,.68,state==='open');
  box(-.60,.60,.40,.44,.14,.21,p.trim);
 }else if(type==='breadOven'){
  // Masonry pedestal and genuinely open chamber.
  box(-.75,.75,-.49,.49,.0,.13,mortar);
  for(const x of [-.57,.57])box(x-.15,x+.15,-.43,.43,.13,.61,brick);
  box(-.75,.75,-.48,.48,.61,.69,mortar);
  box(-.72,-.52,-.46,.47,.69,1.35,brick);box(.52,.72,-.46,.47,.69,1.35,brick);
  box(-.52,.52,-.46,-.30,.69,1.35,brick);
  // Segmented barrel vault; broad polygon arch with visible masonry joints.
  const N=12;
  for(let i=0;i<N;i++){const a=i*Math.PI/N+.008,c=(i+1)*Math.PI/N-.008,P=(r,t,y)=>[r*Math.cos(t),y,1.34+r*Math.sin(t)];
   for(const y of [-.46,.47])b.quad(P(.52,a,y),P(.52,c,y),P(.72,c,y),P(.72,a,y),brick);
   b.quad(P(.52,a,-.46),P(.52,c,-.46),P(.52,c,.47),P(.52,a,.47),brick);
   b.quad(P(.72,c,-.46),P(.72,a,-.46),P(.72,a,.47),P(.72,c,.47),brick.map(v=>v*(.94+.06*Math.cos(i))));
  }
  // Rear arch infill and compact flue.
  for(let i=0;i<N;i++){let a=i*Math.PI/N,c=(i+1)*Math.PI/N;b.tri([0,-.31,1.34],[.52*Math.cos(a),-.31,1.34+.52*Math.sin(a)],[.52*Math.cos(c),-.31,1.34+.52*Math.sin(c)],brick);}
  box(-.16,.16,-.35,-.09,1.92,2.16,brick);box(-.19,.19,-.38,-.06,2.16,2.22,mortar);
  if(state==='closed'){// flat iron lower door and shaped arch cap
   box(-.51,.51,.48,.525,.69,1.34,iron);for(let i=0;i<N;i++){let a=i*Math.PI/N,c=(i+1)*Math.PI/N;b.tri([0,.527,1.34],[.51*Math.cos(a),.527,1.34+.51*Math.sin(a)],[.51*Math.cos(c),.527,1.34+.51*Math.sin(c)],iron);}
   rod([-.18,.55,1.13],[.18,.55,1.13],.029,metal);
  }else if(state==='hot'){for(let i=0;i<5;i++){let x=-.34+i*.15;box(x-.05,x+.05,-.25,-.10,.69,.73,heat);b.tri([x-.048,-.16,.73],[x+.045,-.16,.73],[x,-.16,.89+(i%2)*.05],heat);}}
 }else if(type==='sink'){
  legs(b,1.30,.76,.86,p);box(-.63,.63,-.36,.36,.12,.79,p.paint);
  panelDoor(b,{x0:-.56,x1:-.015,y:.36,z0:.20,z1:.72,p,open:false,side:1});panelDoor(b,{x0:.015,x1:.56,y:.36,z0:.20,z1:.72,p,open:false,side:-1});
  // Actual rectangular hollow basin (wall pieces and bottom, not a solid cap).
  box(-.68,.68,-.40,.40,.78,.82,cream);box(-.68,-.49,-.40,.40,.82,.98,cream);box(.49,.68,-.40,.40,.82,.98,cream);
  box(-.49,.49,-.40,-.29,.82,.98,cream);box(-.49,.49,.29,.40,.82,.98,cream);box(-.48,.48,-.28,.28,.82,.84,metal);
  lathe([[0,.842],[.055,.842],[.058,.85]],iron,12);
  path([[0,-.34,.98],[0,-.34,1.22],[0,-.24,1.30],[0,-.08,1.30],[0,.025,1.22]],.037,metal);
  rod([-.15,-.33,1.01],[-.15,-.33,1.09],.035,iron);rod([.15,-.33,1.01],[.15,-.33,1.09],.035,iron);
  if(state==='filled')box(-.485,.485,-.285,.285,.89,.90,[.37,.68,.78]);
 }else if(type==='prepTable'||type==='diningTable'){
  const w=type==='prepTable'?1.95:1.68,d=1.04,h=type==='prepTable'?.92:.88;
  legs(b,w,d,h-.055,p);planks(b,0,0,h,w,d,p.light,6);
  box(-w/2+.05,w/2-.05,-d/2+.06,-d/2+.13,h-.20,h-.05,p.paint);box(-w/2+.05,w/2-.05,d/2-.13,d/2-.06,h-.20,h-.05,p.paint);
  for(const x of [-w/2+.06,w/2-.13])box(x,x+.07,-d/2+.08,d/2-.08,h-.20,h-.05,p.paint);
  if(type==='prepTable'){planks(b,0,0,.28,w-.22,d-.18,p.light,5);box(-.40,.40,.415,.47,h-.21,h-.065,p.wood);rod([-.15,.49,h-.14],[.15,.49,h-.14],.023,metal);}
  else{box(-w/2+.12,w/2-.12,-.035,.035,.19,.26,p.wood);for(const x of [-w/2+.12,w/2-.12])box(x-.04,x+.04,-d/2+.12,d/2-.12,.19,.26,p.wood);}
 }else if(type==='shelf'||type==='cupboard'){
  const w=type==='shelf'?1.32:1.25,d=type==='shelf'?.55:.62,h=1.91;
  for(const x of [-w/2+.035,w/2-.035])box(x-.035,x+.035,-d/2,d/2,.06,h,p.paint);
  box(-w/2,w/2,-d/2,-d/2+.055,.06,h,p.wood);
  for(const z of type==='shelf'?[.14,.46,1.00,1.54,1.91]:[.14,.58,1.10,1.60,1.91])planks(b,0,0,z,w,d,p.light,4);
  box(-w/2-.025,w/2+.025,-d/2-.02,d/2+.04,h,h+.055,p.trim);
  box(-w/2,w/2,-d/2,d/2,.04,.08,p.paint);
  if(type==='cupboard'){panelDoor(b,{x0:-w/2+.035,x1:-.012,y:d/2,z0:.17,z1:1.85,p,open:state==='open',side:1});panelDoor(b,{x0:.012,x1:w/2-.035,y:d/2,z0:.17,z1:1.85,p,open:state==='open',side:-1});}
 }else if(type==='stool'){
  for(const x of [-1,1])for(const y of [-1,1])rod([x*.22,y*.22,.035],[x*.16,y*.16,.55],.045,p.wood);
  for(const a of [-1,1]){rod([-.18,a*.18,.22],[.18,a*.18,.22],.025,p.wood);rod([a*.18,-.18,.22],[a*.18,.18,.22],.025,p.wood);}
  lathe([[0,.53],[.24,.53],[.27,.555],[.27,.60],[.24,.62],[0,.62]],p.light,16);lathe([[.26,.55],[.273,.56],[.273,.58],[.26,.59]],p.paint,16);
 }
 // Decor uses actual previously built mesh functions, not new placeholder models.
 const visible=props&&!(type==='cupboard'&&state==='closed')&&!(type==='breadOven'&&state==='closed');
 if(visible)for(const slot of spec.sockets){const m=slot.kind==='produce'?produceMesh({type:slot.type,state:slot.state}):kitchenMesh({type:slot.type,state:slot.state});b.append(m.data,slot.position,slot.angle||0);}
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {data,triangles:data.length/18,type,state,finish,access:[...spec.access],sockets:spec.sockets.map(s=>({...s,position:[...s.position]})),footprint:{width:spec.size[0],depth:spec.size[1]},bounds:{min,max}};
}

// Scenic supper spot for the walkable ranch. This does not ring or score.
export const SUPPER_TABLE=Object.freeze([-3.1,-5,0]);
export const SUPPER_BELL=Object.freeze([-4.31,-5.08,0]);
export const SUPPER_BENCHES=Object.freeze([-1.04,1.04].map(y=>Object.freeze([SUPPER_TABLE[0],SUPPER_TABLE[1]+y,0])));
export const SUPPER_LOOKOUT=Object.freeze([-2.0,-3.65]);
export const SUPPER_COLLIDERS=Object.freeze([
 {kind:'box',x:SUPPER_TABLE[0],y:SUPPER_TABLE[1],w:1.68,h:1.04},
 ...SUPPER_BENCHES.map(([x,y])=>({kind:'box',x,y,w:1.56,h:.66})),
 {kind:'circle',x:SUPPER_BELL[0],y:SUPPER_BELL[1],r:.19},
].map(Object.freeze));
export const SUPPER_STATES=Object.freeze(['waiting','served']);

export function supperBellMesh(){
 const b=builder(),gold=[.71,.49,.20],lip=[.87,.65,.28],p=STATION_FINISHES.oak;
 b.box(-.085,.085,-.085,.085,0,1.67,p.wood);
 b.box(-.107,.107,-.108,.108,1.63,1.72,p.light);
 b.rod([0,0,1.28],[.36,0,1.51],.031,iron);
 b.rod([0,0,1.54],[.36,0,1.54],.038,iron);
 b.lathe([[.031,1.51],[.059,1.48],[.105,1.44],[.12,1.33],[.152,1.26],[.197,1.22],[.19,1.18],[.163,1.19],[.12,1.27],[.087,1.40],[.051,1.44]],gold,20,[.36,0,0]);
 b.lathe([[.193,1.182],[.20,1.20],[.197,1.22]],lip,20,[.36,0,0]);
 b.rod([.36,0,1.47],[.36,0,1.15],.028,iron);
 b.lathe([[.02,1.11],[.05,1.139],[.05,1.175],[.02,1.19]],iron,10,[.36,0,0]);
 b.path([[.36,0,1.125],[.38,.01,.92],[.37,.028,.63]],.012,[.76,.66,.44]);
 b.path([[.37,.028,.63],[.42,.03,.57],[.38,.04,.53],[.33,.04,.56],[.37,.028,.63]],.011,[.76,.66,.44]);
 return {data:b.finish()};
}
export function supperSpreadMesh(state='served'){
 if(!SUPPER_STATES.includes(state))throw new RangeError('Invalid supper art condition');
 const b=builder(),linen=[.70,.23,.20],stripe=[.95,.79,.61],plate=[.95,.87,.68],blue=[.27,.49,.56];
 b.box(-.86,.86,-.118,.118,.882,.889,linen);
 for(const y of [-.089,-.065,.061,.085])b.box(-.862,.862,y,y+.012,.889,.891,stripe);
 for(const x of [-.874,.862])b.box(x,x+.012,-.118,.118,.755,.891,linen);
 for(const x of [-.52,.52])for(const y of [-.30,.30]){
  b.lathe([[0,.883],[.082,.883],[.104,.893],[.123,.917],[.109,.923],[.08,.902],[0,.902]],plate,16,[x,y,0]);
  b.lathe([[.115,.918],[.120,.921],[.124,.917]],blue,16,[x,y,0]);
 }
 if(state==='served'){
  b.append(pieMesh({flavor:'cherry'}).data.map((v,i)=>i%6<3?v*.63:v),[0,0,.891],.51);
  for(const x of [-.42,.42])b.append(produceMesh({type:'apple',state:'whole'}).data.map((v,i)=>i%6<3?v*.74:v),[x,0,.889]);
 }
 return {data:b.finish()};
}

// Open-front Pie Cookin’ landmark. This is a scenery mesh; the game doorway
// remains the existing walk-up point in farm-route.mjs.
export const BAKE_STAND_POSITION=Object.freeze([-6.13,-2.99,0]);
export const BAKE_STAND_COLLIDER=Object.freeze({kind:'box',x:BAKE_STAND_POSITION[0],y:-2.96,w:1.12,h:.98});
export const BAKE_STAND_LAMP=Object.freeze({position:Object.freeze([-6.591,-2.48,1.37]),radius:2.4,color:Object.freeze([1,.72,.39]),intensity:1.35});

export function bakeStandMesh(){
 const b=builder(),lamp=builder(),p=STATION_FINISHES.blue;
 const trim=[.90,.82,.63], siding=[.32,.48,.50],roof=[.42,.23,.21],edge=[.55,.29,.24];
 // Narrow timber shell with an open service window and a real overhang.
 b.box(-.59,.59,-.50,.44,.015,.075,p.wood);
 for(const x of [-.545,.545]){
  b.box(x-.031,x+.031,-.47,.41,.077,1.55,siding);
  b.box(x-.046,x+.046,.36,.447,.076,1.56,p.wood);
 }
 for(let j=0;j<10;j++)b.box(-.52,.52,-.49,-.442,.08+j*.14,.211+j*.14,siding.map(v=>v*(j%2?.92:1)));
 for(let i=0;i<6;i++)b.box(-.53+i*.177,-.36+i*.177,.329,.424,.08,.81,p.paint);
 b.box(-.59,.59,.21,.51,.79,.87,p.light);
 b.box(-.57,.57,.466,.519,.791,.815,p.wood);
 b.box(-.56,.56,.38,.44,1.41,1.56,p.wood);
 const half=.64;
 for(const sign of [-1,1])for(let i=0;i<7;i++){
  const y=-.57+i*.164,far=y+.160;
  b.quad([0,y,1.88],[sign*half,y,1.51],[sign*half,far,1.51],[0,far,1.88],i%2?edge:roof);
  b.quad([sign*half,y,1.51],[sign*half,far,1.51],[sign*half,far,1.474],[sign*half,y,1.474],edge);
 }
 for(const y of [-.505,.463])b.tri([-.55,y,1.55],[.55,y,1.55],[0,y,1.865],p.paint);
 b.box(-.039,.039,-.577,.589,1.865,1.899,edge);
 // Two little pies on the service ledge, distinct from Granny’s gift pie.
 for(const [flavor,x] of [['apple',-.27],['cherry',.27]]){
  b.append(pieMesh({flavor}).data.map((v,i)=>i%6<3?v*.70:v),[x,.331,.87]);
 }
 // Pie pictogram on the front gable, with lattice bands rather than tiny text.
 b.box(-.245,.245,.459,.487,1.427,1.645,p.wood);
 b.quad([-.139,.488,1.488],[.139,.488,1.488],[.183,.488,1.566],[-.183,.488,1.566],trim);
 b.quad([-.165,.489,1.566],[.165,.489,1.566],[.139,.489,1.61],[-.139,.489,1.61],[.74,.51,.28]);
 for(const x of [-.081,-.016,.049])b.quad([x,.492,1.568],[x+.017,.492,1.568],[x+.053,.492,1.61],[x+.036,.492,1.61],trim);
 const lampX=-.461;
 b.box(lampX-.067,lampX+.067,.438,.545,1.286,1.310,iron);
 b.box(lampX-.077,lampX+.077,.425,.563,1.425,1.46,iron);
 for(const dx of [-.053,.053])for(const y of [.451,.534])b.box(lampX+dx-.01,lampX+dx+.01,y-.01,y+.01,1.296,1.435,iron);
 lamp.box(lampX-.048,lampX+.048,.45,.536,1.308,1.422,[.97,.70,.26]);
 return {data:b.finish(),emissive:lamp.finish()};
}

// Shared cook-off scenery, not a recipe or scoring simulation.
export const CHILI_LOOKOUT=Object.freeze([10.04,4.85]);
export const CHILI_STATES=Object.freeze(['covered','tasting']);
export const CHILI_RANGES=Object.freeze([7.73,9.21].map(x=>Object.freeze([x,5.87,0])));
export const CHILI_TABLE=Object.freeze([8.47,4.86,0]);
export const CHILI_COLLIDERS=Object.freeze([
 ...CHILI_RANGES.map(([x,y])=>({kind:'box',x,y,w:1.03,h:.68})),
 {kind:'box',x:CHILI_TABLE[0],y:CHILI_TABLE[1],w:1.68,h:1.04},
].map(Object.freeze));
const resizeMesh=(data,scale)=>data.map((v,i)=>i%6<3?v*scale:v);

export function chiliCookOffProps(state='covered'){
 if(!CHILI_STATES.includes(state))throw new RangeError('Unknown chili setup');
 const tasting=state==='tasting';
 const entries=CHILI_RANGES.map((position,i)=>{
  const b=builder(),finish=i===0?'blue':'cream',team=i===0?'blue':'red';
  b.append(resizeMesh(stationMesh({type:'range',state:tasting?'closed':'hot',finish}).data,.72));
  b.append(resizeMesh(kitchenMesh({type:'cookingPot',state:tasting?'open':'covered',team}).data,.80),[i===0?-.244:.244,.13,.724]);
  const spiceX=i===0?.21:-.21;
  for(const [j,dy] of [-.13,.13].entries()){
   b.lathe([[0,0],[.053,0],[.057,.014],[.055,.072],[.045,.087],[.036,.087],[.034,.04],[0,.03]],cream,12,[spiceX,dy,.701]);
   b.lathe([[0,.060],[.030,.069],[.037,.063]],j===0?[.69,.33,.16]:[.49,.56,.27],12,[spiceX,dy,.701]);
  }
  return {id:'chili-range-'+team,position,data:b.finish()};
 });
 const table=builder(),redCloth=[.61,.24,.19],ivory=[.96,.88,.70],broth=[.64,.26,.12];
 table.append(stationMesh({type:'diningTable',finish:'oak'}).data);
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){
  const x=-.83+i*.166,y=-.193+j*.128;
  table.box(x,x+.166,y,y+.128,.881,.892,(i+j)%2?redCloth:ivory);
 }
 for(const end of [-1,1]){
  const x=end*.827;
  table.box(x-.01,x+.01,-.193,.191,.765,.888,redCloth);
  table.box(x-.013,x+.013,-.193,.191,.778,.799,ivory);
 }
 for(const x of [-.48,0,.48]){
  table.lathe([[0,.893],[.073,.893],[.093,.912],[.126,.972],[.13,.983],[.115,.992],[.102,.971],[.077,.923],[0,.923]],ivory,18,[x,-.07,0]);
  if(tasting){
   table.lathe([[0,.958],[.093,.958],[.099,.956]],broth,18,[x,-.07,0]);
   for(const [dx,dy] of [[-.045,.01],[.033,.03],[.014,-.038]])table.box(x+dx-.011,x+dx+.011,-.07+dy-.01,-.07+dy+.01,.956,.972,[.84,.58,.25]);
  }
  const y=.191;
  table.rod([x-.104,y,.909],[x+.026,y,.916],.014,woodLightForSpoon,7);
  table.lathe([[0,.903],[.028,.907],[.040,.92],[.026,.923],[0,.908]],woodLightForSpoon,12,[x+.041,y,0]);
 }
 return [...entries,{id:'chili-tasting-table',position:CHILI_TABLE,data:table.finish()}];
}
const woodLightForSpoon=[.72,.49,.28];

// The dairy table is a visual comparison, separate from the churning minigame.
export const BUTTER_STATES=Object.freeze(['cream','butter']);
export const BUTTER_TABLE=Object.freeze([-3.26,-2.02,0]);
export const BUTTER_CHURN=Object.freeze([-4.52,-1.70,0]);
export const BUTTER_LOOKOUT=Object.freeze([-2.18,-.96]);
export const BUTTER_COLLIDERS=Object.freeze([
 {kind:'box',x:BUTTER_TABLE[0],y:BUTTER_TABLE[1],w:1.68,h:1.04},
 {kind:'box',x:BUTTER_CHURN[0],y:BUTTER_CHURN[1],w:.54,h:.54},
].map(Object.freeze));
export function butterStationProps(state='cream'){
 if(!BUTTER_STATES.includes(state))throw new RangeError('Unknown butter station display state');
 const finished=state==='butter',table=builder(),churn=builder(),p=STATION_FINISHES.blue;
 const butter=[.96,.78,.32],pale=[.98,.86,.47],cream=[.94,.89,.72];
 table.append(stationMesh({type:'diningTable',finish:'blue'}).data);
 table.append(produceMesh({type:'milk',state:finished?'sealed':'open'}).data,[-.59,.20,.881],.13);
 table.append(resizeMesh(produceMesh({type:'milk',state:'sealed'}).data,.67),[-.37,-.14,.881],-.12);
 // Blue and white cloth, folded across the front of the tabletop.
 for(let i=0;i<8;i++)for(let j=0;j<5;j++){
  const x=-.22+i*.12,y=-.46+j*.12;
  table.box(x,x+.12,y,y+.12,.882,.891,(i+j)%2?cream:p.paint);
 }
 table.box(-.22,.74,-.527,-.515,.786,.891,p.paint);
 for(let i=0;i<8;i+=2)table.box(-.22+i*.12,-.10+i*.12,-.531,-.527,.786,.838,cream);
 // Oak mold and scraper, with the pat lifted out onto the plate after churning.
 table.box(-.146,.214,-.07,.20,.893,.931,p.wood);
 for(const x of [-.138,.206])table.box(x-.025,x+.025,-.071,.20,.931,.992,p.light);
 for(const y of [-.061,.191])table.box(-.154,.221,y-.019,y+.019,.931,.992,p.light);
 table.box(-.135,.197,-.211,-.169,.906,.953,p.light);
 table.box(.19,.293,-.214,-.165,.913,.938,p.wood);
 table.lathe([[0,.893],[.122,.893],[.153,.905],[.160,.926],[.148,.936],[.128,.918],[0,.918]],cream,20,[.49,-.16,0]);
 if(finished){
  table.box(.393,.591,-.226,-.091,.918,1.011,butter);
  table.box(.398,.586,-.221,-.096,1.011,1.029,pale);
  for(let j=0;j<3;j++)table.box(.429+j*.044,.450+j*.044,-.197,-.121,1.028,1.033,butter);
 }else{
  table.lathe([[0,.895],[.065,.895],[.079,.915],[.08,.98],[.073,.994],[.065,.994],[.064,.932],[0,.93]],p.paint,16,[.59,.23,0]);
  table.lathe([[0,.965],[.066,.965]],cream,16,[.59,.23,0]);
 }
 churn.append(stationMesh({type:'stool',finish:'oak'}).data);
 churn.append(kitchenMesh({type:'churn',state:finished?'rest':'raised',team:'blue'}).data,[0,0,.62]);
 return [{id:'butter-table',position:BUTTER_TABLE,data:table.finish()},{id:'butter-churn',position:BUTTER_CHURN,data:churn.finish()}];
}
