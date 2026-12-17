// Original modular farm fence. +Z up, rail span along X; dimensions in game units.
export const FENCE_FINISHES={
 natural:{post:[.61,.39,.22],rail:[.75,.51,.30],brace:[.68,.43,.24]},
 weathered:{post:[.49,.44,.37],rail:[.64,.58,.47],brace:[.56,.50,.40]},
 white:{post:[.89,.87,.77],rail:[.95,.93,.84],brace:[.86,.84,.74]}
};
const iron=[.31,.34,.33],peg=[.33,.23,.15];
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.73+.27*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 // Eight-sided beveled rectangular beams: a small chamfer catches the light.
 function beam(a,b,wide,depth,color,bevel=.012){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),u=d.map(v=>v/l);
  const ref=Math.abs(u[1])>.98?[1,0,0]:[0,1,0];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const v0=cross(u,ref),vl=Math.hypot(...v0),v=v0.map(x=>x/vl),w=cross(u,v);
  const r=wide/2,s=depth/2,c=Math.min(bevel,r*.65,s*.65);
  const points=[[-r+c,-s],[r-c,-s],[r,-s+c],[r,s-c],[r-c,s],[-r+c,s],[-r,s-c],[-r,-s+c]];
  const at=(p,i)=>p.map((x,k)=>x+v[k]*points[i][0]+w[k]*points[i][1]);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;tri(at(a,i),at(a,j),at(b,i),color);tri(at(a,j),at(b,j),at(b,i),color);
   tri(a,at(a,j),at(a,i),color);tri(b,at(b,i),at(b,j),color);
  }
 }
 function post(x,p){
  beam([x,0,.01],[x,0,.87],.145,.145,p.post,.016);
  // Sloped cap, keeping the post silhouette chunky and readable.
  const r=.0725,t=.043,z=.87;
  const a=[x-r,-r,z],b=[x+r,-r,z],c=[x+r,r,z],d=[x-r,r,z];
  const e=[x-t,-t,.93],f=[x+t,-t,.93],g=[x+t,t,.93],h=[x-t,t,.93];
  for(const [u,v,w,k] of [[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h]]){tri(u,v,w,p.post);tri(u,w,k,p.post);}
  tri(e,f,g,p.post);tri(e,g,h,p.post);
 }
 function finish(){return {data:new Float32Array(data),triangles:data.length/18};}
 return {beam,post,finish};
}
function palette(finish){if(!FENCE_FINISHES[finish])throw Error('Unknown fence finish');return FENCE_FINISHES[finish];}
function span(width){if(!Number.isFinite(width)||width<.65||width>4)throw Error('Invalid fence width');return width;}
export function fencePanelMesh({width=1.4,finish='natural',leftPost=true,rightPost=true}={}){
 width=span(width);const p=palette(finish),b=builder();
 if(leftPost)b.post(-width/2,p);if(rightPost)b.post(width/2,p);
 for(let i=0;i<3;i++){
  const z=.24+i*.245,dy=.010*(i-1);
  b.beam([-width/2+.035,dy,z+.006*(i%2)],[width/2-.035,dy,z-.008*(i%2)],.115,.067,p.rail);
  for(const x of [-width/2+.085,width/2-.085])b.beam([x,.040,z],[x,.053,z],.033,.033,peg,.007);
 }
 return b.finish();
}
// Gate posts and fixed hinge bracket; moving gate leaf built separately.
export function gatePostsMesh({width=1.4,finish='natural'}={}){
 width=span(width);const p=palette(finish),b=builder();
 b.post(-width/2,p);b.post(width/2,p);
 for(const z of [.24,.71])b.beam([-width/2+.04,.037,z],[-width/2+.105,.037,z],.075,.045,iron,.007);
 b.beam([width/2-.085,.042,.69],[width/2+.010,.042,.69],.046,.035,iron,.005);
 return b.finish();
}
// Closed = 0 rad. Positive angles open toward +Y. Hinge stays fixed.
export function gateLeafMesh({width=1.4,finish='natural',angle=0}={}){
 width=span(width);if(!Number.isFinite(angle))throw Error('Invalid gate angle');const p=palette(finish),b=builder();
 const hinge=-width/2+.092,far=width/2-.10;
 for(const z of [.22,.46,.70])b.beam([hinge,0,z],[far,0,z],.115,.067,p.rail);
 for(const x of [hinge+.022,far-.025])b.beam([x,0,.145],[x,0,.80],.086,.073,p.post);
 b.beam([hinge+.05,.043,.22],[far-.05,.043,.70],.082,.040,p.brace);
 for(const z of [.24,.70])b.beam([hinge-.018,.040,z],[hinge+.148,.040,z],.058,.033,iron,.007);
 b.beam([far-.13,.043,.70],[far+.012,.043,.70],.044,.035,iron,.006);
 b.beam([far-.115,.080,.68],[far-.045,.080,.68],.047,.045,iron,.007);
 const m=b.finish(),c=Math.cos(angle),s=Math.sin(angle);
 for(let i=0;i<m.data.length;i+=6){const x=m.data[i]-hinge,y=m.data[i+1];m.data[i]=hinge+x*c-y*s;m.data[i+1]=x*s+y*c;}
 return m;
}
export function gateMesh(options={}){
 const a=gatePostsMesh(options),b=gateLeafMesh(options),data=new Float32Array(a.data.length+b.data.length);
 data.set(a.data);data.set(b.data,a.data.length);return {data,triangles:a.triangles+b.triangles};
}
