// Original wooden farm barrel. +Z up, solid color vertex mesh.
export const BARREL_FINISHES={
 oak:{wood:[.72,.49,.27],inside:[.48,.31,.17],hoop:[.36,.39,.39]},
 weathered:{wood:[.55,.51,.43],inside:[.39,.36,.30],hoop:[.32,.35,.36]},
 red:{wood:[.64,.30,.23],inside:[.44,.25,.18],hoop:[.36,.36,.35]}
};
export const BARREL_SIZE=[.80,.80,.94];
const N=20,profile=[[.02,.304],[.11,.329],[.29,.377],[.47,.398],[.65,.377],[.83,.329],[.93,.304]];
function pcol(f){if(!BARREL_FINISHES[f])throw Error('Unknown barrel finish');return BARREL_FINISHES[f];}
function radius(z){
 for(let i=1;i<profile.length;i++)if(z<=profile[i][0]){const [a,ra]=profile[i-1],[b,rb]=profile[i];return ra+(rb-ra)*Math.max(0,Math.min(1,(z-a)/(b-a)));}
 return profile.at(-1)[1];
}
const point=(z,r,j)=>[r*Math.cos(j*Math.PI*2/N),r*Math.sin(j*Math.PI*2/N),z];
const vary=(a,j)=>a.map(x=>x*(.91+.09*Math.sin(j*2.4+1.1)));
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function ring(a,b,ra,rb,col){for(let j=0;j<N;j++)quad(point(a,ra,j),point(a,ra,j+1),point(b,rb,j+1),point(b,rb,j),vary(col,j));}
 function cap(z,r,col){for(let j=0;j<N;j++)tri([0,0,z],point(z,r,j),point(z,r,j+1),col);}
 function finish(){return {data:new Float32Array(data),triangles:data.length/18};}
 return {tri,quad,ring,cap,finish};
}
export function barrelBodyMesh({finish='oak',water=false}={}){
 const p=pcol(finish),b=builder();
 // Outside and inside wall, same staves with darker interior.
 for(let i=0;i<profile.length-1;i++){
  const [z,r]=profile[i],[next,nr]=profile[i+1];
  b.ring(z,next,r,nr,p.wood);
  if(i>0)b.ring(z,next,r-.046,nr-.046,p.inside);
 }
 b.cap(.02,.304,p.inside);b.cap(.11,.283,p.inside);
 // Top lip bridges the inner and outer wall.
 for(let j=0;j<N;j++)b.quad(point(.93,.258,j),point(.93,.258,j+1),point(.93,.304,j+1),point(.93,.304,j),vary(p.wood,j));
 // Three metal hoops and a fourth rim band, thick enough to read from overhead.
 for(const [lo,hi] of [[.070,.145],[.31,.363],[.61,.663],[.855,.92]]){
  const r0=radius(lo)+.009,r1=radius(hi)+.009;
  b.ring(lo,hi,r0,r1,p.hoop);
  for(let j=0;j<N;j++){
   b.quad(point(lo,r0-.010,j),point(lo,r0-.010,j+1),point(lo,r0,j+1),point(lo,r0,j),p.hoop);
   b.quad(point(hi,r1,j),point(hi,r1,j+1),point(hi,r1-.010,j+1),point(hi,r1-.010,j),p.hoop);
  }
 }
 // Narrow dark seams between staves across the exposed portions.
 for(let j=0;j<N;j++)for(const [lo,hi] of [[.15,.30],[.37,.60],[.67,.85]]){
  const z=(lo+hi)/2,segments=[[lo,z],[z,hi]];
  for(const [a,c] of segments)b.quad(point(a,radius(a)+.001,j-.015),point(a,radius(a)+.001,j+.015),point(c,radius(c)+.001,j+.015),point(c,radius(c)+.001,j-.015),p.inside);
 }
 if(water){
  const z=.74,r=radius(z)-.045;
  b.cap(z,r,[.28,.59,.65]);
  // Graphic ripple strip, not an additional asset or fluid simulation.
  for(let j=0;j<14;j++){
   const a=j/14*Math.PI*1.6,c=(j+1)/14*Math.PI*1.6,pt=(rad,t)=>[.04+rad*Math.cos(t),-.02+rad*Math.sin(t),z+.002];
   b.quad(pt(.115,a),pt(.115,c),pt(.125,c),pt(.125,a),[.55,.79,.79]);
  }
 }
 return b.finish();
}
export function barrelLidMesh({finish='oak'}={}){
 const p=pcol(finish),b=builder(),r=.267;
 b.cap(.929,r,p.wood);b.ring(.90,.929,r,r,p.wood);
 // Four board seams clipped to the circular lid.
 for(const x of [-.16,-.055,.055,.16]){
  const h=Math.sqrt(r*r-x*x)-.012;
  b.quad([x-.004,-h,.931],[x+.004,-h,.931],[x+.004,h,.931],[x-.004,h,.931],p.inside);
 }
 // Two broad top cross-slats.
 for(const y of [-.13,.13]){const h=Math.sqrt(r*r-y*y)-.025;
  b.quad([-h,y-.018,.935],[h,y-.018,.935],[h,y+.018,.935],[-h,y+.018,.935],p.wood.map(v=>Math.min(1,v*1.12)));
 }
 return b.finish();
}
export function barrelMesh({finish='oak',state='closed',roll=0}={}){
 if(!['closed','open','water','side'].includes(state)||!Number.isFinite(roll))throw Error('Invalid barrel configuration');
 const body=barrelBodyMesh({finish,water:state==='water'}),lid=state==='closed'||state==='side'?barrelLidMesh({finish}):null;
 const data=new Float32Array(body.data.length+(lid?.data.length||0));data.set(body.data);if(lid)data.set(lid.data,body.data.length);
 if(state==='side'){
  // Spin around original upright axis then tip it onto its side.
  const c=Math.cos(roll),s=Math.sin(roll);let min=Infinity;
  for(let i=0;i<data.length;i+=6){const [x,y,z]=data.slice(i,i+3);data[i]=x*c-y*s;data[i+1]=z-.475;data[i+2]=x*s+y*c;min=Math.min(min,data[i+2]);}
  for(let i=2;i<data.length;i+=6)data[i]-=min;
 }
 return {data,triangles:data.length/18};
}
