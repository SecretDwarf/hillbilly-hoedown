// Original low-poly farm mechanisms. +Z up, +Y front.
// phase is a normalized control value (0–1), not a physical simulation.
export const MACHINE_TEAMS={neutral:[.48,.43,.34],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const MACHINE_CATALOG={
 crank:{label:'Hand crank',use:'Butter churns and cooperative machinery',cycle:true},
 lever:{label:'Floor lever',use:'Operate trapdoors, switches and gates'},
 pulley:{label:'Pulley hoist',use:'Raise produce baskets and cargo'},
 gear:{label:'Meshed gear pair',use:'Visible machine drive and puzzle feedback',cycle:true},
 conveyor:{label:'Conveyor belt',use:'Sorting produce and moving targets',cycle:true},
 button:{label:'Push button',use:'Timed actions and team controls'},
 valve:{label:'Valve wheel',use:'Control water and farm equipment',cycle:true},
 pump:{label:'Hand water pump',use:'Water collection and timed pumping'},
 press:{label:'Hand press',use:'Juice, butter and food preparation'},
 gate:{label:'Hinged gate',use:'Animal pens and racecourse control'},
 chute:{label:'Tilting chute',use:'Sort produce into bins'},
 winch:{label:'Rope winch',use:'Lift loads and pull farm equipment',cycle:true},
 pedal:{label:'Foot pedal',use:'Hands-free machine control'}
};
const wood=[.64,.43,.24],light=[.83,.64,.39],dark=[.38,.26,.16],cream=[.96,.91,.77],iron=[.33,.37,.36],steel=[.65,.68,.65],rubber=[.19,.20,.19],gold=[.93,.71,.23];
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
function rotate(p,axis,a){const [x,y,z]=axis,c=Math.cos(a),s=Math.sin(a),dot=p[0]*x+p[1]*y+p[2]*z;return [p[0]*c+(y*p[2]-z*p[1])*s+x*dot*(1-c),p[1]*c+(z*p[0]-x*p[2])*s+y*dot*(1-c),p[2]*c+(x*p[1]-y*p[0])*s+z*dot*(1-c)];}
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
function gear(b,center,r,n,col,depth=.10,offset=0){const [x,y,z]=center;b.rod([x,y-depth/2,z],[x,y+depth/2,z],r*.89,col,n);for(let i=0;i<n;i++){const a=i*TAU/n+offset,pts=[[-.13,.82],[.13,.82],[.10,1.12],[-.10,1.12]],p=(t,Y)=>[x+r*(t[0]*Math.cos(a)+t[1]*Math.sin(a)),Y,z+r*(-t[0]*Math.sin(a)+t[1]*Math.cos(a))],lo=pts.map(t=>p(t,y-depth/2)),hi=pts.map(t=>p(t,y+depth/2));b.quad(...lo,col);b.quad(...hi,col);for(let j=0;j<4;j++)b.quad(lo[j],lo[(j+1)%4],hi[(j+1)%4],hi[j],col);}b.rod([x,y-depth*.65,z],[x,y+depth*.68,z],r*.26,steel,10);}
function rim(b,center,r,col){const [x,y,z]=center;const pts=Array.from({length:17},(_,i)=>[x+r*Math.sin(i*TAU/16),y,z+r*Math.cos(i*TAU/16)]);b.path(pts,.033,col,6);for(let i=0;i<4;i++){const a=i*TAU/4;b.rod(center,[x+r*Math.sin(a),y,z+r*Math.cos(a)],.023,col,6);}b.rod([x,y-.06,z],[x,y+.06,z],.07,steel,10);}
function stand(b,w=.42,d=.30,h=.83){b.box(-w,w,-d,d,0,.075,dark);for(const x of [-w*.63,w*.63])b.box(x-.055,x+.055,-.09,.09,.075,h-.09,wood);b.box(-w,w,-.15,.15,h-.09,h,light);}
function cage(b,w,d,z,h){b.box(-w,w,-d,d,z,z+.035,wood);for(const s of [-1,1]){b.box(s*w-.025,s*w+.025,-d,d,z,z+h,light);b.box(-w,w,s*d-.025,s*d+.025,z,z+h,wood);}}
export function machineMesh({type='crank',team='red',phase=0}={}){
 const spec=MACHINE_CATALOG[type],col=MACHINE_TEAMS[team];if(!spec||!col||!Number.isFinite(phase)||phase<0||phase>1)throw Error('Unknown machine, team, or phase');
 const b=builder(),parts=[],{box,rod,quad,path,lathe}=b;let grips=[],anchors=[];
 // Each part retains its neutral geometry, its transform, and its posed geometry.
 function moving(id,pivot,axis,angle,translation,build,localGrips=[],motion={}){const q=builder();build(q);const rest=q.finish(),data=new Float32Array(rest.length),pose=p=>add(add(pivot,rotate(sub(p,pivot),axis,angle)),translation);for(let i=0;i<rest.length;i+=6){data.set(pose([rest[i],rest[i+1],rest[i+2]]),i);data.set(rest.subarray(i+3,i+6),i+3);}parts.push({id,pivot,axis,angle,translation,motion,restData:rest,data});grips.push(...localGrips.map(pose));}
 const spin=(id,pivot,angle,build,g=[],axis=[0,1,0],limits=[0,TAU])=>moving(id,pivot,axis,angle,[0,0,0],build,g,{kind:'rotation',limits});
 const slide=(id,pivot,translation,build,g=[],limits=[0,1])=>moving(id,pivot,[0,0,1],0,translation,build,g,{kind:'translation',limits});
 if(type==='crank'){
  stand(b);const p=[0,.18,.77];rod([0,-.19,.77],p,.075,iron);spin('crank',p,phase*TAU,q=>{q.rod(p,[0,.25,.77],.065,steel);q.rod([0,.25,.77],[0,.25,1.05],.036,iron);q.rod([0,.25,1.05],[0,.45,1.05],.045,col);},[[0,.37,1.05]]);anchors=[p];
 }else if(type==='lever'){
  box(-.36,.36,-.27,.27,0,.07,dark);box(-.26,.26,-.14,.14,.07,.23,iron);const p=[0,0,.20];rod([-.26,0,.20],[.26,0,.20],.055,steel);spin('lever',p,-.69+phase*1.38,q=>{q.rod(p,[0,0,.88],.045,steel);q.lathe([[.075,.86],[.09,.9],[.07,.98],[0,1.01]],col,10);},[[0,0,.93]],[1,0,0],[-.69,.69]);anchors=[p];
 }else if(type==='pulley'){
  box(-.58,.58,-.30,.30,0,.07,dark);for(const x of [-.5,.5])box(x-.045,x+.045,-.06,.06,.07,1.85,wood);box(-.60,.60,-.09,.09,1.80,1.9,light);const p=[0,.10,1.67];rod([0,-.1,1.67],p,.045,steel);spin('pulley',p,phase*4.5,q=>rim(q,p,.16,iron),[],[0,1,0],[0,4.5]);const z=.23+phase*.82;rod([-.15,.10,1.67],[-.15,.10,.27+(1-phase)*.65],.014,dark);rod([.15,.10,1.67],[.15,.10,z+.29],.014,dark);slide('basket',[.15,.10,.23],[0,0,phase*.82],q=>{cage(q,.25,.22,.23,.23);},[],[0,.82]);grips=[[-.15,.10,.27+(1-phase)*.65]];anchors=[p,[.15,.10,z+.29]];
 }else if(type==='gear'){
  box(-.67,.67,-.25,.25,0,.08,dark);box(-.61,.61,-.15,-.055,.08,.90,wood);const a=[-.28,.07,.56],c=[.30,.07,.56];rod([a[0],-.15,a[2]],a,.065,steel);rod([c[0],-.15,c[2]],c,.065,steel);spin('driveGear',a,phase*TAU,q=>gear(q,a,.30,12,col),[],[0,1,0],[0,TAU]);spin('drivenGear',c,-phase*TAU*12/9,q=>gear(q,c,.225,9,iron,.10,Math.PI/9),[],[0,1,0],[-TAU*12/9,0]);anchors=[a,c];
 }else if(type==='conveyor'){
  const L=1.0,h=.60;for(const y of [-.80,.80])for(const x of [-.33,.33])box(x-.055,x+.055,y-.07,y+.07,0,h,wood);
  for(const x of [-.39,.39])box(x-.04,x+.04,-L,L,h-.10,h+.12,col);
  for(const y of [-L,L]){const p=[0,y,h];spin('roller'+y,p,phase*TAU,q=>{q.rod([-.38,y,h],[.38,y,h],.105,iron,12);q.rod([.38,y,h],[.43,y,h],.045,steel,8);},[],[1,0,0]);}
  box(-.35,.35,-L,L,h+.085,h+.11,rubber);box(-.35,.35,-L,L,h-.11,h-.085,rubber);
  for(let i=0;i<10;i++){const y=-L+(((i+phase)%10)/10)*2*L,top=h+.115;slide('slat'+i,[0,-L+i*.2,top],[0,y-(-L+i*.2),0],q=>q.box(-.35,.35,-L+i*.2,-L+i*.2+.042,top,top+.025,steel),[],[-2,2]);}anchors=[[0,-L,h+.14],[0,L,h+.14]];
 }else if(type==='button'){
  box(-.23,.23,-.21,.21,0,.12,iron);lathe([[.165,.12],[.165,.18],[.135,.20]],steel,12);slide('button',[0,0,.20],[0,0,-phase*.06],q=>q.lathe([[.128,.18],[.14,.195],[.14,.26],[.114,.28],[0,.28]],col,12),[[0,0,.28]],[-.06,0]);
 }else if(type==='valve'){
  box(-.37,.37,-.23,.23,0,.065,dark);rod([-.50,0,.22],[.50,0,.22],.105,iron,12);rod([0,0,.22],[0,0,.53],.08,steel);let p=[0,.08,.56];rod([0,0,.53],p,.07,steel);spin('wheel',p,phase*TAU,q=>rim(q,p,.26,col),[[0,.08,.82]]);anchors=[p];
 }else if(type==='pump'){
  box(-.33,.33,-.25,.25,0,.065,dark);rod([0,0,.065],[0,0,.79],.115,col,12);lathe([[.14,.75],[.14,.81],[.09,.88],[0,.88]],iron,12);rod([0,.04,.62],[0,.26,.62],.062,iron);rod([0,.26,.62],[0,.30,.50],.062,iron);const p=[0,0,.79];spin('handle',p,-.27+phase*.75,q=>{q.rod(p,[0,-.51,1.02],.036,steel);q.rod([0,-.39,.966],[0,-.58,1.05],.048,wood);},[[0,-.51,1.02]],[1,0,0],[-.27,.48]);anchors=[[0,.30,.48],p];
 }else if(type==='press'){
  box(-.41,.41,-.34,.34,0,.09,dark);for(const x of [-.34,.34])box(x-.055,x+.055,-.055,.055,.09,1.17,wood);box(-.42,.42,-.14,.14,1.08,1.20,light);cage(b,.24,.22,.09,.19);rod([0,0,.63],[0,0,1.32],.055,steel);slide('platen',[0,0,.78],[0,0,-phase*.44],q=>{q.box(-.23,.23,-.21,.21,.73,.80,iron);q.rod([0,0,.80],[0,0,1.24],.042,steel);},[],[-.44,0]);const p=[0,0,1.31];spin('handle',p,phase*TAU,q=>{q.rod([-.32,0,1.31],[.32,0,1.31],.034,col);q.rod([-.32,0,1.31],[-.32,0,1.39],.06,wood);q.rod([.32,0,1.31],[.32,0,1.39],.06,wood);},[[.32,0,1.37]],[0,0,1]);anchors=[[0,0,.28],p];
 }else if(type==='gate'){
  for(const x of [-.61,.61]){box(x-.11,x+.11,-.15,.15,0,.06,dark);box(x-.06,x+.06,-.06,.06,.06,.95,wood);}const p=[-.55,0,.50];spin('gate',p,phase*Math.PI*.5,q=>{for(const z of [.25,.52,.79])q.box(-.54,.55,-.045,.045,z-.045,z+.045,light);for(const x of [-.50,.50])q.box(x-.045,x+.045,-.055,.055,.16,.88,wood);q.rod([-.51,0,.25],[.51,0,.79],.028,col);},[[.50,.05,.79]],[0,0,1],[0,Math.PI*.5]);anchors=[p];
 }else if(type==='chute'){
  box(-.44,.44,-.35,.35,0,.06,dark);for(const x of [-.30,.30])box(x-.055,x+.055,-.085,.085,.06,.64,wood);const p=[0,0,.62];rod([-.34,0,.62],[.34,0,.62],.04,steel);spin('chute',p,-.30+phase*.60,q=>{q.box(-.31,.31,-.70,.70,.60,.67,light);for(const x of [-.30,.30])q.box(x-.035,x+.035,-.70,.70,.67,.80,col);},[[.32,.60,.75]],[1,0,0],[-.30,.30]);anchors=[p];
 }else if(type==='winch'){
  box(-.48,.48,-.32,.32,0,.08,dark);for(const x of [-.30,.30])box(x-.055,x+.055,-.14,.14,.08,.60,wood);const p=[0,0,.51];spin('drum',p,phase*TAU,q=>{q.rod([-.29,0,.51],[.29,0,.51],.11,dark,12);for(const x of [-.26,.26])q.rod([x-.025,0,.51],[x+.025,0,.51],.18,iron,12);for(let i=0;i<7;i++)q.rod([-.19+i*.06,0,.51],[-.16+i*.06,0,.51],.13,cream,12);q.rod([.28,0,.51],[.43,0,.51],.045,steel);q.rod([.43,0,.51],[.43,0,.74],.033,col);q.rod([.43,0,.74],[.59,0,.74],.045,wood);},[[.53,0,.74]],[1,0,0]);rod([0,.13,.51],[0,.62-phase*.24,.13],.015,cream,6);anchors=[p,[0,.62-phase*.24,.13]];
 }else if(type==='pedal'){
  box(-.23,.23,-.31,.31,0,.065,dark);const p=[0,-.24,.13];for(const x of [-.18,.18])box(x-.025,x+.025,-.29,-.19,.065,.18,iron);spin('pedal',p,.32-phase*.32,q=>{q.box(-.16,.16,-.24,.23,.12,.18,col);for(let i=0;i<5;i++)q.box(-.14,.14,-.18+i*.085,-.16+i*.085,.18,.195,rubber);},[[0,.16,.19]],[1,0,0],[0,.32]);anchors=[p];
 }
 const staticData=b.finish(),data=new Float32Array(staticData.length+parts.reduce((n,p)=>n+p.data.length,0));data.set(staticData);let at=staticData.length;for(const p of parts){data.set(p.data,at);at+=p.data.length;}
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,team,phase,data,staticData,parts,grips,anchors,triangles:data.length/18,bounds:{min,max}};
}
