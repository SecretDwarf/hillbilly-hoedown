// Original low-poly fishing equipment. +Y forward, +Z up.
// Attachment anchors and buoyancy references are local coordinates, not simulated physics.
import {fishMesh} from '../fish/fish.js';
import {produceMesh} from '../produce/produce.js';
export const FISHING_TEAMS={neutral:[.43,.39,.29],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const FISHING_CATALOG={
 rod:{label:'Fishing rod',states:['ready','bent'],use:'Casting, reeling and bites',carry:'one-hand',grip:[0,0,.19]},
 bobber:{label:'Bobber',states:['floating','bite'],use:'Fishing bite indicator',carry:'one-hand',grip:[0,0,.12]},
 net:{label:'Landing net',states:['empty','catch'],use:'Collect fish from shallow water',carry:'two-hand',grip:[0,0,.36],support:[0,0,.72]},
 baitTin:{label:'Bait tin',states:['closed','open'],use:'Store bait',carry:'one-hand',grip:[0,0,.08]},
 tackleBox:{label:'Tackle box',states:['closed','open'],use:'Store tackle and bobbers',carry:'one-hand',grip:[0,0,.37]},
 dock:{label:'Pond dock',states:['ready'],use:'Fishing and boat access',carry:'station',grip:[0,-1.50,.42]},
 rowboat:{label:'Rowboat',states:['empty','oars'],use:'Rowing and fishing',carry:'vehicle',grip:[0,-.35,.35]},
 oar:{label:'Wooden oar',states:['ready'],use:'Rowboat and paddling',carry:'two-hand',grip:[0,0,.48],support:[0,0,.85]},
 creel:{label:'Fish basket',states:['empty','catch'],use:'Collect and deliver fish',carry:'one-hand',grip:[0,0,.62]}
};
const wood=[.64,.45,.25],light=[.77,.57,.34],darkwood=[.44,.30,.17],steel=[.53,.58,.57],iron=[.29,.33,.34],cream=[.96,.91,.76],cork=[.75,.58,.36],twine=[.64,.67,.53],dark=[.21,.25,.23];
const TAU=2*Math.PI;
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=x=>{const l=Math.hypot(...x)||1;return x.map(v=>v/l)};
 function tri(a,b,c,col){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;const shade=.76+.24*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(v=>v*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function rod(a,b,r1,r2,col,n=6){if(Array.isArray(r2)){if(Number.isInteger(col))n=col;col=r2;r2=r1;}const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,r,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*TAU/n)+v[k]*Math.sin(i*TAU/n)));for(let i=0;i<n;i++){quad(p(a,r1,i),p(a,r1,i+1),p(b,r2,i+1),p(b,r2,i),col);tri(a,p(a,r1,i+1),p(a,r1,i),col);tri(b,p(b,r2,i),p(b,r2,i+1),col);}}
 function path(points,r,col,n=6){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,r,col,n);}
 function lathe(rings,col,n=14,o=[0,0,0]){const p=(j,i)=>[o[0]+rings[j][0]*Math.cos(i*TAU/n),o[1]+rings[j][0]*Math.sin(i*TAU/n),o[2]+rings[j][1]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function slab(poly,y0,y1,col){const a=poly.map(([x,z])=>[x,y0,z]),b=poly.map(([x,z])=>[x,y1,z]);for(let i=1;i<a.length-1;i++){tri(a[0],a[i+1],a[i],col);tri(b[0],b[i],b[i+1],col)}for(let i=0;i<a.length;i++)quad(a[i],a[(i+1)%a.length],b[(i+1)%a.length],b[i],col);}
 function append(data,pos=[0,0,0],angle=0,tilt=0,scale=1){const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt);for(let i=0;i<data.length;i+=6){const x=data[i],y=data[i+1]*u-data[i+2]*v,z=data[i+1]*v+data[i+2]*u;out.push((x*c-y*s)*scale+pos[0],(x*s+y*c)*scale+pos[1],z*scale+pos[2],data[i+3],data[i+4],data[i+5]);}}
 return {tri,quad,box,rod,path,lathe,slab,append,finish:()=>new Float32Array(out)};
}
function bobber(b,team,position=[0,0,0],scale=1){const q=builder();q.lathe([[0,.02],[.055,.032],[.087,.09],[.093,.14]],cream,12);q.lathe([[.093,.14],[.086,.185],[.055,.225],[0,.237]],team,12);q.lathe([[.017,.23],[.017,.29],[0,.29]],dark,8);q.lathe([[.012,0],[.012,.027]],steel,8);b.append(q.finish(),position,0,0,scale);}
function oar(b){b.rod([0,0,.02],[0,0,1.18],.032,.025,wood,8);b.rod([0,0,.04],[0,0,.23],.043,.038,light,8);b.slab([[-.035,1.14],[.035,1.14],[.13,1.32],[.12,1.61],[.07,1.68],[-.07,1.68],[-.12,1.61],[-.13,1.32]],-.028,.028,light);b.box(-.045,.045,-.032,.032,1.17,1.29,darkwood);}
export function fishingMesh({type='rod',state,team='red',bend}={}){
 const spec=FISHING_CATALOG[type],accent=FISHING_TEAMS[team];if(!spec||!accent)throw Error('Unknown fishing item or team');state??=spec.states[0];if(!spec.states.includes(state)||bend!==undefined&&!Number.isFinite(bend))throw Error('Invalid fishing state');
 const b=builder(),{box,rod,path,lathe,slab,append}=b;let grip=[...spec.grip],support=spec.support?[...spec.support]:null,tip=null,waterline=null,seats=[],oarlocks=[],lineAnchor=null,catchAnchor=null;
 if(type==='rod'){
  const t=bend===undefined?(state==='bent'?1:0):Math.max(0,Math.min(1,bend));const nodes=Array.from({length:9},(_,i)=>{let f=i/8;return [0,.07*f+.82*t*f*f,.06+1.69*f-.44*t*f*f]});
  rod([0,0,.025],[0,0,.30],.038,.032,cork,10);rod([0,0,.05],[0,0,.10],.042,.04,accent,10);
  for(let i=1;i<nodes.length;i++)rod(nodes[i-1],nodes[i],.023*(1-(i-1)/9),.023*(1-i/9),dark,6);
  // Reel, winding spool, crank and guide rings.
  rod([0,0,.32],[0,.105,.32],.035,steel);rod([-.065,.105,.32],[.065,.105,.32],.075,iron,12);rod([-.042,.105,.32],[.042,.105,.32],.060,accent,12);
  path([[.066,.105,.32],[.115,.105,.32],[.127,.145,.37]],.012,steel);rod([.12,.145,.37],[.17,.145,.37],.021,dark,8);
  for(let i=2;i<nodes.length;i+=2){const p=nodes[i],r=.023*(1-i/18),ring=Array.from({length:9},(_,j)=>[r*Math.cos(j*TAU/8),p[1]+.025+r*Math.sin(j*TAU/8),p[2]]);path(ring,.005,steel,5);}
  tip=[...nodes.at(-1)];lineAnchor=[tip[0],tip[1]+.025,tip[2]];
  const float=[0,tip[1]+.12,.02];path([[0,.12,.36],...nodes.slice(2).map(p=>[0,p[1]+.028,p[2]]),[...lineAnchor],[float[0],float[1],float[2]+.29*.65]],.0035,[.74,.76,.64],4);bobber(b,accent,float,.65);
 }else if(type==='bobber'){
  bobber(b,accent);lineAnchor=[0,0,.29];waterline=state==='bite'?.21:.14;
  // A stylized waterline ring in bite state, only for review / placement.
  if(state==='bite')lathe([[.102,.208],[.15,.208],[.16,.211],[.102,.211]],[.33,.69,.79],18);
 }else if(type==='net'){
  // Hoop held above the handle, with actual open diamond-like net strands.
  rod([0,0,.02],[0,0,.84],.028,.025,wood,8);rod([0,0,.23],[0,0,.42],.038,.038,accent,8);
  const center=[0,0,1.10],N=12,P=(i,r,depth)=>[r*.25*Math.cos(i*TAU/N),depth,center[2]+r*.29*Math.sin(i*TAU/N)];
  const ring=Array.from({length:N+1},(_,i)=>P(i,1,0));path(ring,.025,steel,6);
  for(let j=1;j<=3;j++){const r=1-j*.23,dep=-j*.105;const pts=Array.from({length:N+1},(_,i)=>P(i,r,dep));path(pts,.0055,twine,4);for(let i=0;i<N;i++)rod(P(i,r+.23,dep+.105),P(i+(j%2),r,dep),.0055,twine,4);}
  for(let i=0;i<N;i++)rod(P(i,.31,-.315),[0,-.37,1.10],.006,twine,4);
  catchAnchor=[0,-.17,1.09];if(state==='catch'){const m=fishMesh('blue','idle',0);append(m.data,[-.015,-.22,.91],Math.PI/2,0,.53);}
 }else if(type==='baitTin'){
  lathe([[0,.01],[.135,.01],[.145,.027],[.145,.105],[.137,.12],[.128,.12],[.128,.033],[0,.033]],steel);
  lathe([[.146,.045],[.149,.048],[.149,.091],[.146,.094]],accent);
  if(state==='closed')lathe([[0,.12],[.151,.12],[.154,.134],[0,.134]],accent);
  else{lathe([[0,.034],[.125,.034]],darkwood);for(let i=0;i<3;i++){let a=i*TAU/3;path([[-.045*Math.cos(a),-.045*Math.sin(a),.043],[.025*Math.cos(a),.055*Math.sin(a),.071],[.065*Math.cos(a+.6),.065*Math.sin(a+.6),.05],[.09*Math.cos(a+.9),.09*Math.sin(a+.9),.041]],.012,[.73,.44,.34],6);}const q=builder();q.lathe([[0,.005],[.15,.005],[.15,.02],[0,.02]],accent);append(q.finish(),[.31,0,0]);}
 }else if(type==='tackleBox'){
  box(-.29,.29,-.19,.19,.01,.05,iron);for(const x of [-.29,.25])box(x,x+.04,-.19,.19,.05,.22,accent);
  for(const y of [-.19,.15])box(-.25,.25,y,y+.04,.05,.22,accent);
  if(state==='closed'){box(-.30,.30,-.20,.20,.22,.28,accent);path([[-.09,0,.28],[-.09,0,.37],[.09,0,.37],[.09,0,.28]],.023,iron);grip=[0,0,.37];}
  else{box(-.30,.30,-.22,-.18,.22,.62,accent);box(-.24,.24,-.149,-.131,.06,.21,steel);box(-.025,.025,-.13,.15,.05,.18,steel);bobber(b,accent,[-.135,0,.05],.60);bobber(b,cream,[.12,.07,.05],.52);path([[.11,-.09,.07],[.16,-.09,.10],[.20,-.07,.08]],.012,wood,6);grip=[0,-.22,.42];}
  for(const x of [-.16,.16])box(x-.035,x+.035,.19,.213,.18,.26,steel);
 }else if(type==='dock'){
  const L=3.1,W=1.26;for(let i=0;i<12;i++){const y=-L/2+i*L/12;box(-W/2,W/2,y+.004,y+L/12-.004,.35,.43,light.map(v=>v*(.94+.06*Math.cos(i))));}
  for(const x of [-.46,.46])box(x-.075,x+.075,-1.54,1.54,.24,.35,darkwood);
  for(const x of [-.51,.51])for(const y of [-1.30,0,1.30]){box(x-.065,x+.065,y-.065,y+.065,-.30,.56,wood);box(x-.078,x+.078,y-.078,y+.078,.54,.59,darkwood);}
  for(const x of [-.51,.51]){rod([x,-.11,.43],[x+.04,-.11,.57],.026,steel);rod([x-.05,-.11,.57],[x+.12,-.11,.57],.025,steel);}
  for(const x of [-.51,.51])rod([x,1.30,.55],[x,1.30,.80],.033,wood);rod([-.51,1.30,.80],[.51,1.30,.80],.033,wood);
  waterline=.18;catchAnchor=[0,1.66,.43];
 }else if(type==='rowboat'){
  // Tapered pointed bow, broad stern and hollow plank hull.
  const outer=[[-.38,-1.10],[.38,-1.10],[.56,-.62],[.58,.11],[.43,.76],[0,1.26],[-.43,.76],[-.58,.11],[-.56,-.62]];
  const floor=outer.map(([x,y])=>[x*.69,y*.86,.05]),rim=outer.map(([x,y])=>[x,y,.47+(y>.8?.11:0)]),inner=rim.map(([x,y,z])=>[x*.91,y*.96,z-.04]),inside=floor.map(([x,y,z])=>[x*.92,y*.96,z+.085]);
  for(let i=0;i<outer.length;i++){let j=(i+1)%outer.length;b.quad(floor[i],floor[j],rim[j],rim[i],accent);b.quad(rim[i],rim[j],inner[j],inner[i],light);b.quad(inner[i],inner[j],inside[j],inside[i],wood);b.tri([0,0,.135],inside[i],inside[j],light);b.tri([0,0,.05],floor[j],floor[i],accent);}
  for(const y of [-.64,.04,.62]){const w=y>.5?.38:.49;box(-w,w,y-.11,y+.11,.32,.37,light);}
  for(const x of [-.59,.59]){rod([x,.03,.45],[x,.03,.57],.025,steel);path([[x-.035,.03,.57],[x,.03,.61],[x+.035,.03,.57]],.013,steel);}
  seats=[[0,-.64,.37],[0,.04,.37],[0,.62,.37]];oarlocks=[[-.59,.03,.57],[.59,.03,.57]];waterline=.18;catchAnchor=[0,-.32,.135];
  if(state==='oars'){for(const s of [-1,1]){const q=builder();oar(q);append(q.finish(),[s*.14,.03,.59],s*Math.PI/2,s>0?Math.PI/2:Math.PI/2,.62);}}
 }else if(type==='oar'){
  oar(b);rod([0,0,.43],[0,0,.58],.037,accent,8);
 }else if(type==='creel'){
  // Open woven basket with alternating strips and raised carrying handle.
  const n=14;lathe([[0,.02],[.18,.02],[.22,.05],[.27,.35],[.263,.40],[.239,.40],[.226,.35],[.19,.07],[0,.07]],cork,n);
  for(let j=0;j<6;j++){const z=.07+j*.053,r=.218+j*.008;lathe([[r-.006,z],[r+.007,z],[r+.007,z+.017],[r-.006,z+.017]],j%2?light:darkwood,n);}
  for(let i=0;i<n;i++){const a=i*TAU/n;rod([.222*Math.cos(a),.222*Math.sin(a),.055],[.266*Math.cos(a),.266*Math.sin(a),.39],.013,wood,5);}
  lathe([[.26,.37],[.279,.38],[.279,.415],[.252,.415]],accent,n);
  const arc=Array.from({length:13},(_,i)=>{let a=Math.PI*i/12;return [.27*Math.cos(a),0,.39+.23*Math.sin(a)]});path(arc,.023,wood,6);
  rod([-.07,0,.619],[.07,0,.619],.032,accent,8);grip=[0,0,.619];catchAnchor=[0,0,.24];
  if(state==='catch'){for(const [c,x,y,a] of [['olive',-.06,-.04,.6],['silver',.07,.07,-.73]]){const m=fishMesh(c,'idle',0);append(m.data,[x*.65,y*.65,.14],a,0,.45);}}
 }
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,state,team,data,triangles:data.length/18,bounds:{min,max},grip,support,tip,lineAnchor,waterline,catchAnchor,seats,oarlocks,carry:spec.carry};
}

