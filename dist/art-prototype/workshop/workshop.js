// Original low-poly workshop assets. +Z up, +Y front.
import {toolMesh} from '../tools/tools.js';
export const WORKSHOP_TEAMS={neutral:[.45,.39,.30],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const WORKSHOP_CATALOG={
 bench:{label:'Workbench',states:['ready','viseOpen'],use:'Woodworking and repairs',carry:'station',anchor:[0,.70,0],sockets:[[-.32,.02,.95],[.35,.04,.95]]},
 saw:{label:'Handsaw',states:['ready'],use:'Cut lumber',carry:'one-hand',anchor:[-.26,0,.13]},
 wrench:{label:'Spanner',states:['ready'],use:'Vehicle and hardware repair',carry:'one-hand',anchor:[0,0,.22]},
 toolbox:{label:'Toolbox',states:['closed','open'],use:'Store and transport tools',carry:'one-hand',anchor:[0,0,.43]},
 ladder:{label:'Step ladder',states:['open','folded'],use:'Painting and repairs',carry:'two-hand',anchor:[-.25,0,.75],support:[.25,0,.75]},
 lumber:{label:'Lumber',states:['stack','single'],use:'Building material',carry:'two-hand',anchor:[-.32,0,.10],support:[.32,0,.10]},
 nails:{label:'Nails',states:['box','loose'],use:'Fasteners and supplies',carry:'one-hand',anchor:[0,0,.08]},
 paintCan:{label:'Paint can',states:['sealed','open'],use:'Barn painting',carry:'one-hand',anchor:[0,0,.37]},
 brush:{label:'Paintbrush',states:['dry','loaded'],use:'Detail painting',carry:'one-hand',anchor:[0,0,.14]},
 roller:{label:'Paint roller',states:['dry','loaded'],use:'Painting broad surfaces',carry:'one-hand',anchor:[0,0,.13]}
};
const wood=[.66,.45,.25],light=[.78,.58,.35],darkwood=[.44,.29,.16],iron=[.29,.33,.33],metal=[.61,.65,.65],edge=[.79,.80,.75],black=[.22,.24,.23],paper=[.86,.75,.53];
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 function tri(a,b,c,col){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;const shade=.75+.25*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(v=>v*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function rod(a,b,r1,r2,col,n=8){if(Array.isArray(r2)){if(Number.isInteger(col))n=col;col=r2;r2=r1;}const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,r,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*2*Math.PI/n)+v[k]*Math.sin(i*2*Math.PI/n)));for(let i=0;i<n;i++){quad(p(a,r1,i),p(a,r1,i+1),p(b,r2,i+1),p(b,r2,i),col);tri(a,p(a,r1,i+1),p(a,r1,i),col);tri(b,p(b,r2,i),p(b,r2,i+1),col);}}
 function path(p,r,c,n=8){for(let i=1;i<p.length;i++)rod(p[i-1],p[i],r,r,c,n);}
 function lathe(rings,col,n=16,o=[0,0,0]){let p=(j,i)=>[o[0]+rings[j][0]*Math.cos(i*2*Math.PI/n),o[1]+rings[j][0]*Math.sin(i*2*Math.PI/n),o[2]+rings[j][1]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function slab(poly,y0,y1,col){const a=poly.map(([x,z])=>[x,y0,z]),b=poly.map(([x,z])=>[x,y1,z]);for(let i=1;i<a.length-1;i++){tri(a[0],a[i+1],a[i],col);tri(b[0],b[i],b[i+1],col)}for(let i=0;i<a.length;i++)quad(a[i],a[(i+1)%a.length],b[(i+1)%a.length],b[i],col);}
 function append(data,pos,angle=0,tilt=0){const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt);for(let i=0;i<data.length;i+=6){const x=data[i],y=data[i+1]*u-data[i+2]*v,z=data[i+1]*v+data[i+2]*u;out.push(x*c-y*s+pos[0],x*s+y*c+pos[1],z+pos[2],data[i+3],data[i+4],data[i+5]);}}
 return {tri,quad,box,rod,path,lathe,slab,append,finish:()=>new Float32Array(out)};
}
function nail(b,x,y,z=.0,l=.12,angle=0){const top=[x+Math.sin(angle)*l,y,z+Math.cos(angle)*l],base=[x,y,z];b.rod(base,top,.007,.008,metal,6);b.rod(top,[top[0]+Math.sin(angle)*.009,y,top[2]+Math.cos(angle)*.009],.016,.016,edge,6);}
function board(b,x,y,z,L,W,H){b.box(x-L/2,x+L/2,y-W/2,y+W/2,z,z+H,light);for(let i=0;i<3;i++)b.box(x-L*.43,x+L*.43,y-W*.33+i*W*.32,y-W*.33+i*W*.32+.004,z+H,z+H+.0015,wood);}
export function workshopMesh({type='bench',state,team='neutral',props=false}={}){
 const spec=WORKSHOP_CATALOG[type],accent=WORKSHOP_TEAMS[team];if(!spec||!accent)throw Error('Unknown workshop item/team');state??=spec.states[0];if(!spec.states.includes(state))throw Error('Unknown state');
 const b=builder(),{box,rod,path,lathe,slab,append}=b;let anchor=[...spec.anchor],support=spec.support?[...spec.support]:null;
 if(type==='bench'){
  for(const x of [-.80,.80])for(const y of [-.36,.36])box(x-.065,x+.065,y-.065,y+.065,0,.88,darkwood);
  for(let i=0;i<5;i++)board(b,0,-.40+i*.2,.88,1.90,.198,.07);
  for(const y of [-.36,.36])box(-.85,.85,y-.04,y+.04,.72,.86,wood);
  for(let i=0;i<4;i++)board(b,0,-.28+i*.18,.25,1.66,.177,.045);
  box(-.50,.50,.36,.43,.57,.73,wood);rod([-.16,.45,.65],[.16,.45,.65],.025,metal);
  // Mounted vise: fixed jaw, moving jaw, slide, screw and cross handle.
  box(.53,.87,.22,.49,.95,1.04,iron);box(.59,.81,.42,.54,1.035,1.17,accent);box(.59,.81,.525,.55,1.13,1.19,metal);
  let y=state==='viseOpen'?.72:.62;box(.60,.80,y,y+.10,1.033,1.17,accent);box(.59,.81,y-.015,y+.012,1.13,1.19,metal);
  rod([.70,.48,1.065],[.70,y+.17,1.065],.025,steel(),10);rod([.58,y+.17,1.065],[.82,y+.17,1.065],.018,metal);
  if(props){const hammer=toolMesh({type:'hammer',team});append(hammer.data,[-.40,-.08,.99],Math.PI/2,-Math.PI/2);board(b,.10,-.23,.95,.39,.17,.04);}
 }else if(type==='saw'){
  // Tapered flat blade, individual teeth and open D-handle.
  slab([[-.12,.10],[.49,.15],[.52,.31],[-.12,.36]],-.012,.012,metal);
  for(let i=0;i<17;i++){let x=-.105+i*.035,z=.10+(x+.12)*.05/.61;slab([[x,z],[x+.032,z],[x+.020,z-.026]],-.012,.012,edge);}
  path([[-.12,0,.12],[-.24,0,.066],[-.33,0,.11],[-.34,0,.31],[-.23,0,.39],[-.12,0,.34]],.039,accent,8);
  rod([-.12,0,.12],[-.12,0,.34],.034,darkwood);rod([-.19,-.034,.25],[-.19,.034,.25],.018,metal);
 }else if(type==='wrench'){
  // Solid shaft and open-end jaw built as an actual U rather than a filled disc.
  slab([[-.035,.06],[.035,.06],[.045,.36],[-.045,.36]],-.016,.016,metal);
  path([[-.065,0,.48],[-.095,0,.39],[-.057,0,.34],[.057,0,.34],[.095,0,.39],[.065,0,.48]],.028,metal,8);
  path([[-.055,0,.11],[-.067,0,.055],[-.04,0,.020],[.04,0,.020],[.067,0,.055],[.055,0,.11],[-.055,0,.11]],.020,steel(),8);
  box(-.036,.036,-.022,.022,.15,.29,accent);
 }else if(type==='toolbox'){
  // Hollow metal case with a hinged lid and space for the full-width hammer head.
  box(-.36,.36,-.275,.275,.01,.045,iron);for(const x of [-.36,.315])box(x,x+.045,-.275,.275,.045,.25,accent);
  for(const y of [-.275,.23])box(-.315,.315,y,y+.045,.045,.25,accent);
  box(-.36,.36,.275,.286,.06,.105,iron);
  if(state==='closed'){box(-.37,.37,-.285,.285,.25,.31,accent);path([[-.1,0,.31],[-.1,0,.42],[.1,0,.42],[.1,0,.31]],.024,iron);anchor=[0,0,.42];}
  else{box(-.37,.37,-.295,-.245,.25,.82,accent);path([[-.10,-.297,.51],[-.10,-.38,.51],[.10,-.38,.51],[.10,-.297,.51]],.021,iron);anchor=[0,-.38,.51];
   if(props){const wrench=workshopMesh({type:'wrench',team});append(wrench.data,[-.25,.065,.075],Math.PI/2,Math.PI/2);const hammer=toolMesh({type:'hammer',team});append(hammer.data,[.27,-.025,.12],-Math.PI/2,Math.PI/2);}
  }
  for(const x of [-.19,.19])box(x-.045,x+.045,.275,.302,.19,.28,metal);
 }else if(type==='ladder'){
  const y=state==='open'?.48:.06;
  for(const x of [-.25,.25]){rod([x,y,.05],[x,0,1.51],.041,wood);rod([x,-y,.05],[x,-.065,1.51],.041,wood);rod([x,y*.55,.62],[x,-y*.55,.62],.025,iron);box(x-.04,x+.04,y-.04,y+.04,.02,.08,accent);}
  for(let i=0;i<5;i++){let z=.22+i*.26,f=y*(1-z/1.51);box(-.23,.23,f-.056,f+.056,z,z+.035,light);}
  box(-.31,.31,-.13,.13,1.48,1.55,accent);anchor=[-.25,y*(1-.75/1.51),.75];support=[.25,anchor[1],.75];
 }else if(type==='lumber'){
  if(state==='single'){board(b,0,0,.015,1.35,.22,.075);anchor=[-.36,0,.06];support=[.36,0,.06];}
  else{for(let j=0;j<3;j++)for(let i=0;i<3;i++)board(b,(i%2)*.03-.015,-.25+i*.25,.02+j*.074,1.35,.24,.07);for(const x of [-.43,.43])box(x-.025,x+.025,-.373,.373,.24,.253,accent);anchor=[-.43,0,.13];support=[.43,0,.13];}
 }else if(type==='nails'){
  if(state==='box'){box(-.16,.16,-.12,.12,.005,.027,paper);for(const x of [-.16,.14])box(x,x+.02,-.12,.12,.027,.14,paper);for(const y of [-.12,.10])box(-.14,.14,y,y+.02,.027,.14,paper);box(-.16,.16,-.124,-.12,.047,.10,accent);for(let i=0;i<9;i++)nail(b,-.125+(i%3)*.067,-.072+Math.floor(i/3)*.065,.045,.10,1.2-(i%3)*.15);}
  else{for(let i=0;i<5;i++)nail(b,-.16+i*.06,-.06+(i%2)*.11,.016,.15,Math.PI/2);}
 }else if(type==='paintCan'){
  lathe([[0,.015],[.125,.015],[.145,.036],[.145,.28],[.155,.29],[.155,.32],[.137,.32],[.133,.285],[.133,.045],[0,.045]],metal);
  lathe([[.145,.09],[.149,.095],[.149,.235],[.145,.24]],accent);
  if(state==='sealed')lathe([[0,.32],[.154,.32],[.156,.334],[0,.334]],metal);
  else lathe([[0,.265],[.131,.265]],accent);
  const pts=Array.from({length:13},(_,i)=>{const a=Math.PI*i/12;return [.15*Math.cos(a),0,.275+.16*Math.sin(a)]});path(pts,.012,iron,6);rod([-.04,0,.435],[.04,0,.435],.021,darkwood);anchor=[0,0,.435];
 }else if(type==='brush'){
  rod([0,0,.025],[0,0,.27],.039,.026,wood,10);rod([0,0,.075],[0,0,.19],.044,.04,accent,10);
  slab([[-.04,.24],[.04,.24],[.105,.295],[-.105,.295]],-.035,.035,wood);
  box(-.107,.107,-.036,.036,.295,.35,metal);
  for(let i=0;i<8;i++){let x=-.094+i*.027;box(x-.013,x+.012,-.033,.033,.35,.48-(i===0||i===7?.02:0),state==='loaded'?accent:(i%2?paper:light));}
 }else if(type==='roller'){
  rod([0,0,.02],[0,0,.24],.039,.034,accent,10);
  path([[0,0,.24],[0,0,.27],[.19,0,.32],[.19,0,.42],[.13,0,.42]],.017,metal,8);
  rod([-.16,0,.42],[.15,0,.42],.062,.062,state==='loaded'?accent:paper,14);
  for(const s of [-1,1])rod([s*.15,0,.42],[s*.17,0,.42],.043,.043,iron,10);
 }
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,state,team,data,triangles:data.length/18,bounds:{min,max},anchor,support,carry:spec.carry,sockets:spec.sockets?.map(p=>[...p])??[]};
}
function steel(){return [.43,.47,.47]}
