// Hillbilly Hoedown original course props. +Z up; racers travel toward +Y.
// Collision/detection specifications are local metadata, not a physics engine.
export const RACE_TEAMS={neutral:[.48,.43,.34],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const RACE_CATALOG={
 start:{label:'Starting gate',states:['closed','open'],use:'Race launch gate'},
 finish:{label:'Finish arch',states:['ready'],use:'Race finish line'},
 checkpoint:{label:'Checkpoint flag',states:['unvisited','visited'],use:'Lap and relay checkpoints'},
 ramp:{label:'Wooden jump ramp',states:['low','high'],use:'Bike, tractor and footrace jumps'},
 hurdle:{label:'Farm hurdle',states:['upright','fallen'],use:'Jumpable obstacle'},
 bridge:{label:'Plank bridge',states:['rail','open'],use:'Balance and crossing challenge'},
 mud:{label:'Mud patch',states:['wet','dry'],use:'Slowdown and slip zone'},
 ice:{label:'Slippery puddle',states:['water','ice'],use:'Slip and traction challenge'},
 tire:{label:'Tire obstacle',states:['flat','upright'],use:'Step-through and rolling obstacles'},
 hayBarrier:{label:'Hay-bale barrier',states:['single','stacked'],use:'Race borders and crash obstacles'},
 marker:{label:'Course marker',states:['left','right','straight'],use:'Directional course signage'},
 relay:{label:'Relay station',states:['waiting','active'],use:'Player handoff zone'},
 cone:{label:'Painted course cone',states:['upright','knocked'],use:'Slalom and lane markers'},
 beam:{label:'Balance beam',states:['low','high'],use:'Narrow crossing obstacle'}
};
const wood=[.64,.43,.24],light=[.83,.64,.39],dark=[.38,.26,.16],cream=[.96,.91,.77],iron=[.33,.37,.36],rubber=[.19,.20,.19],gold=[.95,.71,.24];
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
const region=(min,max,kind='solid')=>({kind,min,max});
function flags(b,x,y,z,col){b.rod([x,y,0],[x,y,z],.026,wood);b.tri([x,y,z],[x+.43,y,z-.12],[x,y,z-.29],col);}
function patch(b,kind){
 const wet=kind==='wet'||kind==='water',ice=kind==='ice',base=ice?[.52,.77,.82]:kind==='water'?[.33,.61,.69]:wet?[.49,.32,.18]:[.67,.47,.29],edge=ice?[.74,.88,.89]:kind==='water'?[.47,.68,.66]:[.63,.47,.28];
 const p=(i,r,z)=>[Math.cos((i%14)*TAU/14)*r*(1+.08*Math.sin((i%14)*2.3)),Math.sin(i*TAU/14)*r*.68*(1+.05*Math.cos((i%14)*2.3)),z];
 for(let i=0;i<14;i++){b.quad(p(i,.97,.012),p(i+1,.97,.012),p(i+1,.80,.021),p(i,.80,.021),edge);b.tri([0,0,.026],p(i,.80,.021),p(i+1,.80,.021),base);}
 if(ice||wet){for(const [x,y,w] of [[-.34,.04,.20],[.15,-.21,.20],[.40,.15,.16]])b.quad([x-w,y,.032],[x+w,y+.06,.032],[x+w*.65,y+.09,.032],[x-w*.65,y+.04,.032],ice?[.88,.96,.95]:kind==='water'?[.65,.83,.83]:[.63,.43,.27]);}
 else for(const [x,y] of [[-.3,.14],[.32,-.10],[.09,.25]])b.rod([x-.13,y-.08,.031],[x+.13,y+.08,.031],.010,dark,5);
}
function checker(b,w,y,z,h,n=10){for(let i=0;i<n;i++)for(let j=0;j<2;j++){let x=-w/2+i*w/n; b.quad([x,y,z+j*h/2],[x+w/n,y,z+j*h/2],[x+w/n,y,z+(j+1)*h/2],[x,y,z+(j+1)*h/2],(i+j)%2?rubber:cream);}}
function arrow(b,dir,col){const p=(x,z)=>[x,.055,z];if(dir==='straight'){b.quad(p(-.055,.60),p(.055,.60),p(.055,.82),p(-.055,.82),col);b.tri(p(-.16,.80),p(.16,.80),p(0,.99),col);}else{const s=dir==='left'?1:-1;b.quad(p(-s*.19,.72),p(s*.06,.72),p(s*.06,.82),p(-s*.19,.82),col);b.tri(p(s*.22,.77),p(s*.04,.62),p(s*.04,.92),col);}}
export function raceMesh({type='start',state,team='red'}={}){
 const spec=RACE_CATALOG[type],col=RACE_TEAMS[team];if(!spec||!col)throw Error('Unknown race model or team');state=state??spec.states[0];if(!spec.states.includes(state))throw Error('Unknown race state');
 const b=builder(),{box,rod,quad,tri,path,lathe}=b;
 let sockets=[],anchors=[],colliders=[],trigger=null,surface=null;
 if(type==='start'||type==='finish'){
   for(const x of [-1.25,1.25]){box(x-.15,x+.15,-.25,.25,0,.075,dark);box(x-.065,x+.065,-.075,.075,.075,2.20,wood);box(x-.09,x+.09,-.10,.10,1.8,2.15,col);colliders.push(region([x-.15,-.25,0],[x+.15,.25,2.20]));}
   box(-1.33,1.33,-.08,.08,2.14,2.30,wood);
   if(type==='finish'){checker(b,2.34,.092,1.77,.38,12);for(let i=0;i<12;i++)for(let j=0;j<2;j++){let x=-1.14+i*.19,y=-.14+j*.14;box(x,x+.19,y,y+.14,.005,.014,(i+j)%2?cream:rubber);}trigger=region([-1.12,-.10,0],[1.12,.10,1.9],'finish');}
   else{for(const x of [-.48,0,.48]){box(x-.16,x+.16,-.10,.10,1.91,2.18,iron);rod([x,.105,2.045],[x,.145,2.045],.105,state==='open'?[.28,.73,.34]:[.83,.22,.17],10);}
    if(state==='closed'){box(-1.17,1.17,-.07,.07,.49,.66,col);for(let i=0;i<7;i++)box(-1.15+i*.33,-1.03+i*.33,-.075,.075,.49,.66,cream);colliders.push(region([-1.17,-.07,.49],[1.17,.07,.66]));}
    else for(const s of [-1,1])box(s*1.15-.07,s*1.15+.07,-.07,.07,.10,1.28,col);
    trigger=region([-1.12,-.10,0],[1.12,.10,1.9],'start');anchors=[[-.70,-.75,0],[0,-.75,0],[.70,-.75,0]];
   }
   sockets=[[-1.25,0,2.3],[1.25,0,2.3]];
 }else if(type==='checkpoint'){
  const c=state==='visited'?[.30,.72,.35]:col;for(const x of [-.68,.68]){box(x-.13,x+.13,-.13,.13,0,.055,dark);flags(b,x,0,1.36,c);colliders.push(region([x-.13,-.13,0],[x+.13,.13,1.36]));}
  for(let i=0;i<8;i++)box(-.55+i*.138,-.55+(i+1)*.138-.005,-.06,.06,.003,.013,i%2?cream:c);
  trigger=region([-.55,-.15,0],[.55,.15,1.8],'checkpoint');anchors=[[0,0,0]];
 }else if(type==='ramp'){
  const h=state==='high'?.76:.38,w=.80,L=1.65;
  for(const x of [-w,w]){tri([x,-L/2,0],[x,L/2,0],[x,L/2,h],wood);box(x-.035,x+.035,L/2-.08,L/2+.02,0,h,wood);}
  quad([-w,L/2,0],[w,L/2,0],[w,L/2,h],[-w,L/2,h],dark);
  for(let i=0;i<9;i++){let y=-L/2+i*L/9,y1=-L/2+(i+1)*L/9,z=h*i/9,z1=h*(i+1)/9;quad([-w,y,z],[w,y,z],[w,y1,z1],[-w,y1,z1],i%2?light:wood);if(i===8)quad([-w,y,z+.003],[w,y,z+.003],[w,y1,z1+.003],[-w,y1,z1+.003],col);}
  surface={kind:'ramp',corners:[[-w,-L/2,0],[w,-L/2,0],[w,L/2,h],[-w,L/2,h]],rise:h,run:L};anchors=[[0,-L/2,0],[0,L/2,h]];
 }else if(type==='hurdle'){
  if(state==='upright'){for(const x of [-.56,.56]){box(x-.06,x+.06,-.26,.26,0,.06,dark);box(x-.045,x+.045,-.045,.045,.06,.72,wood);}box(-.63,.63,-.045,.045,.60,.74,col);box(-.18,.18,-.05,.05,.599,.741,cream);colliders=[region([-.63,-.045,.60],[.63,.045,.74])];}else{box(-.63,.63,-.06,.06,.03,.15,col);for(const x of [-.56,.56])box(x-.045,x+.045,.06,.71,.02,.11,wood);colliders=[region([-.63,-.06,0],[.63,.71,.15])];}anchors=[[0,-.6,0]];
 }else if(type==='bridge'){
  const w=.49,L=1.30,z=.24;for(const y of [-1.10,1.10])for(const x of [-.37,.37])box(x-.07,x+.07,y-.09,y+.09,0,z,wood);
  for(const x of [-.38,.38])box(x-.055,x+.055,-L,L,.16,z,dark);
  for(let i=0;i<14;i++){let y=-L+i*2*L/14;box(-w,w,y,y+2*L/14-.009,z,z+.07,i%2?light:wood);}
  if(state==='rail')for(const x of [-w,w]){for(const y of [-1.16,0,1.16])box(x-.035,x+.035,y-.035,y+.035,z+.07,.77,wood);box(x-.045,x+.045,-L,L,.71,.79,col);colliders.push(region([x-.045,-L,z+.07],[x+.045,L,.79]));}
  surface={kind:'deck',corners:[[-w,-L,.31],[w,-L,.31],[w,L,.31],[-w,L,.31]]};anchors=[[0,-L,.31],[0,L,.31]];
 }else if(type==='mud'||type==='ice'){
  patch(b,state);trigger={kind:'surface',shape:'ellipse',center:[0,0,0],radii:[.81,.54],effect:state==='ice'?'slip':state==='wet'?'mudSlow':state==='water'?'wetSlip':'none'};surface={kind:'ground',frictionHint:state==='ice'?.12:state==='water'?.35:state==='wet'?.55:1};
 }else if(type==='tire'){
  const R=.33,r=.12,n=16,m=8,p=(i,j)=>{const a=i*TAU/n,k=j*TAU/m,d=R+r*Math.cos(k),x=d*Math.cos(a),y=d*Math.sin(a),z=r*Math.sin(k);return state==='flat'?[x,y,z+r]:[x,z,y+R+r];};for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),i%2?rubber:[.25,.25,.23]);colliders=[{kind:'tireRing',center:state==='flat'?[0,0,r]:[0,0,R+r],outerRadius:R+r,innerRadius:R-r,axis:state==='flat'?[0,0,1]:[0,1,0]}];anchors=[state==='flat'?[0,0,0]:[0,0,R+r]];
 }else if(type==='hayBarrier'){
  const n=state==='stacked'?2:1;for(let i=0;i<n;i++){let z=i*.43;box(-.53,.53,-.29,.29,z,z+.415,i%2?[.82,.62,.24]:[.78,.59,.22]);box(-.51,.51,-.28,.28,z+.415,z+.43,[.68,.48,.17]);for(const x of [-.32,.32]){box(x-.018,x+.018,-.30,.30,z+.429,z+.44,dark);for(const y of [-.295,.295])box(x-.018,x+.018,y-.01,y+.01,z,z+.44,dark);}for(let j=0;j<6;j++){const x=-.47+j*.17;for(const sy of [-1,1])for(const dz of [.10,.27])rod([x,sy*.295,z+dz],[x+.09,sy*.295,z+dz+.06],.011,light,4);}}colliders=[region([-.53,-.30,0],[.53,.30,n*.43])];
 }else if(type==='marker'){
  box(-.15,.15,-.15,.15,0,.05,dark);box(-.04,.04,-.04,.04,.05,1.03,wood);box(-.30,.30,-.05,.05,.56,1.02,cream);arrow(b,state,col);anchors=[[0,0,0]];
 }else if(type==='relay'){
  for(let i=0;i<6;i++){const x=-.72+i*.24;box(x,x+.24,-.34,-.24,.004,.015,i%2?col:cream);box(x,x+.24,.24,.34,.004,.015,i%2?col:cream);}
  for(const x of [-.73,.73]){box(x-.11,x+.11,-.11,.11,0,.05,dark);rod([x,0,.05],[x,0,.93],.035,wood);lathe([[.095,.89],[.11,.95],[.095,1.04],[0,1.09]],state==='active'?[.30,.73,.35]:gold,10,[x,0,0]);}
  trigger=region([-.65,-.24,0],[.65,.24,1.8],'relayHandoff');anchors=[[0,0,0],[0,-.75,0],[0,.75,0]];
 }else if(type==='cone'){
  const q=builder();q.box(-.20,.20,-.20,.20,0,.055,rubber);q.lathe([[.14,.055],[.17,.065],[.095,.25],[.045,.40],[.035,.43],[0,.43]],col,10);q.lathe([[.139,.15],[.118,.20],[.099,.25]],cream,10);
  if(state==='upright')b.append(q.finish());else b.append(q.finish(),[0,.22,.20],0,Math.PI/2);
  colliders=[state==='upright'?region([-.20,-.20,0],[.20,.20,.43]):region([-.20,-.21,0],[.20,.42,.40])];
 }else if(type==='beam'){
  const h=state==='high'?.55:.24;for(const y of [-.85,.85]){box(-.35,.35,y-.12,y+.12,0,.07,wood);box(-.11,.11,y-.08,y+.08,.07,h,wood);}
  box(-.13,.13,-1.10,1.10,h,h+.085,light);for(const y of [-1.0,1.0])box(-.135,.135,y-.07,y+.07,h+.084,h+.092,col);
  surface={kind:'deck',corners:[[-.13,-1.10,h+.085],[.13,-1.10,h+.085],[.13,1.10,h+.085],[-.13,1.10,h+.085]]};anchors=[[0,-1.1,h+.085],[0,1.1,h+.085]];
 }
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,state,team,data,triangles:data.length/18,bounds:{min,max},anchors,sockets,colliders,trigger,surface};
}
