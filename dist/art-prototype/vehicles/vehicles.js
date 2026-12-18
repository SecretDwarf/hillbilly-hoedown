// Original Hillbilly Hoedown vehicle meshes, +Y forward, +Z up.
// Wheel axis is X, wheel centers and steering flags are model-local. Geometry only.
export const VEHICLE_TEAMS={red:[.74,.23,.18],blue:[.22,.47,.70],green:[.32,.54,.29],gold:[.90,.66,.18],neutral:[.53,.48,.38]};
const W=(x,y,r,width,steer=false,style='rubber')=>({center:[x,y,r],radius:r,width,steer,style});
export const VEHICLE_CATALOG={
 tractor:{label:'Farm tractor',use:'Tractor pull and field work',wheels:[W(-.65,-.78,.63,.31),W(.65,-.78,.63,.31),W(-.47,.76,.32,.19,true),W(.47,.76,.32,.19,true)],seat:[0,-.60,.93],hitch:[0,-1.25,.40],front:[0,1.25,.38]},
 pickup:{label:'Vintage pickup',use:'Farm delivery and driving games',wheels:[W(-.72,-1.12,.37,.22),W(.72,-1.12,.37,.22),W(-.72,1.15,.37,.22,true),W(.72,1.15,.37,.22,true)],seat:[-.27,.12,.82],hitch:[0,-1.84,.32],front:[0,1.88,.33]},
 trailer:{label:'Farm trailer',use:'Produce delivery and hauling',wheels:[W(-.87,-.18,.34,.21),W(.87,-.18,.34,.21)],seat:null,hitch:[0,1.64,.34],front:[0,1.64,.34]},
 bicycle:{label:'Farm bicycle',use:'Relay races and mailbox cutscenes',wheels:[W(0,-.77,.43,.085,false,'spoke'),W(0,.75,.43,.085,true,'spoke')],seat:[0,-.25,.98],hitch:null,front:[0,1.18,.43]},
 mower:{label:'Riding mower',use:'Mowing and short obstacle courses',wheels:[W(-.43,-.45,.28,.20),W(.43,-.45,.28,.20),W(-.32,.48,.20,.12,true),W(.32,.48,.20,.12,true)],seat:[0,-.34,.66],hitch:[0,-.88,.22],front:[0,.87,.22]},
 handcart:{label:'Handcart',use:'Feed store runs and hauling',wheels:[W(-.44,-.13,.28,.10,false,'spoke'),W(.44,-.13,.28,.10,false,'spoke')],seat:null,hitch:[0,1.06,.68],front:[0,1.06,.68]},
 plow:{label:'Three-bottom plow',use:'Tilling and tractor attachments',wheels:[W(.48,-.57,.18,.10)],seat:null,hitch:[0,1.08,.35],front:[0,1.08,.35]},
 wagon:{label:'Hay wagon',use:'Team transport and hay hauling',wheels:[W(-.78,-.83,.32,.18),W(.78,-.83,.32,.18),W(-.78,.82,.32,.18,true),W(.78,.82,.32,.18,true)],seat:null,hitch:[0,1.80,.30],front:[0,1.80,.30]}
};
const rubber=[.20,.22,.21],tread=[.14,.16,.15],rim=[.65,.63,.54],steel=[.36,.40,.40],dark=[.23,.27,.27],wood=[.64,.45,.25],woodLight=[.77,.58,.34],glass=[.39,.63,.70],cream=[.94,.86,.62],red=[.76,.21,.13];
const TAU=2*Math.PI;
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m)};
 function tri(a,b,c,col){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;const shade=.76+.24*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function rod(a,b,r,col,n=8){const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*TAU/n)+v[k]*Math.sin(i*TAU/n)));for(let i=0;i<n;i++){quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),col);tri(a,p(a,i+1),p(a,i),col);tri(b,p(b,i),p(b,i+1),col);}}
 function loop(points,r,col,n=6){for(let i=0;i<points.length;i++)rod(points[i],points[(i+1)%points.length],r,col,n);}
 function latheX(rings,col,n=16){const p=(j,i)=>[rings[j][1],rings[j][0]*Math.cos(i*TAU/n),rings[j][0]*Math.sin(i*TAU/n)];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function tapered(x0,x1,y0,y1,z0,z1,inset,col){const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0+inset,y0+inset,z1],f=[x1-inset,y0+inset,z1],g=[x1-inset,y1-inset,z1],h=[x0+inset,y1-inset,z1];for(const q of [[d,c,b,a],[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h],[e,f,g,h]])quad(...q,col);}
 function append(data,center=[0,0,0],spin=0,steer=0){const c=Math.cos(spin),s=Math.sin(spin),u=Math.cos(steer),v=Math.sin(steer);for(let i=0;i<data.length;i+=6){const x=data[i],y=data[i+1]*c-data[i+2]*s,z=data[i+1]*s+data[i+2]*c;out.push(x*u-y*v+center[0],x*v+y*u+center[1],z+center[2],data[i+3],data[i+4],data[i+5]);}}
 return {tri,quad,box,rod,loop,latheX,tapered,append,finish:()=>new Float32Array(out)};
}
export function wheelMesh({radius=.35,width=.19,style='rubber',team='neutral'}={}){
 if(!Number.isFinite(radius)||radius<=0||!Number.isFinite(width)||width<=0||!VEHICLE_TEAMS[team]||!['rubber','spoke'].includes(style))throw Error('Invalid wheel');
 const b=builder(),r=radius,w=width/2,n=16;
 if(style==='spoke'){
  b.latheX([[r*.82,-w],[r*.96,-w],[r,-w*.55],[r,w*.55],[r*.96,w],[r*.82,w],[r*.82,-w]],rubber,n);
  b.latheX([[r*.79,-w*.67],[r*.83,-w*.67],[r*.83,w*.67],[r*.79,w*.67],[r*.79,-w*.67]],rim,n);
  b.latheX([[0,-w],[r*.12,-w],[r*.12,w],[0,w]],steel,10);
  for(let i=0;i<10;i++){const a=i*TAU/10;b.rod([0,0,0],[0,r*.80*Math.cos(a),r*.80*Math.sin(a)],Math.max(.007,r*.025),steel,5);}
 }else{
  b.latheX([[r*.55,-w],[r*.86,-w],[r*.97,-w*.69],[r,w*.69],[r*.86,w],[r*.55,w],[r*.55,-w]],rubber,n);
  b.latheX([[0,-w*.96],[r*.55,-w*.96],[r*.58,-w*.78],[r*.58,w*.78],[r*.55,w*.96],[0,w*.96]],rim,n);
  b.latheX([[0,-w*1.04],[r*.34,-w*1.04],[r*.34,w*1.04],[0,w*1.04]],VEHICLE_TEAMS[team],12);
  // Low-profile angled tread facets, part of the rotating wheel.
  for(let i=0;i<n;i++){const a=i*TAU/n+.05,c=a+.11,P=(x,t,R)=>[x,R*Math.cos(t),R*Math.sin(t)];for(const sign of [-1,1])b.quad(P(sign*w*.72,a,r*1.012),P(sign*w*.72,c,r*1.012),P(0,c+.12,r*1.012),P(0,a+.12,r*1.012),tread);}
 }
 return {data:b.finish(),radius,width,axis:[1,0,0]};
}
function seat(b,x,y,z,w=.42,d=.38){b.tapered(x-w/2,x+w/2,y-d/2,y+d/2,z,z+.09,.025,black());b.box(x-w/2,x+w/2,y-d/2-.025,y-d/2+.035,z+.08,z+.34,dark);}
function black(){return [.18,.20,.19];}
function steering(b,y,z){b.rod([0,y+.15,z-.25],[0,y,z],.035,steel);const pts=Array.from({length:12},(_,i)=>{const a=i*TAU/12;return [.18*Math.cos(a),y+.13*Math.sin(a),z+.08*Math.sin(a)]});b.loop(pts,.021,black());b.rod([-.15,y,z],[.15,y,z],.016,steel);}
function lamps(b,xs,y,z){for(const x of xs){b.rod([x,y-.028,z],[x,y+.025,z],.086,steel,10);b.rod([x,y+.026,z],[x,y+.037,z],.065,cream,10);}}
function wagonDeck(b,w,d,z){for(let i=0;i<7;i++){let x=-w/2+i*w/7;b.box(x+.003,x+w/7-.003,-d/2,d/2,z-.055,z,woodLight.map(v=>v*(.94+.06*Math.cos(i))));}}
function sideRails(b,w,d,z,col){for(const x of [-w/2,w/2]){for(const y of [-d/2+.04,0,d/2-.04])b.box(x-.025,x+.025,y-.03,y+.03,z,z+.37,col);for(const h of [.10,.27])b.box(x-.027,x+.027,-d/2,d/2,z+h,z+h+.07,col);}}
export function vehicleBodyMesh({type='tractor',team='red',tailgateOpen=false}={}){
 const spec=VEHICLE_CATALOG[type],p=VEHICLE_TEAMS[team];if(!spec||!p)throw Error('Unknown vehicle or team');const b=builder(),{box,rod,tapered}=b;
 if(type==='tractor'){
  box(-.34,.34,-1.06,1.03,.32,.55,steel);box(-.28,.28,-.22,.99,.55,.91,p);tapered(-.28,.28,-.22,.99,.91,1.05,.07,p);
  box(-.26,.26,.995,1.04,.62,.96,dark);for(let i=0;i<5;i++)box(-.20,.20,1.042,1.055,.65+i*.055,.675+i*.055,rim);
  lamps(b,[-.34,.34],.88,.90);
  rod([.18,.36,1.01],[.18,.36,1.51],.037,dark);rod([.18,.36,1.51],[.18,.43,1.56],.043,dark);
  for(const s of [-1,1]){box(s*.65-.22,s*.65+.22,-1.02,-.31,1.21,1.27,p);box(s*.37-.035,s*.37+.035,-.96,-.39,.53,1.23,p);box(s*.44-.13,s*.44+.13,-.35,.14,.33,.38,steel);}
  box(-.26,.26,-.99,-.32,.54,.71,steel);rod([0,-.60,.71],[0,-.60,.93],.055,steel);seat(b,0,-.60,.93);steering(b,-.28,1.20);
  box(-.09,.09,-1.25,-1.02,.37,.43,steel);
 }else if(type==='pickup'){
  box(-.67,.67,-1.66,1.74,.28,.48,steel);
  // Rounded fender-like stepped body, cabin and open cargo bed.
  tapered(-.76,.76,.54,1.70,.48,.88,.08,p);box(-.60,.60,1.69,1.75,.51,.79,dark);
  for(let i=0;i<4;i++)box(-.44,.44,1.752,1.77,.53+i*.055,.552+i*.055,rim);
  lamps(b,[-.55,.55],1.66,.74);box(-.77,.77,1.72,1.88,.33,.43,metal());box(-.76,.76,-1.84,-1.71,.33,.43,metal());
  box(-.69,.69,-.48,.60,.46,.87,p);tapered(-.67,.67,-.43,.53,.87,1.49,.08,p);
  // Windshield and side windows inset on the upper tapered cabin exterior.
  b.quad([-.54,.525,.94],[.54,.525,.94],[.51,.464,1.41],[-.51,.464,1.41],glass);
  for(const s of [-1,1]){const x=s*.674,top=s*.614;b.quad([x,-.32,.94],[x,.40,.94],[top,.36,1.39],[top,-.25,1.39],glass);box(Math.min(x,x+s*.022),Math.max(x,x+s*.022),-.20,-.03,.84,.88,rim);}
  box(-.57,.57,-.446,-.433,1.01,1.33,glass);
  for(const s of [-1,1])box(s*.66-.07,s*.66+.07,-1.71,-.49,.49,.95,p);
  box(-.69,.69,-1.70,-.48,.48,.53,p);
  if(tailgateOpen)box(-.65,.65,-2.12,-1.70,.48,.54,p);else box(-.69,.69,-1.73,-1.66,.52,.94,p);
  for(const s of [-1,1])box(s*.62-.055,s*.62+.055,-1.754,-1.732,.68,.80,red);
  rod([0,-1.84,.32],[0,-1.68,.32],.044,steel);
 }else if(type==='trailer'||type==='wagon'){
  const is=type==='trailer',w=is?1.48:1.34,d=is?1.80:2.30,z=is?.44:.47;
  box(-w/2,w/2,-d/2,d/2,z-.15,z-.06,steel);wagonDeck(b,w,d,z);
  sideRails(b,w,d,z,is?p:wood);
  if(is){box(-w/2,w/2,d/2-.055,d/2,z,z+.39,p);if(tailgateOpen)box(-w/2,w/2,-d/2-.38,-d/2,z-.015,z+.035,p);else box(-w/2,w/2,-d/2,-d/2+.055,z,z+.39,p);}
  else{box(-w/2,w/2,-d/2,-d/2+.04,z,z+.18,wood);box(-w/2,w/2,d/2-.04,d/2,z,z+.18,wood);}
  for(const s of [-1,1])rod([s*w*.30,d/2,z-.15],[0,spec.hitch[1]-.02,spec.hitch[2]],.045,steel);
  rod([0,spec.hitch[1]-.11,spec.hitch[2]],[0,spec.hitch[1]+.04,spec.hitch[2]],.06,steel,10);
  if(is)rod([0,d/2+.23,z-.12],[0,d/2+.23,.06],.035,steel);
 }else if(type==='bicycle'){
  // Two distinct triangular frame loops, thin wheels and raised handlebars.
  const A=[0,-.77,.43],B=[0,.03,.35],C=[0,-.25,.91],D=[0,.49,.98],E=[0,.75,.43];
  for(const [a,c] of [[A,B],[A,C],[B,C],[B,D],[C,D],[D,E]])rod(a,c,.033,p);
  rod([0,.49,.98],[0,.55,1.18],.029,steel);rod([-.27,.57,1.18],[.27,.57,1.18],.024,steel);
  for(const s of [-1,1])rod([s*.17,.57,1.18],[s*.28,.57,1.18],.035,dark);
  rod([0,-.25,.91],[0,-.25,.98],.027,steel);tapered(-.095,.095,-.40,-.16,.98,1.04,.022,dark);
  rod([-.12,.03,.35],[.12,.03,.35],.027,steel);
  box(-.18,-.10,.09,.19,.29,.33,dark);box(.10,.18,-.13,-.03,.39,.43,dark);
  rod([0,-.77,.43],[0,.03,.35],.014,steel);
 }else if(type==='mower'){
  box(-.36,.36,-.70,.70,.19,.37,steel);tapered(-.33,.33,.08,.72,.36,.68,.05,p);
  box(-.30,.30,.71,.74,.40,.62,black());lamps(b,[-.20,.20],.72,.58);
  for(const s of [-1,1])box(s*.41-.14,s*.41+.14,-.66,-.23,.51,.57,p);
  box(-.48,.48,-.10,.31,.14,.22,p);box(-.51,.51,-.08,.29,.12,.15,steel);box(.47,.67,-.05,.20,.13,.17,steel);
  rod([0,-.34,.35],[0,-.34,.66],.045,steel);seat(b,0,-.34,.66,.37,.28);steering(b,.03,.92);
  box(-.10,.10,-.88,-.70,.19,.25,steel);
 }else if(type==='handcart'){
  wagonDeck(b,.79,1.03,.42);box(-.42,.42,-.53,.53,.31,.37,wood);sideRails(b,.80,1.03,.42,wood);box(-.40,.40,-.55,-.51,.42,.75,p);
  for(const s of [-1,1]){rod([s*.35,.38,.41],[s*.31,1.06,.68],.045,wood);rod([s*.31,.88,.60],[s*.31,1.06,.68],.055,p);rod([s*.28,-.43,.31],[s*.28,-.43,.05],.033,steel);}
  rod([-.31,1.06,.68],[.31,1.06,.68],.032,steel);
 }else if(type==='plow'){
  rod([-.40,-.62,.39],[.37,.53,.39],.06,p);rod([-.40,-.62,.39],[-.03,.89,.35],.045,p);rod([.37,.53,.39],[0,1.08,.35],.046,steel);rod([-.03,.89,.35],[0,1.08,.35],.046,steel);
  // Three swept, beveled moldboards and points, distinct silhouettes.
  for(let i=0;i<3;i++){let x=.25-i*.29,y=.22-i*.35;rod([x,y,.39],[x,y,.15],.033,steel);
   const a=[x-.13,y+.14,.035],c=[x+.15,y+.13,.035],d=[x+.20,y-.24,.09],e=[x-.05,y-.19,.28],f=[x-.19,y-.07,.25];
   b.quad(a,c,d,e,metal());b.tri(a,e,f,steel);b.tri(a,c,[x,y+.23,.026],rim);
  }
  rod([.31,-.57,.39],[.48,-.57,.18],.035,steel);
 }
 // Axles for motor vehicles and carts, independent from wheels.
 const axles=new Map();for(const w of spec.wheels){let [x,y,z]=w.center;let a=axles.get(y)||{lo:x,hi:x,z};a.lo=Math.min(a.lo,x);a.hi=Math.max(a.hi,x);axles.set(y,a);}for(const [y,a] of axles)if(a.hi-a.lo>.1)rod([a.lo,y,a.z],[a.hi,y,a.z],.035,steel);
 return {data:b.finish(),seat:spec.seat?[...spec.seat]:null,hitch:spec.hitch?[...spec.hitch]:null,wheels:spec.wheels.map(w=>({...w,center:[...w.center]}))};
}
function metal(){return [.61,.65,.63];}
export function vehicleMesh({type='tractor',team='red',spin=0,steer=0,tailgateOpen=false}={}){
 if(!Number.isFinite(spin)||!Number.isFinite(steer))throw Error('Invalid motion');const body=vehicleBodyMesh({type,team,tailgateOpen}),b=builder();b.append(body.data);
 const a=Math.max(-.58,Math.min(.58,steer));
 for(const w of body.wheels){const m=wheelMesh({radius:w.radius,width:w.width,style:w.style,team});b.append(m.data,w.center,spin,w.steer?a:0);}
 const data=b.finish(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {type,team,data,triangles:data.length/18,wheels:body.wheels,seat:body.seat,hitch:body.hitch,bounds:{min,max}};
}

// Paper Route art reuses the same bicycle as races and cutscenes.
export const PAPER_ROUTE_STATES=Object.freeze(['bundled','delivered']);
export const PAPER_BICYCLE=Object.freeze([-12.15,-.24,0]);
export const PAPER_DROP=Object.freeze([-10.97,-.92,0]);
export const PAPER_LOOKOUT=Object.freeze([-10.75,.75]);
export const PAPER_COLLIDERS=Object.freeze([
 {kind:'box',x:PAPER_BICYCLE[0],y:PAPER_BICYCLE[1],w:2.42,h:.50},
 {kind:'box',x:PAPER_DROP[0],y:PAPER_DROP[1],w:.42,h:.34},
].map(Object.freeze));

function foldedPaper(b,x,y,z){
 const leaf=[.92,.89,.77],shadow=[.67,.63,.52],ink=[.23,.33,.35],band=[.60,.23,.16];
 b.box(x-.132,x+.132,y-.087,y+.087,z,z+.038,shadow);
 for(const i of [0,1,2])b.box(x-.135,x+.135,y-.09,y+.09,z+.009+i*.011,z+.015+i*.011,leaf);
 b.box(x-.137,x+.137,y-.017,y+.017,z+.036,z+.046,band);
 b.box(x-.093,x+.076,y+.036,y+.046,z+.038,z+.041,ink);
 for(const width of [.064,.096,.084]){const off=(width-.08)*.65;b.box(x-.092,x-.092+width,y-.063+off,y-.059+off,z+.038,z+.040,ink);}
}
export function paperRouteProps(state='bundled'){
 if(!PAPER_ROUTE_STATES.includes(state))throw new RangeError('Invalid Paper Route preview state');
 const bike=builder(),drop=builder(),tan=[.65,.41,.23],canvas=[.55,.37,.22];
 bike.append(vehicleMesh({type:'bicycle',team:'blue'}).data);
 bike.box(-.19,.19,-1.07,-.56,.89,.926,steel);
 for(const x of [-.145,.145]){
  bike.rod([0,-.77,.43],[x,-.93,.90],.019,steel);
  bike.rod([x,-.99,.906],[x,-.60,.906],.021,steel);
 }
 bike.rod([0,-.32,.93],[0,-.57,.91],.021,steel);
 bike.rod([.06,-.11,.37],[.19,-.24,.034],.019,dark);
 for(const s of [-1,1]){
  const x=s*.15;
  bike.box(x-.057,x+.057,-.99,-.59,.66,.93,canvas);
  bike.box(x-.059,x+.059,-.99,-.60,.877,.937,tan);
  bike.box(x-.038,x+.038,-1.001,-.988,.834,.861,cream);
 }
 drop.box(-.21,.21,-.17,.17,.026,.078,wood);
 for(const x of [-.18,.18])drop.box(x-.027,x+.027,-.17,.17,.079,.16,woodLight);
 for(const y of [-.145,.145])drop.box(-.21,.21,y-.027,y+.027,.079,.16,tan);
 if(state==='bundled')foldedPaper(bike,0,-.83,.936);
 else foldedPaper(drop,0,0,.078);
 return [
  {id:'paper-bicycle',position:PAPER_BICYCLE,angle:Math.PI/2,data:bike.finish()},
  {id:'paper-drop',position:PAPER_DROP,angle:0,data:drop.finish()},
 ];
}

// Scenery for the Full Pull lane. +Y points from the starting rig to the finish.
export const PULL_LANE=Object.freeze([-2.96,-9.82,0]);
export const PULL_LOOKOUT=Object.freeze([-1.35,-7.29]);
export const PULL_MARKERS=Object.freeze([-1.42,-.36,.70,1.76]);
const tractorOffset=-.45,sledOffset=-2.08;
export const PULL_COLLIDERS=Object.freeze([
 {kind:'box',x:PULL_LANE[0],y:PULL_LANE[1]+tractorOffset,w:1.31,h:1.98},
 {kind:'box',x:PULL_LANE[0],y:PULL_LANE[1]+sledOffset,w:.94,h:1.14},
 ...[-1.18,1.18].map(x=>({kind:'circle',x:PULL_LANE[0]+x,y:PULL_LANE[1]+2.25,r:.13})),
 ...PULL_MARKERS.map(y=>({kind:'circle',x:PULL_LANE[0]-1.11,y:PULL_LANE[1]+y,r:.09})),
].map(Object.freeze));

export function tractorPullLaneMeshes(){
 const b=builder(),surface=builder(),runners=[.30,.34,.33],ochre=[.69,.48,.28],dirt=[.43,.29,.16],darkSoil=[.35,.22,.12];
 const {box,rod,tri,tapered}=b;
 // Compact art lane with ruts and distance ticks; stays below the vehicle wheels.
 for(let i=0;i<12;i++){
  const y=-2.80+i*.443,edge=1.02+Math.sin(i*2.72)*.035;
  const at=(x,v,z)=>[x,v,z];
  surface.quad(at(-edge,y,.016),at(edge,y,.016),at(edge,y+.443,.016),at(-edge,y+.443,.016),dirt.map(v=>v*(.94+.06*Math.cos(i))));
  for(const x of [-.48,.48])
   surface.quad(at(x-.10,y,.019),at(x+.10,y,.019),at(x+.11,y+.443,.019),at(x-.09,y+.443,.019),darkSoil);
 }
 for(const y of [-1.44,...PULL_MARKERS.slice(1),2.25])for(const x of [-.90,.90]){
  surface.box(x-.16,x+.16,y-.025,y+.025,.020,.025,cream);
 }
 b.append(vehicleMesh({type:'tractor',team:'red'}).data.map((v,i)=>i%6<3?v*.75:v),[0,tractorOffset,.022]);
 // Sled with dark runners, steel ballast plates and a short visible drawbar.
 for(const x of [-.31,.31]){
  box(x-.085,x+.085,sledOffset-.54,sledOffset+.49,.029,.128,runners);
  rod([x,sledOffset+.38,.077],[x,sledOffset+.60,.159],.054,runners,6);
 }
 box(-.416,.416,sledOffset-.48,sledOffset+.40,.14,.238,steel);
 for(let j=0;j<3;j++){
  const z=.246+j*.066;
  tapered(-.33,.33,sledOffset-.37,sledOffset+.03,z,z+.054,.016,[.40+j*.04,.43+j*.035,.42+j*.03]);
 }
 for(const x of [-.26,.26])for(const y of [sledOffset-.29,sledOffset-.04])rod([x,y,.245],[x,y,.449],.024,rim,6);
 rod([0,sledOffset+.40,.191],[0,tractorOffset-.938,.322],.036,steel,8);
 // Painted distance posts have increasing stripe counts: cues aren't color only.
 for(const [i,y] of PULL_MARKERS.entries()){
  box(-1.17,-1.05,y-.036,y+.036,0,.47,wood);
  box(-1.195,-1.025,y-.061,y+.059,.465,.56,ochre);
  for(let j=0;j<=i;j++)box(-1.197,-1.023,y+.061,y+.071,.25+j*.044,.271+j*.044,cream);
 }
 // Tall finish posts and an alternating pennant line, clear of the lane itself.
 for(const x of [-1.18,1.18]){
  box(x-.075,x+.075,2.20,2.30,0,1.51,wood);
  box(x-.102,x+.102,2.184,2.32,1.45,1.56,ochre);
 }
 const height=x=>1.50-.16*(1-(x/1.18)**2);
 const line=Array.from({length:9},(_,i)=>{const x=-1.18+i*.295;return [x,2.25,height(x)];});
 for(let i=1;i<line.length;i++)rod(line[i-1],line[i],.014,cream,6);
 for(let i=0;i<7;i++){
  const x=-.90+i*.30,a=[x-.10,2.266,height(x-.10)],d=[x+.10,2.266,height(x+.10)],tip=[x,2.275,height(x)-.20];
  const color=i%2?cream:red;
  tri(a,d,tip,color);tri(tip,d,a,color);
 }
 return {ground:surface.finish(),objects:b.finish()};
}
