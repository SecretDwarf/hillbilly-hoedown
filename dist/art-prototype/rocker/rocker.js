// Original farmhouse rocking chair. +Y front, +Z up.
export const ROCKER_FINISHES={
 oak:{frame:[.60,.40,.23],slat:[.73,.51,.30]},
 white:{frame:[.87,.85,.75],slat:[.95,.92,.84]},
 walnut:{frame:[.42,.27,.17],slat:[.54,.36,.23]}
};
export const ROCKER_SEAT={width:.54,depth:.48,height:.464,center:[0,0,.464]};
const R=1.26,span=.48,runnerCount=16;
function palette(finish){if(!ROCKER_FINISHES[finish])throw Error('Unknown rocking chair finish');return ROCKER_FINISHES[finish];}
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function beam(a,b,w,h,col){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),u=d.map(v=>v/l),ref=Math.abs(u[0])>.97?[0,1,0]:[1,0,0];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const v0=cross(u,ref),vl=Math.hypot(...v0),v=v0.map(x=>x/vl),q=cross(u,v);
  const points=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],at=(p,i)=>p.map((x,k)=>x+points[i][0]*v[k]+points[i][1]*q[k]);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(at(a,i),at(a,j),at(b,j),at(b,i),col);}
  quad(at(a,3),at(a,2),at(a,1),at(a,0),col);quad(at(b,0),at(b,1),at(b,2),at(b,3),col);
 }
 return {tri,quad,beam,finish:()=>({data:new Float32Array(data),triangles:data.length/18})};
}
const runnerZ=y=>R-Math.sqrt(R*R-y*y);
// Shared transform allows a seated character and held objects to rock in sync.
export function rockerPoint(point,angle=0){
 if(!Number.isFinite(angle))throw Error('Invalid rocking angle');
 const a=Math.max(-.20,Math.min(.20,angle)),c=Math.cos(a),s=Math.sin(a);
 let min=Infinity;
 for(let i=0;i<=runnerCount;i++){
  const y=-span+i*2*span/runnerCount,z=runnerZ(y);
  min=Math.min(min,R+y*s+(z-R)*c);
 }
 const [x,y,z]=point;
 return [x,y*c-(z-R)*s-R*a,R+y*s+(z-R)*c-min];
}
export function rockingChairMesh({finish='oak',cushion=false,angle=0}={}){
 const p=palette(finish),b=builder();
 for(const side of [-1,1]){
  const x=side*.255;
  // True curved rocker runners, each a continuous rectangular cross section.
  function ring(i){
   const y=-span+i*2*span/runnerCount,z=runnerZ(y),top=z+.055;
   const end=(i===0||i===runnerCount)?.88:1,w=.043*end;
   return [[x-w,y,z],[x+w,y,z],[x+w,y,top],[x-w,y,top]];
  }
  for(let i=0;i<runnerCount;i++){
   const a=ring(i),c=ring(i+1);for(let j=0;j<4;j++){const k=(j+1)%4;b.quad(a[j],a[k],c[k],c[j],p.frame);}
  }
  b.quad(...ring(0),p.slat);b.quad(...ring(runnerCount),p.slat);
  // Legs, rear uprights and arm rests.
  b.beam([x,.228,runnerZ(.228)+.05],[side*.245,.177,.43],.063,.063,p.frame);
  b.beam([x,-.238,runnerZ(-.238)+.05],[side*.245,-.18,.43],.064,.064,p.frame);
  b.beam([side*.245,-.18,.39],[side*.255,-.35,1.075],.068,.068,p.frame);
  b.beam([side*.25,.18,.42],[side*.29,.14,.68],.045,.045,p.frame);
  b.beam([side*.29,.14,.695],[side*.29,-.285,.70],.083,.055,p.slat);
  b.beam([side*.29,.14,.695],[side*.29,.23,.69],.085,.056,p.slat);
  b.beam([side*.255,-.27,.70],[side*.29,-.285,.70],.048,.048,p.frame);
  b.beam([x,-.188,.265],[x,.197,.265],.038,.038,p.frame);
  b.beam([side*.245,-.235,.41],[side*.245,.235,.41],.052,.071,p.frame);
 }
 for(const y of [-.18,.18])b.beam([-.255,y,.267],[.255,y,.267],.041,.041,p.frame);
 // Slatted seat and high ladder-style back.
 for(let i=0;i<5;i++){
  const y=-.22+i*.095;b.beam([-.265,y,.441],[.265,y,.441],.045,.091,p.slat);
 }
 for(let i=0;i<4;i++){
  const z=.69+i*.105,y=-.18-(z-.39)/.685*.17;
  b.beam([-.255,y,z],[.255,y,z],.064,.043,p.slat);
 }
 b.beam([-.277,-.350,1.075],[.277,-.350,1.075],.090,.053,p.slat);
 if(cushion){
  const cloth=[.65,.27,.23],light=[.86,.47,.40],dark=[.52,.20,.18];
  // Low-profile chamfered cushion, with a simple sewn edge.
  const ring=(x,y,z)=>[[-x+.045,-y,z],[x-.045,-y,z],[x,-y+.045,z],[x,y-.045,z],[x-.045,y,z],[-x+.045,y,z],[-x,y-.045,z],[-x,-y+.045,z]];
  const lo=ring(.245,.215,.461),mid=ring(.255,.225,.478),hi=ring(.232,.205,.521);
  for(let i=0;i<8;i++){const j=(i+1)%8;b.quad(lo[i],lo[j],mid[j],mid[i],dark);b.quad(mid[i],mid[j],hi[j],hi[i],cloth);b.tri([0,0,.528],hi[i],hi[j],cloth);}
  // Contrasting fabric bands, kept inside silhouette.
  for(const y of [-.105,0,.105])b.quad([-.18,y-.012,.530],[.18,y-.012,.530],[.18,y+.012,.530],[-.18,y+.012,.530],light);
  for(const x of [-.12,0,.12])b.quad([x-.012,-.16,.531],[x+.012,-.16,.531],[x+.012,.16,.531],[x-.012,.16,.531],light);
 }
 const m=b.finish();
 for(let i=0;i<m.data.length;i+=6){const q=rockerPoint(m.data.slice(i,i+3),angle);m.data[i]=q[0];m.data[i+1]=q[1];m.data[i+2]=q[2];}
 return m;
}
