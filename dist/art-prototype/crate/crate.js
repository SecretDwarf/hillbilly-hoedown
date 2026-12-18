// Original hollow, stackable farm shipping crate. +Z up, +Y forward.
export const CRATE_FINISHES={
 pine:{wall:[.72,.50,.28],frame:[.81,.60,.36],inside:[.53,.36,.20]},
 weathered:{wall:[.51,.48,.41],frame:[.62,.58,.48],inside:[.40,.37,.31]},
 red:{wall:[.61,.29,.22],frame:[.75,.43,.31],inside:[.44,.26,.18]}
};
const metal=[.33,.34,.32];
function palette(finish){if(!CRATE_FINISHES[finish])throw Error('Unknown crate finish');return CRATE_FINISHES[finish];}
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
export const CRATE_SIZE=[.96,.78,.69];
export function crateBodyMesh({finish='pine'}={}){
 const p=palette(finish),{box,quad,finish:done}=builder();
 // Solid bottom, open interior and individually colored plank walls.
 for(let i=0;i<4;i++){const x=-.44+i*.22;box(x,x+.218,-.36,.36,0,.075,varied(p.inside,i));}
 for(const sign of [-1,1]){
  const y0=sign<0?-.36:.30,y1=sign<0?-.30:.36;
  for(let i=0;i<4;i++){const z=.075+i*.137;box(-.44,.44,y0,y1,z,z+.135,varied(p.wall,i));}
  const x0=sign<0?-.44:.38,x1=sign<0?-.38:.44;
  for(let i=0;i<3;i++){const z=.075+i*.137;box(x0,x1,-.30,.30,z,z+.135,varied(p.wall,i+2));}
  // Genuine recessed handhold in each side, not a painted rectangle.
  box(x0,x1,-.30,-.12,.486,.62,p.wall);box(x0,x1,.12,.30,.486,.62,p.wall);
  box(x0,x1,-.12,.12,.486,.516,p.wall);box(x0,x1,-.12,.12,.585,.62,p.wall);
  // Side top/bottom trim leaves the handle accessible.
  box(sign<0?-.48:.44,sign<0?-.44:.48,-.39,.39,.59,.65,p.frame);
  box(sign<0?-.48:.44,sign<0?-.44:.48,-.39,.39,0,.10,p.frame);
 }
 // Corner reinforcements and front/rear rails.
 for(const s of [-1,1]){
  const y0=s<0?-.39:.36,y1=s<0?-.36:.39;
  for(const x of [-.48,.385])box(x,x+.095,y0,y1,.01,.65,p.frame);
  for(const z of [0,.585])box(-.48,.48,y0,y1,z,z+.065,p.frame);
  // Single diagonal reinforcement spanning the front and rear faces.
  const a=[-.385,s*.414,.115],b=[.385,s*.414,.535],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),ox=-dz/l*.037,oz=dx/l*.037;
  const q=[[a[0]+ox,a[1],a[2]+oz],[b[0]+ox,b[1],b[2]+oz],[b[0]-ox,b[1],b[2]-oz],[a[0]-ox,a[1],a[2]-oz]],r=q.map(v=>[v[0],s*.39,v[2]]);
  quad(...q,p.frame);quad(r[3],r[2],r[1],r[0],p.frame);for(let i=0;i<4;i++){const j=(i+1)%4;quad(q[i],r[i],r[j],q[j],p.frame);}
  for(const x of [-.434,.434])for(const z of [.11,.55])box(x-.009,x+.009,s<0?-.405:.39,s<0?-.39:.405,z-.009,z+.009,metal);
 }
 // Fixed hinge and latch backing plates.
 for(const x of [-.30,.30])box(x-.055,x+.055,-.405,-.39,.535,.64,metal);
 box(-.065,.065,.39,.42,.49,.59,metal);
 return done();
}
// Lid hinge at the back edge. open in radians (0–110 degrees).
export function crateLidMesh({finish='pine',open=0}={}){
 const p=palette(finish),{box,finish:done}=builder();
 if(!Number.isFinite(open))throw Error('Invalid lid angle');
 const turn=Math.max(0,Math.min(110*Math.PI/180,open)),c=Math.cos(turn),s=Math.sin(turn),pivotY=-.39,pivotZ=.65;
 for(let i=0;i<5;i++){const x=-.48+i*.192;box(x,x+.19,-.39,.39,.65,.69,varied(p.wall,i+4));}
 // Slats set in the underside, preserving a flat stackable top.
 for(const x of [-.39,.32])box(x,x+.07,-.29,.29,.62,.65,p.frame);
 for(const x of [-.30,.30])box(x-.055,x+.055,-.414,-.39,.65,.69,metal);
 box(-.052,.052,.39,.424,.58,.685,metal);
 const m=done();
 for(let i=0;i<m.data.length;i+=6){
  const y=m.data[i+1]-pivotY,z=m.data[i+2]-pivotZ;
  m.data[i+1]=pivotY+y*c-z*s;m.data[i+2]=pivotZ+y*s+z*c;
 }
 return m;
}
export function crateMesh({finish='pine',open=0,lid=true}={}){
 const a=crateBodyMesh({finish});if(!lid)return a;const b=crateLidMesh({finish,open}),data=new Float32Array(a.data.length+b.data.length);
 data.set(a.data);data.set(b.data,a.data.length);return {data,triangles:a.triangles+b.triangles};
}
export function crateStackMesh({finish='pine'}={}){
 const data=[],m=crateMesh({finish});
 for(const [x,z] of [[-.49,0],[.49,0],[0,.69]])for(let i=0;i<m.data.length;i+=6)data.push(m.data[i]+x,m.data[i+1],m.data[i+2]+z,...m.data.slice(i+3,i+6));
 return {data:new Float32Array(data),triangles:data.length/18};
}
