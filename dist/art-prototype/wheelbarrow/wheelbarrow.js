// Original low-poly farm wheelbarrow. +Y forward, +Z up.
export const BARROW_FINISHES={
 red:{tub:[.70,.24,.19],rim:[.84,.32,.24]},
 green:{tub:[.33,.52,.30],rim:[.44,.63,.39]},
 blue:{tub:[.28,.52,.66],rim:[.41,.64,.76]}
};
export const BARROW_ACTIONS=['parked','push','dump'];
const wood=[.65,.46,.27],steel=[.31,.34,.34],rubber=[.19,.20,.19],rim=[.60,.61,.56],grip=[.28,.25,.20];
const axY=.52,axZ=.205;
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.76+.24*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function beam(a,b,width,depth,col){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),u=d.map(v=>v/l);
  const ref=Math.abs(u[0])>.98?[0,1,0]:[1,0,0];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const v0=cross(u,ref),m=Math.hypot(...v0),v=v0.map(x=>x/m),w=cross(u,v);
  const coords=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]];
  const at=(p,j)=>p.map((x,k)=>x+coords[j][0]*v[k]+coords[j][1]*w[k]);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(at(a,i),at(a,j),at(b,j),at(b,i),col);}
  quad(at(a,3),at(a,2),at(a,1),at(a,0),col);quad(at(b,0),at(b,1),at(b,2),at(b,3),col);
 }
 return {tri,quad,beam,finish:()=>({data:new Float32Array(data),triangles:data.length/18})};
}
export function barrowFrameMesh({finish='red',pitch=0}={}){
 const p=BARROW_FINISHES[finish];if(!p||!Number.isFinite(pitch))throw Error('Invalid wheelbarrow configuration');
 const b=builder();
 // Eight-corner tapered tub, hollow with real inner surfaces and floor.
 const outerBase=[[-.16,-.25], [.16,-.25],[.23,-.12],[.20,.23],[.12,.35],[-.12,.35],[-.20,.23],[-.23,-.12]];
 const outerTop=[[-.26,-.42],[.26,-.42],[.36,-.27],[.33,.30],[.19,.55],[-.19,.55],[-.33,.30],[-.36,-.27]];
 const top=(j)=>[...outerTop[j],.66+(outerTop[j][1]>.48?.035:0)];
 const low=(j)=>[...outerBase[j],.34];
 const inset=([x,y,z],scale,down)=>[x*scale,y*scale,z-down];
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  b.quad(low(i),low(j),top(j),top(i),p.tub);
  b.quad(top(i),top(j),inset(top(j),.91,.023),inset(top(i),.91,.023),p.rim);
  b.quad(inset(top(i),.91,.023),inset(top(j),.91,.023),inset(low(j),.86,-.037),inset(low(i),.86,-.037),p.tub.map(v=>v*.86));
  b.tri([0,.02,.377],inset(low(i),.86,-.037),inset(low(j),.86,-.037),p.tub.map(v=>v*.72));
  b.tri([0,.02,.34],low(j),low(i),p.tub);
 }
 // Long handles taper down to the wheel axle; wooden grip extensions.
 for(const side of [-1,1]){
  b.beam([side*.28,-.91,.54],[side*.25,-.41,.30],.065,.065,wood);
  b.beam([side*.25,-.41,.30],[side*.17,.41,.23],.065,.065,wood);
  b.beam([side*.28,-.95,.54],[side*.266,-.75,.49],.087,.083,grip);
  b.beam([side*.17,.41,.23],[side*.105,axY,axZ],.065,.055,steel);
  // Parking leg and triangular brace.
  b.beam([side*.24,-.43,.32],[side*.21,-.43,.035],.055,.050,steel);
  b.beam([side*.21,-.43,.035],[side*.20,-.12,.31],.045,.045,steel);
  b.beam([side*.21,-.53,.025],[side*.21,-.34,.025],.060,.045,steel);
  b.beam([side*.23,-.20,.30],[side*.22,.23,.27],.044,.045,steel);
 }
 b.beam([-.23,-.42,.075],[.23,-.42,.075],.043,.043,steel);
 b.beam([-.19,.36,.25],[.19,.36,.25],.045,.045,steel);
 const m=b.finish(),c=Math.cos(pitch),s=Math.sin(pitch);
 for(let i=0;i<m.data.length;i+=6){const y=m.data[i+1]-axY,z=m.data[i+2]-axZ;m.data[i+1]=axY+y*c-z*s;m.data[i+2]=axZ+y*s+z*c;}
 return m;
}
export function barrowWheelMesh({spin=0}={}){
 if(!Number.isFinite(spin))throw Error('Invalid wheel spin');
 const b=builder(),n=16,point=(x,r,i)=>[x,axY+r*Math.cos(i*2*Math.PI/n+spin),axZ+r*Math.sin(i*2*Math.PI/n+spin)];
 const band=[[-.091,.156],[-.078,.205],[.078,.205],[.091,.156]];
 for(let i=0;i<band.length-1;i++)for(let j=0;j<n;j++){
  const [x,r]=band[i],[nx,nr]=band[i+1];
  b.quad(point(x,r,j),point(x,r,j+1),point(nx,nr,j+1),point(nx,nr,j),rubber);
 }
 // Metal rim and solid hub; stylized lug spokes on both sides.
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){
   b.quad(point(s*.093,.156,i),point(s*.093,.156,i+1),point(s*.097,.112,i+1),point(s*.097,.112,i),rim);
   b.tri([s*.102,axY,axZ],point(s*.102,.113,i),point(s*.102,.113,i+1),steel);
  }
  for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5+spin,dx=Math.cos(a),dz=Math.sin(a);
   b.beam([s*.109,axY+dx*.031,axZ+dz*.031],[s*.109,axY+dx*.111,axZ+dz*.111],.023,.023,rim);
  }
 }
 b.beam([-.13,axY,axZ],[.13,axY,axZ],.058,.058,steel);
 return b.finish();
}
export function wheelbarrowMesh({finish='red',action='parked',phase=0}={}){
 if(!BARROW_ACTIONS.includes(action)||!Number.isFinite(phase))throw Error('Invalid wheelbarrow action');
 const pitch=action==='dump'?-1.03*(.5-.5*Math.cos(phase)):action==='push'?-.22-.018*Math.sin(phase*2):0;
 const a=barrowFrameMesh({finish,pitch}),b=barrowWheelMesh({spin:action==='push'?-phase:0});
 const data=new Float32Array(a.data.length+b.data.length);data.set(a.data);data.set(b.data,a.data.length);
 return {data,triangles:data.length/18};
}