// Small static landing for the ranch pond. The raft is a display asset, not a
// vehicle or walkable surface. Transforms are relative to the actual pond center.
export const POND_PREVIEW_POSITION=Object.freeze([-6.02,3.31]);
export function pondLandingProps({cargoDecor=true}={}){
 const d=builder(),boat=builder(),twist=builder();
 const site=[-8,4,0];
 d.append(fishingMesh({type:'dock',team:'neutral'}).data,[1.46,-.28,-.042],Math.PI/2,0,.22);
 const center=[.65,-.27,0];
 // Rounded-over cedar floats, plank deck, two canvas-lined melon rests.
 for(const x of [-.23,-.08,.08,.23])boat.rod([x,-.34,.047],[x,.34,.047],.078,.078,wood,10);
 for(let i=0;i<6;i++){
  const y=-.33+i*.112;
  boat.box(-.315,.315,y,y+.102,.100,.135,i%2?wood:light);
 }
 for(const x of [-.23,.23]){
  boat.box(x-.025,x+.025,-.33,.33,.136,.157,darkwood);
  for(const y of [-.28,.27])boat.box(x-.021,x+.021,y-.019,y+.019,.156,.170,steel);
 }
 for(const y of [-.15,.15]){
  boat.box(-.17,.17,y-.12,y+.12,.135,.160,darkwood);
  boat.box(-.145,.145,y-.106,y+.106,.16,.193,[.85,.66,.36]);
  for(const x of [-.146,.112])boat.box(x,x+.034,y-.106,y+.106,.193,.239,[.76,.45,.24]);
 }
 if(cargoDecor)boat.append(produceMesh({type:'watermelon',state:'whole'}).data,[0,-.15,.193],.7,0,.38);
 boat.append(fishingMesh({type:'oar',team:'neutral'}).data,[.267,.28,.172],0,Math.PI/2,.37);
 twist.path([[.94,-.15,.18],[1.040,-.14,.10],[1.127,-.13,.12],[1.25,-.128,.105]],.012,twine,6);
 // Rescue props sit off the clear approach rather than inside the raft.
 const gear=builder();
 gear.append(fishingMesh({type:'net',team:'gold'}).data,[1.36,.68,.048],.38,-Math.PI/2,.45);
 gear.append(fishingMesh({type:'creel',team:'gold'}).data,[1.64,.53,0],.4,0,.42);
 return [
  {id:'dock',position:site,data:d.finish()},
  {id:'melon-raft',position:site.map((v,i)=>v+center[i]),data:boat.finish()},
  {id:'mooring',position:site,data:twist.finish()},
  {id:'rescue-gear',position:site,data:gear.finish()},
 ];
}
