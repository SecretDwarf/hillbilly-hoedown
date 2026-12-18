// Original low-poly raised chicken coop. +Y forward, Z up, solid-colored geometry.
import {produceMesh} from "../produce/produce.js";
export const COOP_FINISHES={
 red:{wall:[.66,.25,.20],trim:[.94,.87,.70],roof:[.32,.35,.35]},
 timber:{wall:[.63,.43,.26],trim:[.82,.67,.43],roof:[.33,.37,.33]},
 sage:{wall:[.39,.55,.42],trim:[.91,.86,.70],roof:[.36,.39,.38]}
};
const wood=[.65,.45,.27],dark=[.34,.24,.15],metal=[.30,.32,.31];
function palette(finish){if(!COOP_FINISHES[finish])throw Error('Unknown coop finish');return COOP_FINISHES[finish];}
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.73+.27*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){
  const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];
  for(const q of [[d,c,b,a],[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h],[e,f,g,h]])quad(...q,col);
 }
 function slab(a,b,c,d,thick,col){
  quad(a,b,c,d,col);const low=[a,b,c,d].map(p=>[p[0],p[1],p[2]-thick]);
  quad(low[3],low[2],low[1],low[0],col);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad([a,b,c,d][i],low[i],low[j],[a,b,c,d][j],col);}
 }
 const finish=()=>({data:new Float32Array(data),triangles:data.length/18});
 return {box,tri,quad,slab,finish};
}
const varied=(col,i)=>col.map(v=>v*(.94+.06*Math.sin(i*2.37+.8)));
export function coopShellMesh({finish='red'}={}){
 const p=palette(finish),{box,tri,slab,finish:done}=builder();
 // Raised floor plus four posts. The front opening is genuinely empty geometry.
 for(const x of [-.90,.90])for(const y of [-.65,.65])box(x-.085,x+.085,y-.085,y+.085,0,.51,dark);
 box(-1.04,1.04,-.78,.78,.37,.48,wood);
 // Planked walls, with staggered solid colors.
 for(let i=0;i<10;i++){
  const x=-1.04+i*.208;
  box(x,x+.207,-.78,-.69,.48,1.43,varied(p.wall,i));
 }
 for(const sign of [-1,1])for(let i=0;i<8;i++){
   const y=-.69+i*.181;
   box(sign<0?-1.04:.95,sign<0?-.95:1.04,y,y+.180,.48,1.43,varied(p.wall,i+3));
 }
 // Opening 0.66 x 0.62, with two jambs and top header.
 for(const [x0,x1] of [[-1.04,-.33],[.33,1.04]])for(let i=0;i<4;i++){
   const a=x0+(x1-x0)*i/4,b=x0+(x1-x0)*(i+1)/4;box(a,b-.001,.69,.78,.48,1.43,varied(p.wall,i+5));
 }
 box(-.33,.33,.69,.78,1.10,1.43,p.wall);
 for(const s of [-1,1])box(s<0?-.39:.33,s<0?-.33:.39,.78,.82,.47,1.76,p.trim);
 box(-.39,.39,.78,.83,1.10,1.17,p.trim);
 box(-.39,.39,.77,.84,.43,.49,p.trim);
 // Triangular end gables.
 for(const y of [-.77,.77]){
   tri([-1.04,y,1.43],[1.04,y,1.43],[0,y,1.94],p.wall);
 }
 // Corner boards and skirt.
 for(const x of [-1.04,1.04])for(const y of [-.78,.78])box(x-.04,x+.04,y-.035,y+.035,.47,1.46,p.trim);
 box(-1.09,1.09,.77,.81,.37,.46,p.trim);
 // Front vent on the left, with simple dark slats.
 box(-.86,-.48,.78,.805,1.13,1.36,p.trim);
 box(-.82,-.52,.806,.827,1.17,1.32,dark);
 for(let z=1.19;z<1.32;z+=.046)box(-.82,-.52,.827,.842,z,z+.018,p.trim);
 // Ramp with evenly spaced grip cleats.
 const z0=.47,z1=.04,y0=.79,y1=1.63;
 slab([-.31,y0,z0],[.31,y0,z0],[.31,y1,z1],[-.31,y1,z1],.055,wood);
 for(let i=1;i<7;i++){
  const y=y0+(y1-y0)*i/7,z=z0+(z1-z0)*i/7;
  box(-.335,.335,y-.025,y+.025,z-.005,z+.035,dark);
 }
 // Side nesting annex with a sloped lid and support.
 box(1.04,1.53,-.40,.36,.52,.61,wood);
 box(1.45,1.53,-.40,.36,.61,.94,p.wall);
 box(1.04,1.53,-.40,-.33,.61,.92,p.wall);
 box(1.04,1.53,.29,.36,.61,.92,p.wall);
 slab([1.03,-.46,1.085],[1.60,-.46,.96],[1.60,.42,.96],[1.03,.42,1.085],.055,p.roof);
 box(1.47,1.54,-.08,.04,.93,1.00,metal);
 // Nesting boxes inside, visible when the roof is removed.
 for(const x of [-.69,0,.69]){
   box(x-.29,x+.29,-.64,-.19,.48,.53,wood);
   box(x-.29,x+.29,-.64,-.57,.53,.72,dark);
   box(x-.29,x-.25,-.64,-.19,.53,.72,wood);
   box(x+.25,x+.29,-.64,-.19,.53,.72,wood);
   box(x-.29,x+.29,-.24,-.19,.53,.60,wood);
   box(x-.23,x+.23,-.56,-.25,.53,.55,[.87,.72,.38]);
 }
 box(-.86,.86,.13,.23,.83,.90,wood);
 box(-.74,-.68,.12,.24,.49,.83,dark);box(.68,.74,.12,.24,.49,.83,dark);
 return done();
}
// Independent roof mesh for cutaway / top-down inspection.
export function coopRoofMesh({finish='red'}={}){
 const p=palette(finish),{slab,box,finish:done}=builder();
 for(const sign of [-1,1]){
  for(let i=0;i<7;i++){
   const y0=-.91+i*.26,y1=y0+.259;
   slab([0,y0,1.99],[sign*1.18,y0,1.43],[sign*1.18,y1,1.43],[0,y1,1.99],.065,varied(p.roof,i));
  }
 }
 box(-.045,.045,-.94,.94,1.96,2.015,p.roof);
 return done();
}
// Sliding door is independent, for a later gameplay interaction hook.
export function coopHatchMesh({finish='red',open=0}={}){
 const p=palette(finish),{box,finish:done}=builder();
 if(!Number.isFinite(open))throw Error('Invalid hatch state');
 const lift=.65*Math.max(0,Math.min(1,open));
 for(let i=0;i<4;i++)box(-.32+i*.16,-.162+i*.16,.823,.879,.48+lift,1.12+lift,varied(p.wall,i));
 for(const z of [.52,1.03])box(-.32,.32,.879,.911,z+lift,z+.06+lift,p.trim);
 box(-.07,.07,.91,.955,.80+lift,.85+lift,metal);
 return done();
}
export function coopMesh({finish='red',open=0,roof=true}={}){
 const parts=[coopShellMesh({finish}),coopHatchMesh({finish,open})];if(roof)parts.push(coopRoofMesh({finish}));
 const data=new Float32Array(parts.reduce((s,m)=>s+m.data.length,0));let off=0;for(const m of parts){data.set(m.data,off);off+=m.data.length;}
 return {data,triangles:data.length/18};
}

