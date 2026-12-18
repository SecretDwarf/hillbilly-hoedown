// Original handheld props for Hillbilly Hoedown. +Z up, +Y forward.
// Grip coordinates are model-local attachment points, not physics/animation implementations.
export const TOOL_TEAMS={neutral:[.32,.28,.22],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const TOOL_CATALOG={
 shovel:{label:'Shovel',grip:[0,0,.48],support:[0,0,.82],use:'Digging and planting',carry:'two-hand'},
 rake:{label:'Rake',grip:[0,0,.46],support:[0,0,.83],use:'Clearing and harvesting',carry:'two-hand'},
 hoe:{label:'Hoe',grip:[0,0,.48],support:[0,0,.83],use:'Preparing crop rows',carry:'two-hand'},
 pitchfork:{label:'Pitchfork',grip:[0,0,.45],support:[0,0,.82],use:'Moving hay',carry:'two-hand'},
 hammer:{label:'Hammer',grip:[0,0,.13],support:null,use:'Mailbox and barn repairs',carry:'one-hand'},
 broom:{label:'Broom',grip:[0,0,.54],support:[0,0,.83],use:'Cleaning and sweeping',carry:'two-hand'},
 bucket:{label:'Bucket',grip:[0,0,.558],support:null,use:'Milk, water and feed',carry:'one-hand'},
 wateringCan:{label:'Watering can',grip:[-.36,0,.22],support:[0,0,.48],use:'Watering crops',carry:'one-hand'}
};
const wood=[.68,.48,.27],metal=[.52,.56,.55],dark=[.31,.34,.33],edge=[.74,.77,.72],straw=[.84,.68,.34];
function builder(){
 const out=[],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
 function tri(a,b,c,col){const n=unit(cross(sub(b,a),sub(c,a))),shade=.74+.26*Math.max(0,-.43*n[0]+.52*n[1]+.74*n[2]);for(const p of [a,b,c])out.push(...p,...col.map(v=>v*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function rod(a,b,r1,r2,col,n=8){
  const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u);
  const ring=(p,r)=>Array.from({length:n},(_,i)=>p.map((q,k)=>q+r*(u[k]*Math.cos(i*2*Math.PI/n)+v[k]*Math.sin(i*2*Math.PI/n))));
  const x=ring(a,r1),y=ring(b,r2);for(let i=0;i<n;i++){const j=(i+1)%n;quad(x[i],x[j],y[j],y[i],col);tri(a,x[j],x[i],col);tri(b,y[i],y[j],col);}
 }
 function path(pts,r,col,n=8){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,r,col,n);}
 function slab(poly,y0,y1,col){const a=poly.map(([x,z])=>[x,y0,z]),b=poly.map(([x,z])=>[x,y1,z]);for(let i=1;i<a.length-1;i++){tri(a[0],a[i+1],a[i],col);tri(b[0],b[i],b[i+1],col);}for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],col);}}
 function box(x0,x1,y0,y1,z0,z1,col){slab([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y0,y1,col);}
 function lathe(rings,col,n=12){for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,p=(k,t)=>[rings[k][0]*Math.cos(t),rings[k][0]*Math.sin(t),rings[k][1]];quad(p(j-1,a),p(j-1,b),p(j,b),p(j,a),col);}}
 return {tri,quad,rod,path,slab,box,lathe,finish:()=>new Float32Array(out)};
}
export function toolMesh({type='shovel',team='neutral',filled=false}={}){
 const info=TOOL_CATALOG[type],accent=TOOL_TEAMS[team];if(!info||!accent)throw Error('Unknown tool or team');
 const b=builder(),{rod,path,slab,box,lathe}=b;
 const shaft=(h,band=.30)=>{rod([0,0,.04],[0,0,h],.027,.022,wood);rod([0,0,band],[0,0,band+.145],.035,.035,accent);};
 const ferrule=(z)=>rod([0,0,z],[0,0,z+.12],.039,.039,dark);
 if(type==='shovel'){
  shaft(1.02,.41);ferrule(.94);
  // Broad tapered, pointed steel blade with a raised rib.
  slab([[-.055,1.02],[.055,1.02],[.16,1.14],[.15,1.32],[.075,1.42],[0,1.46],[-.075,1.42],[-.15,1.32],[-.16,1.14]],-.045,.035,metal);
  rod([0,.045,1.03],[0,.045,1.36],.027,.009,edge);
  box(-.13,.13,-.048,.041,1.13,1.15,dark);
 }else if(type==='rake'){
  shaft(1.13,.39);ferrule(1.05);
  box(-.28,.28,-.04,.04,1.16,1.235,dark);
  for(let i=0;i<9;i++){const x=-.25+i*.0625;rod([x,0,1.21],[x,.045,1.39],.017,.011,metal,6);rod([x,.045,1.39],[x,.09,1.415],.011,.004,metal,6);}
 }else if(type==='hoe'){
  shaft(1.12,.41);ferrule(1.03);rod([0,0,1.13],[0,.125,1.22],.032,.027,dark);
  // Perpendicular squared cutting blade, held across the crop row.
  slab([[-.19,1.17],[.19,1.17],[.16,1.33],[-.16,1.33]],.105,.14,metal);
  box(-.165,.165,.105,.145,1.32,1.34,edge);
 }else if(type==='pitchfork'){
  shaft(1.00,.38);ferrule(.93);box(-.19,.19,-.034,.034,1.055,1.13,dark);
  for(let i=0;i<4;i++){const x=-.165+i*.11;rod([x,0,1.11],[x,.045,1.36],.021,.013,metal,6);rod([x,.045,1.36],[x,.09,1.47],.013,.003,edge,6);}
 }else if(type==='hammer'){
  rod([0,0,.025],[0,0,.40],.029,.026,wood);rod([0,0,.06],[0,0,.205],.038,.036,accent);
  box(-.16,.13,-.063,.063,.38,.49,dark);
  rod([.12,0,.436],[.18,0,.436],.079,.079,metal,10);
  // Split curved claw silhouette.
  for(const y of [-.033,.033]){rod([-.12,y,.43],[-.205,y,.407],.036,.028,metal,6);rod([-.205,y,.407],[-.245,y,.35],.028,.005,metal,6);}
 }else if(type==='broom'){
  shaft(1.15,.46);
  rod([0,0,.18],[0,0,.30],.051,.043,dark);
  // Fan of individual chunky straw bundles with colored binding.
  for(let i=0;i<9;i++){const x=-.19+i*.0475;rod([x*.4,0,.31],[x,0,.045+Math.abs(x)*.16],.036,.031,i%2?straw:[.72,.54,.25],5);}
  box(-.128,.128,-.070,.07,.22,.28,accent);
 }else if(type==='bucket'){
  lathe([[0,.02],[.165,.02],[.205,.046],[.235,.34],[.24,.38],[.22,.38],[.215,.34],[.19,.066],[0,.066]],metal);
  lathe([[.229,.33],[.25,.34],[.25,.385],[.224,.385],[.224,.36]],accent);
  lathe([[.198,.02],[.211,.035],[.211,.061],[.198,.061]],dark);
  const arc=Array.from({length:11},(_,i)=>{const a=Math.PI*i/10;return [.24*Math.cos(a),0,.34+.23*Math.sin(a)]});path(arc,.016,dark,6);
  rod([-.075,0,.558],[.075,0,.558],.029,.029,wood,8);
  if(filled)lathe([[0,.29],[.219,.29]],[.42,.67,.76]);
 }else if(type==='wateringCan'){
  // Hollow zinc body, rear loop grip, top carry handle, tapered spout and rose.
  lathe([[0,.02],[.19,.02],[.215,.055],[.215,.29],[.186,.34],[.12,.34],[.11,.325],[.17,.30],[.185,.07],[0,.07]],metal);
  lathe([[.21,.14],[.22,.15],[.22,.22],[.21,.23]],accent);
  const back=[[-.19,0,.26],[-.29,0,.33],[-.36,0,.29],[-.36,0,.14],[-.29,0,.095],[-.19,0,.13]];path(back,.027,dark,8);
  path([[-.13,0,.32],[-.13,0,.43],[0,0,.49],[.13,0,.43],[.13,0,.32]],.025,accent,8);
  rod([.18,0,.12],[.33,0,.19],.075,.053,metal,10);rod([.33,0,.19],[.53,0,.39],.053,.027,metal,10);
  rod([.515,0,.375],[.567,0,.43],.065,.083,accent,12);rod([.567,0,.43],[.581,0,.443],.083,.083,metal,12);
  for(const [y,d] of [[0,0],[.04,0],[-.04,0],[0,.04],[0,-.04]]){rod([.581+d*.7,y,.443-d*.7],[.584+d*.7,y,.446-d*.7],.008,.008,dark,6);}
  if(filled)lathe([[0,.308],[.125,.308]],[.42,.67,.76]);
 }
 const data=b.finish();const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],data[i+j]);hi[j]=Math.max(hi[j],data[i+j]);}
 return {data,triangles:data.length/18,type,team,grip:[...info.grip],support:info.support?[...info.support]:null,carry:info.carry,bounds:{min:lo,max:hi}};
}
