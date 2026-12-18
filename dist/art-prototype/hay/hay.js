// Original low-poly hay bales. +Z up, long axis X.
export const HAY_COLORS={
 golden:{base:[.84,.65,.27],light:[.97,.81,.43],dark:[.62,.43,.16],twine:[.47,.34,.16]},
 green:{base:[.64,.66,.32],light:[.80,.79,.43],dark:[.44,.48,.23],twine:[.42,.37,.20]},
 faded:{base:[.78,.70,.48],light:[.91,.84,.62],dark:[.60,.53,.33],twine:[.45,.38,.25]}
};
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.80+.20*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function finish(){return {data:new Float32Array(data),triangles:data.length/18};}
 return {tri,quad,finish};
}
function color(name){if(!HAY_COLORS[name])throw Error('Invalid hay color');return HAY_COLORS[name];}
const blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const rng=(i)=>{const x=Math.sin(i*78.233+41.76)*43758.5453;return x-Math.floor(x);};
const lerp=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);
export const RECT_BALE_SIZE=[1.04,.63,.48];
export function rectangularBaleMesh({finish='golden'}={}){
 const p=color(finish),b=builder(),w=.315,h=.24,z=h;
 // Chamfered rectangular bundle with bevelled ends; avoids perfect box edges.
 const cross=[[-w+.06,-h],[w-.06,-h],[w,-h+.055],[w,h-.055],[w-.06,h],[-w+.06,h],[-w,h-.055],[-w,-h+.055]];
 const ring=(x,j,s=1,offset=0)=>[x,cross[j][0]*s+Math.sign(cross[j][0])*offset,z+cross[j][1]*s+Math.sign(cross[j][1])*offset];
 const rings=[[-.52,.83],[-.455,1],[.455,1],[.52,.83]];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){
  const k=(j+1)%8,[x,s]=rings[i],[y,t]=rings[i+1];
  b.quad(ring(x,j,s),ring(x,k,s),ring(y,k,t),ring(y,j,t),blend(p.base,j%2?p.dark:p.light,i===1?.08:.18));
 }
 for(const [x,s] of [rings[0],rings[3]])for(let j=0;j<8;j++)b.tri([x,0,z],ring(x,j,s),ring(x,(j+1)%8,s),blend(p.base,p.light,.08+rng(j)*.12));
 // Thin raised straw accent strips on major faces; deterministic, no texture maps.
 for(const j of [0,2,4,6])for(let i=0;i<10;i++){
  const f=.12+.75*rng(i+j*33),t=.010+.014*rng(i+17+j*31),x=-.43+.68*rng(i+55+j*32),end=Math.min(.45,x+.08+.18*rng(i+11+j*29));
  const a=ring(x,j,1,.0025),c=ring(x,(j+1)%8,1,.0025),d=ring(end,j,1,.0025),e=ring(end,(j+1)%8,1,.0025);
  b.quad(lerp(a,c,f),lerp(a,c,f+t),lerp(d,e,f+t),lerp(d,e,f),i%3===0?p.dark:p.light);
 }
 // Two dark twine loops wrap the cross section.
 for(const x of [-.285,.285])for(let j=0;j<8;j++){
  const k=(j+1)%8;
  b.quad(ring(x-.012,j,1,.006),ring(x-.012,k,1,.006),ring(x+.012,k,1,.006),ring(x+.012,j,1,.006),p.twine);
 }
 return b.finish();
}
export const ROUND_BALE_SIZE=[.96,1.24,1.24];
export function roundBaleMesh({finish='golden',roll=0}={}){
 const p=color(finish),b=builder(),r=.62,n=18;
 if(!Number.isFinite(roll))throw Error('Invalid roll angle');
 const ring=(x,k,rad)=>[x,rad*Math.cos(k*2*Math.PI/n),r+rad*Math.sin(k*2*Math.PI/n)];
 const sections=[[-.48,.54],[-.42,r],[.42,r],[.48,.54]];
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){
  const k=(j+1)%n,[a,ra]=sections[i],[c,rc]=sections[i+1];
  b.quad(ring(a,j,ra),ring(a,k,ra),ring(c,k,rc),ring(c,j,rc),blend(p.base,j%3===0?p.dark:p.light,.10+rng(j)*.17));
 }
 for(const s of [-1,1]){
  // Concentric polygon rings on the end cap.
  for(let ri=0;ri<3;ri++)for(let j=0;j<n;j++){
   const inner=ri*.18,outer=(ri+1)*.18,x=s*.4805,k=(j+1)%n;
   const col=blend(p.base,ri%2?p.dark:p.light,.11+rng(ri*18+j)*.17);
   if(ri===0)b.tri([x,0,r],ring(x,j,outer),ring(x,k,outer),col);
   else b.quad(ring(x,j,inner),ring(x,k,inner),ring(x,k,outer),ring(x,j,outer),col);
  }
  // A continuous simple spiral emphasizes the rolled layers.
  const steps=72;
  const spiral=(i,w)=>{const a=i/steps*Math.PI*6.2,rad=.05+i/steps*.46+w;return [s*.483,rad*Math.cos(a),r+rad*Math.sin(a)];};
  for(let i=0;i<steps;i++)b.quad(spiral(i,-.009),spiral(i+1,-.009),spiral(i+1,.009),spiral(i,.009),p.dark);
 }
 // Circumferential twine bands.
 for(const x of [-.29,.29])for(let j=0;j<n;j++)b.quad(ring(x-.009,j,r+.003),ring(x-.009,j+1,r+.003),ring(x+.009,j+1,r+.003),ring(x+.009,j,r+.003),p.twine);
 // Loose straw color strips on the outer wrap.
 for(let j=0;j<n;j++)for(let i=0;i<2;i++){
  const x=-.40+.64*rng(i*29+j),y=Math.min(.42,x+.07+.13*rng(j+3*i)),a=j+.12+.35*rng(j+7*i);
  b.quad(ring(x,a,r+.003),ring(x,a+.08,r+.003),ring(y,a+.08,r+.003),ring(y,a,r+.003),i?p.light:p.dark);
 }
 const m=b.finish(),c=Math.cos(roll),s=Math.sin(roll);let minZ=Infinity;
 for(let i=0;i<m.data.length;i+=6){const y=m.data[i+1],z=m.data[i+2]-r;m.data[i+1]=y*c-z*s;m.data[i+2]=r+y*s+z*c;minZ=Math.min(minZ,m.data[i+2]);}
 for(let i=2;i<m.data.length;i+=6)m.data[i]-=minZ;
 return m;
}
export function hayStackMesh({finish='golden'}={}){
 const data=[],b=rectangularBaleMesh({finish});
 for(const [x,z] of [[-1.05,0],[0,0],[1.05,0],[-.525,.48],[.525,.48],[0,.96]])for(let i=0;i<b.data.length;i+=6)data.push(b.data[i]+x,b.data[i+1],b.data[i+2]+z,...b.data.slice(i+3,i+6));
 return {data:new Float32Array(data),triangles:data.length/18};
}