// Egg-collecting scenery alongside the Hen Roundup approach.
export const HEN_STATION_POSITION=Object.freeze([2.65,-3.15,0]);
export const HEN_PLAQUE_POSITION=Object.freeze([3.70,-3.593,0]);
export const HEN_STATION_COLLIDER=Object.freeze({kind:'box',x:HEN_STATION_POSITION[0],y:HEN_STATION_POSITION[1],w:.66,h:.48});
export const HEN_STATION_STATES=Object.freeze(['full','collected']);
export function henStationMesh(state='full'){
 if(!HEN_STATION_STATES.includes(state))throw new RangeError('Unknown egg tray preview state');
 const b=builder(),{box,quad,tri}=b,straw=[.83,.65,.33],cream=palette('red').trim;
 for(const x of [-.24,.24])for(const y of [-.16,.16])box(x-.032,x+.032,y-.032,y+.032,0,.43,dark);
 box(-.29,.29,-.20,.20,.27,.306,wood);
 for(let i=0;i<4;i++){const x=-.33+i*.165;box(x,x+.16,-.24,.24,.436,.48,varied(wood,i));}
 // Shallow divided tray on the table, with a visible straw bed in each pocket.
 box(-.296,.296,-.18,.18,.48,.513,dark);
 for(const x of [-.27,-.096,.096,.27])box(x-.013,x+.013,-.16,.16,.51,.589,wood);
 for(const y of [-.157,0,.157])box(-.28,.28,y-.012,y+.012,.51,.578,wood);
 const egg=produceMesh({type:'egg',state:'whole'}).data;
 for(const x of [-.18,0,.18])for(const y of [-.077,.077]){
  box(x-.067,x+.067,y-.057,y+.057,.512,.536,straw);
  for(let i=0;i<4;i++){
   const a=x-.057+i*.036;
   quad([a,y-.042,.538],[a+.014,y-.047,.539],[a+.03,y+.043,.541],[a+.017,y+.043,.540],i%2?cream:straw);
  }
  if(state==='full')for(let i=0;i<egg.length;i+=18){
   const p=k=>[egg[i+k]*.57+x,egg[i+k+1]*.57+y,egg[i+k+2]*.57+.536];
   tri(p(0),p(6),p(12),[egg[i+3],egg[i+4],egg[i+5]]);
  }
 }
 return b.finish();
}
export function henHousePlaqueMesh(){
 const b=builder(),ivory=palette('red').trim,accent=palette('red').wall;
 b.box(-.45,.45,-.012,.062,1.21,1.418,dark);
 b.box(-.402,.402,.062,.078,1.23,1.397,accent);
 for(const x of [-.23,0,.23]){
  const contour=[[-.041,-.033],[-.056,.005],[-.047,.037],[-.025,.062],[0,.077],[.025,.062],[.047,.037],[.056,.005],[.041,-.033],[0,-.044]];
  for(let i=0;i<contour.length;i++){
   const a=contour[i],c=contour[(i+1)%contour.length];
   b.tri([x,.080,1.30],[x+a[0],.080,1.30+a[1]],[x+c[0],.080,1.30+c[1]],ivory);
  }
 }
 return b.finish();
}
