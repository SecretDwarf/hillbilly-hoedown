// Hillbilly Hoedown breakable/repairable props. +Z up; +Y front.
// Damage states are authored meshes. Detached pieces expose separate vertex data
// and their local resting transforms; repair tasks are metadata, not simulation.
import {fencePanelMesh,FENCE_FINISHES} from '../fence/fence.js';
import {crateMesh,crateLidMesh} from '../crate/crate.js';
import {barrelMesh} from '../barrel/barrel.js';
export const REPAIR_TEAMS={neutral:[.48,.43,.34],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
const states=['intact','damaged','repaired'];
export const REPAIR_CATALOG={
 mailbox:{label:'Roadside mailbox',states,use:'Bicycle cutscene and mailbox repair'},
 fence:{label:'Farm fence panel',states,use:'Animal escapes and fence repair'},
 crate:{label:'Shipping crate',states,use:'Broken produce crates and rebuilding'},
 barrel:{label:'Wooden barrel',states,use:'Spilled supplies and barrel repair'},
 sign:{label:'Wooden road sign',states,use:'Farm navigation and roadside repair'},
 bridge:{label:'Plank walkway',states,use:'Crossing repair and obstacle routes'},
 barnDoor:{label:'Barn door panel',states,use:'Barn maintenance and animal escapes'},
 wheel:{label:'Wagon wheel',states,use:'Cart and wagon repair'},
 plank:{label:'Replacement plank',states:['ready'],use:'Replace broken wood'},
 splinter:{label:'Splintered board',states:['ready'],use:'Collectible debris'},
 strap:{label:'Metal repair strap',states:['ready'],use:'Reinforce damaged joints'},
 nail:{label:'Loose nail',states:['ready'],use:'Hammering and repair supplies'},
 hinge:{label:'Replacement hinge',states:['ready'],use:'Reconnect damaged doors'}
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
function beam(b,a,c,w,d,col=wood){const p=t=>[t[0],t[1]-d/2,t[2]],dx=c[0]-a[0],dz=c[2]-a[2],len=Math.hypot(dx,dz)||1,u=[-dz/len*w/2,0,dx/len*w/2],plus=(v,k)=>v.map((x,i)=>x+k*u[i]),front=[plus(p(a),1),plus(p(c),1),plus(p(c),-1),plus(p(a),-1)],back=front.map(v=>[v[0],v[1]+d,v[2]]);b.quad(...front,col);b.quad(...back,col);for(let i=0;i<4;i++)b.quad(front[i],front[(i+1)%4],back[(i+1)%4],back[i],col);}
function jagged(b,x0,x1,y0,y1,z0,z1,col,side=1){const span=x1-x0,end=side===1?x1:x0,inner=side===1?x0:x1,d=span*.16;const xy=[[inner,z0],[end-side*d,z0],[end,z0+(z1-z0)*.27],[end-side*d*1.25,z0+(z1-z0)*.56],[end,z1],[inner,z1]];const p=(v,y)=>[v[0],y,v[1]],a=xy.map(v=>p(v,y0)),c=xy.map(v=>p(v,y1));for(let i=1;i<a.length-1;i++){b.tri(a[0],a[i],a[i+1],col);b.tri(c[0],c[i+1],c[i],col);}for(let i=0;i<a.length;i++)b.quad(a[i],a[(i+1)%a.length],c[(i+1)%a.length],c[i],i===0||i===a.length-1?col:light);}
function post(b,x=0,height=.90){b.box(x-.073,x+.073,-.073,.073,0,height-.06,wood);const r=.073,t=.043,z=height-.06;const lo=[[-r,-r],[r,-r],[r,r],[-r,r]].map(v=>[v[0]+x,v[1],z]),hi=[[-t,-t],[t,-t],[t,t],[-t,t]].map(v=>[v[0]+x,v[1],height]);for(let i=0;i<4;i++)b.quad(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],wood);b.quad(...hi,wood);}
function mailboxBody(b,col){const p=(r,a,y)=>[r*Math.cos(a),y,.16+r*Math.sin(a)],N=10,front=.29,back=-.32,R=.22,r=.195;for(let i=0;i<N;i++){const a=i*Math.PI/N,c=(i+1)*Math.PI/N;b.quad(p(R,a,back),p(R,c,back),p(R,c,front),p(R,a,front),col);b.quad(p(r,a,back),p(r,c,back),p(r,c,front),p(r,a,front),steel);b.quad(p(R,a,front),p(R,c,front),p(r,c,front),p(r,a,front),steel);b.tri([0,back,.16],p(R,c,back),p(R,a,back),col);}for(const s of [-1,1])b.box(s*R-.014,s*R+.014,back,front,0,.162,col);b.box(-R,R,back,front,0,.022,steel);b.box(-R,R,back-.012,back,0,.16,col);}
function mailboxDoor(b,col){b.box(-.207,.207,-.016,.016,0,.16,col);for(let i=0;i<10;i++){let a=i*Math.PI/10,c=(i+1)*Math.PI/10;for(const y of [-.016,.016])b.tri([0,y,.16],[.207*Math.cos(a),y,.16+.207*Math.sin(a)],[.207*Math.cos(c),y,.16+.207*Math.sin(c)],col);b.quad([.207*Math.cos(a),-.016,.16+.207*Math.sin(a)],[.207*Math.cos(c),-.016,.16+.207*Math.sin(c)],[.207*Math.cos(c),.016,.16+.207*Math.sin(c)],[.207*Math.cos(a),.016,.16+.207*Math.sin(a)],steel);}b.box(-.065,.065,.016,.05,.27,.30,iron);}
function strap(b,w=.11,h=.24){b.box(-w/2,w/2,-.012,.012,-h/2,h/2,steel);for(const z of [-h*.32,h*.32])b.rod([0,.012,z],[0,.022,z],.014,iron,6);}
function wheel(b,col,missing=false,onlyMissing=false){const R=.43,r=.355,y=.052,N=14,p=(a,R,Y)=>[R*Math.cos(a),Y,R*Math.sin(a)+.43];for(let i=0;i<N;i++){if((missing&&i>=1&&i<=3)||(onlyMissing&&(i<1||i>3)))continue;let a=i*TAU/N,c=(i+1)*TAU/N;for(const Y of [-y,y])b.quad(p(a,R,Y),p(c,R,Y),p(c,r,Y),p(a,r,Y),col);b.quad(p(a,R,-y),p(c,R,-y),p(c,R,y),p(a,R,y),iron);b.quad(p(a,r,-y),p(c,r,-y),p(c,r,y),p(a,r,y),wood);if((missing&&i===0)||(onlyMissing&&i===3))b.quad(p(c,R,-y),p(c,R,y),p(c,r,y),p(c,r,-y),light);if((missing&&i===4)||(onlyMissing&&i===1))b.quad(p(a,R,-y),p(a,R,y),p(a,r,y),p(a,r,-y),light);}if(onlyMissing)return;for(let i=0;i<8;i++){if(missing&&i===1)continue;let a=i*TAU/8;b.rod([0,0,.43],[r*Math.cos(a),0,.43+r*Math.sin(a)],.032,wood,6);}b.rod([0,-.09,.43],[0,.09,.43],.10,steel,10);}
function bounds(data){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}return {min,max};}
export function repairMesh({type='mailbox',state,team='red',debris=true}={}){
 const spec=REPAIR_CATALOG[type],col=REPAIR_TEAMS[team];if(!spec||!col)throw Error('Unknown repair model or team');state=state??spec.states[0];if(!spec.states.includes(state))throw Error('Invalid repair state');
 const b=builder(),pieces=[],tasks=[],grips=[],{box,rod,quad,path,lathe}=b,broken=state==='damaged',fixed=state==='repaired';
 function piece(id,build,position,angle=0,tilt=0,ground=false){const q=builder();build(q);const localData=q.finish(),p=builder();p.append(localData,position,angle,tilt);let data=p.finish(),offset=0;if(ground){offset=.012-bounds(data).min[2];for(let i=2;i<data.length;i+=6)data[i]+=offset;}pieces.push({id,localData,data,position:[position[0],position[1],position[2]+offset],angle,tilt,bounds:bounds(data)});}
 const task=(id,material,tool,position)=>tasks.push({id,material,tool,position});
 const patch=(p,angle=0)=>{const q=builder();strap(q);b.append(q.finish(),p,angle);};
 if(type==='mailbox'){
  box(-.09,.09,-.075,.075,0,broken?.30:1.04,wood);if(!broken){box(-.25,.25,-.32,.32,1.01,1.07,light);const q=builder();mailboxBody(q,col);b.append(q.finish(),[0,0,1.07]);const d=builder();mailboxDoor(d,col);b.append(d.finish(),[0,.30,1.07]);box(.22,.25,-.12,-.085,1.19,1.49,iron);box(.245,.265,-.12,.045,1.39,1.49,[.82,.22,.17]);if(fixed)patch([0,.086,.48]);}
  else {jagged(b,-.09,.09,-.075,.075,.28,.39,wood);piece('postUpper',q=>q.box(-.09,.09,-.075,.075,0,.73,wood),[-.43,.18,0],.5,Math.PI/2,true);piece('mailboxShell',q=>mailboxBody(q,col),[.38,.28,0],-.43,.45,true);piece('door',q=>mailboxDoor(q,col),[.65,-.34,0],.35,Math.PI/2,true);piece('flag',q=>{q.box(-.017,.017,-.02,.02,0,.29,iron);q.box(-.017,.017,-.02,.14,.20,.29,[.82,.22,.17]);},[-.18,-.35,0],.9,Math.PI/2,true);}
  task('replacePost','plank','hammer',[0,0,.56]);task('mountBox','mailboxShell','hammer',[0,0,1.07]);task('attachDoor','hinge','wrench',[0,.30,1.10]);task('reattachFlag','flag','wrench',[.23,-.1,1.19]);
 }else if(type==='fence'){
  if(!broken){b.append(fencePanelMesh({finish:'natural'}).data);if(fixed){for(const z of [.24,.485,.73]){box(-.13,.13,.038,.067,z-.075,z+.075,light);rod([-.09,.067,z],[-.09,.078,z],.012,iron,6);rod([.09,.067,z],[.09,.078,z],.012,iron,6);}}}
  else{post(b,-.70,.93);post(b,.70,.93);for(let i=0;i<3;i++){const z=.24+i*.245;jagged(b,-.66,-.28-i*.015,-.034,.034,z-.057,z+.057,FENCE_FINISHES.natural.rail,1);jagged(b,.34,.66,-.034,.034,z-.057,z+.057,FENCE_FINISHES.natural.rail,-1);piece('rail'+i,q=>jagged(q,-.30,.30,-.035,.035,0,.115,FENCE_FINISHES.natural.rail,i%2?1:-1),[(i-1)*.18,.25+i*.18,0],-.6+i*.75,Math.PI/2,true);}}
  for(let i=0;i<3;i++)task('rail'+i,'plank','hammer',[0,0,.24+i*.245]);
 }else if(type==='crate'){
  if(!broken){b.append(crateMesh({finish:'pine'}).data);if(fixed){box(-.34,.34,.418,.447,.26,.35,light);for(const x of [-.28,.28])rod([x,.447,.30],[x,.456,.30],.011,iron,6);}}
  else{box(-.48,.48,-.39,.39,0,.075,dark);for(const s of [-1,1]){box(s*.48-.05,s*.48+.003,-.36,.36,.075,.62,wood);box(s*.48-.045,s*.48+.015,-.39,.39,.59,.65,light);}for(let i=0;i<4;i++){let z=.075+i*.137;box(-.44,.44,-.36,-.30,z,z+.135,wood);if(i===0)box(-.44,.44,.30,.36,z,z+.13,wood);else if(i===1)jagged(b,-.44,-.08,.30,.36,z,z+.13,wood);else if(i===2)jagged(b,.16,.44,.30,.36,z,z+.13,wood,-1);}
   for(const x of [-.48,.385])box(x,x+.095,.36,.39,0,.65,light);piece('lid',q=>q.append(crateLidMesh({finish:'pine'}).data,[0,0,-.65]),[.65,.14,0],.62,0,true);for(let i=0;i<3;i++)piece('slat'+i,q=>jagged(q,-.25,.25,-.03,.03,0,.135,wood),[-.4+i*.26,.60+i*.13,0],.65-i*.82,Math.PI/2,true);}
  task('replaceSlats','plank','hammer',[0,.34,.35]);task('hangLid','hinge','hammer',[0,-.39,.65]);
 }else if(type==='barrel'){
  if(!broken){b.append(barrelMesh({finish:'oak',state:'closed'}).data);if(fixed)lathe([[.31,.42],[.319,.44],[.319,.49],[.31,.51]],steel,14);}
  else{const profile=[[.25,.03],[.31,.23],[.33,.48],[.31,.71],[.27,.90]],N=14,pt=(j,i,r=.0)=>[(profile[j][0]+r)*Math.cos(i*TAU/N),(profile[j][0]+r)*Math.sin(i*TAU/N),profile[j][1]];
   lathe([[0,.025],[.25,.025],[.25,.07],[0,.07]],dark,14);for(let i=0;i<N;i++){if(i>=1&&i<=4)continue;for(let j=0;j<profile.length-1;j++){quad(pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i),i%2?wood:light);quad(pt(j,i,-.035),pt(j,i+1,-.035),pt(j+1,i+1,-.035),pt(j+1,i,-.035),dark);}quad(pt(4,i),pt(4,i+1),pt(4,i+1,-.035),pt(4,i,-.035),light);}
   for(let i=0;i<4;i++)piece('stave'+i,q=>jagged(q,-.38,.38,-.043,.043,0,.085,wood),[-.35+i*.25,.50+i*.1,0],.3+i*.55,0,true);piece('lid',q=>q.lathe([[0,0],[.27,0],[.27,.045],[0,.045]],wood,14),[.55,-.18,0],0,0,true);}
  task('replaceStaves','plank','hammer',[0,.30,.48]);task('tightenHoop','strap','hammer',[0,.33,.44]);task('replaceLid','lid','hands',[0,0,.92]);
 }else if(type==='sign'){
  box(-.065,.065,-.065,.065,0,broken?.35:1.16,wood);
  const board=q=>{q.box(-.40,.40,-.055,.055,-.16,.16,light);q.box(-.11,.11,.055,.062,-.035,.035,col);q.tri([-.22,.063,0],[-.06,.063,.10],[-.06,.063,-.10],col);};
  if(broken){piece('upperPost',q=>q.box(-.065,.065,-.065,.065,0,.72,wood),[-.40,.23,0],-.6,Math.PI/2,true);piece('signFace',board,[.41,.34,0],.50,Math.PI/2,true);}else{const q=builder();board(q);b.append(q.finish(),[0,.055,.99]);if(fixed)patch([0,.081,.35]);}task('replacePost','plank','hammer',[0,0,.50]);task('attachSign','signFace','hammer',[0,.055,.99]);
 }else if(type==='bridge'){
  for(const x of [-.33,.33])box(x-.06,x+.06,-.95,.95,.07,.17,dark);for(const y of [-.80,.80])for(const x of [-.33,.33])box(x-.07,x+.07,y-.07,y+.07,0,.17,wood);
  for(let i=0;i<9;i++){const y=-.95+i*.21;if(broken&&i>=3&&i<=5){piece('deck'+i,q=>q.box(-.45,.45,-.09,.09,0,.065,wood),[.70+(i-3)*.2,y,.02],.3+(i-3)*.75,0,true);continue;}box(-.45,.45,y,y+.20,.17,.235,fixed&&i>=3&&i<=5?light:wood);if(i>=3&&i<=5)task('deck'+i,'plank','hammer',[0,y+.10,.235]);}
  if(broken)for(let i=3;i<=5;i++)task('deck'+i,'plank','hammer',[0,-.85+i*.21,.235]);
 }else if(type==='barnDoor'){
  for(const x of [-.49,.49])box(x-.055,x+.055,-.08,.08,0,1.40,wood);box(-.55,.55,-.08,.08,1.34,1.44,wood);
  for(let i=0;i<6;i++){const x=-.44+i*.147;if(broken&&(i===2||i===3)){piece('doorBoard'+i,q=>jagged(q,-.58,.58,-.027,.027,0,.13,col),[(i-2)*.25,.45+i*.08,0],.45+i*.35,Math.PI/2,true);continue;}box(x,x+.143,-.055,.055,0,1.33,col);}if(!broken){for(const z of [.16,1.19])box(-.45,.45,.056,.105,z-.045,z+.045,cream);beam(b,[-.42,.086,.18],[.42,.086,1.17],.075,.045,cream);if(fixed)patch([0,.12,.67]);}else{box(-.44,-.16,.056,.10,.12,.21,cream);box(.16,.44,.056,.10,1.15,1.24,cream);}task('replaceDoorBoards','plank','hammer',[0,0,.68]);task('refitBrace','plank','hammer',[0,.09,.68]);task('repairHinge','hinge','wrench',[-.43,.06,1.12]);
 }else if(type==='wheel'){
  wheel(b,wood,broken);if(broken){piece('spoke',q=>q.rod([-.15,0,.035],[.15,0,.035],.032,wood,6),[.40,.23,0],.70,0,true);piece('rim',q=>wheel(q,wood,false,true),[.24,1.22,0],-.15,Math.PI/2,true);}if(fixed)rod([.18,.055,.68],[.25,.055,.76],.022,steel,6);task('replaceSpoke','plank','hammer',[.24,0,.67]);task('refitRim','strap','wrench',[.34,0,.69]);
 }else if(type==='plank'){box(-.55,.55,-.10,.10,0,.065,light);grips.push([0,0,.065]);}
 else if(type==='splinter'){jagged(b,-.37,.37,-.075,.075,0,.09,wood);grips.push([0,0,.09]);}
 else if(type==='strap'){const q=builder();strap(q);b.append(q.finish(),[0,0,.025],0,Math.PI/2);grips.push([0,0,.04]);}
 else if(type==='nail'){rod([0,0,.008],[0,0,.16],.012,steel,6);rod([0,0,.16],[0,0,.175],.035,iron,8);lathe([[0,0],[.012,.008]],steel,6);grips.push([0,0,.105]);}
 else if(type==='hinge'){box(-.15,-.018,-.065,.065,0,.026,steel);box(.018,.15,-.065,.065,0,.026,steel);rod([0,-.073,.035],[0,.073,.035],.025,iron,8);for(const x of [-.105,.105])for(const y of [-.035,.035])rod([x,y,.026],[x,y,.035],.014,iron,6);grips.push([0,0,.04]);}
 const staticData=b.finish(),data=new Float32Array(staticData.length+(debris?pieces.reduce((n,p)=>n+p.data.length,0):0));data.set(staticData);let at=staticData.length;if(debris)for(const p of pieces){data.set(p.data,at);at+=p.data.length;}
 return {type,state,team,data,staticData,pieces,tasks,grips,triangles:data.length/18,bounds:bounds(data)};
}
