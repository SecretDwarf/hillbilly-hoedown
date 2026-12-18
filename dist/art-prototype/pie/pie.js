// Original low-poly lattice pie, with distinct fillings and baking states. Z up.
export const PIE_FLAVORS={
 apple:{fill:[.75,.44,.18],chunk:[.95,.72,.34]},
 cherry:{fill:[.67,.16,.15],chunk:[.93,.31,.26]},
 blueberry:{fill:[.27,.22,.42],chunk:[.46,.39,.66]}
};
export const PIE_STATES={
 raw:{crust:[.92,.79,.55],edge:[.96,.85,.63]},
 baked:{crust:[.79,.48,.19],edge:[.93,.67,.32]},
 burnt:{crust:[.27,.17,.12],edge:[.39,.23,.14]}
};
export const PIE_SIZE=[.56,.56,.17];
const N=40,TAU=Math.PI*2,dish=[.65,.68,.67],dark=[.46,.49,.49];
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.80+.20*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function pt(z,r,i){const t=i*TAU/N;return [r*Math.cos(t),r*Math.sin(t),z];}
 function ring(z0,z1,r0,r1,col){for(let i=0;i<N;i++)quad(pt(z0,r0,i),pt(z0,r0,i+1),pt(z1,r1,i+1),pt(z1,r1,i),col);}
 function cap(z,r,col){for(let i=0;i<N;i++)tri([0,0,z],pt(z,r,i),pt(z,r,i+1),col);}
 function finish(){return {data:new Float32Array(data),triangles:data.length/18};}
 return {tri,quad,pt,ring,cap,finish};
}
export function pieMesh({flavor='apple',state='baked',pan=true}={}){
 if(!PIE_FLAVORS[flavor]||!PIE_STATES[state])throw Error('Invalid pie variation');
 const f=PIE_FLAVORS[flavor],p=PIE_STATES[state],b=builder();
 const fill=f.fill.map(v=>v*(state==='burnt'?.57:1));
 // Shallow pie tin, separate option for plated/served pie.
 if(pan){
  b.cap(.005,.221,dark);b.ring(.005,.017,.221,.229,dish);b.ring(.017,.105,.229,.269,dish);
  b.ring(.105,.119,.269,.279,dish);b.ring(.119,.122,.279,.271,dish);
 }else b.cap(.012,.218,p.crust);
 // Baked shell visible above the tin; filling surface inside a scalloped crust.
 b.ring(.014,.117,.218,.255,p.crust);
 b.cap(.125,.226,fill);
 const ripple=i=>i%2===0?1:.965;
 const ringPt=(z,r,i)=>b.pt(z,r*ripple(i),i);
 for(let i=0;i<N;i++){
   const j=i+1,col=p.edge.map(v=>v*(.94+.06*Math.sin(i*2.1)));
   b.quad(ringPt(.106,.265,i),ringPt(.106,.265,j),ringPt(.151,.274,j),ringPt(.151,.274,i),p.crust);
   b.quad(ringPt(.151,.274,i),ringPt(.151,.274,j),ringPt(.164,.248,j),ringPt(.164,.248,i),col);
   b.quad(ringPt(.164,.248,i),ringPt(.164,.248,j),ringPt(.128,.216,j),ringPt(.128,.216,i),p.edge);
 }
 // Fruit pieces visible in gaps in the lattice. Small angular caps.
 const rand=i=>{let a=Math.sin(i*71.378+12.7)*43758.5453;return a-Math.floor(a);};
 for(let i=0;i<32;i++){
  const a=rand(i)*TAU,rr=.205*Math.sqrt(rand(i+51)),x=rr*Math.cos(a),y=rr*Math.sin(a),r=.012+.012*rand(i+78),z=.127+.008*rand(i+93),c=f.chunk.map(v=>v*(state==='burnt'?.50:.85+.15*rand(i+12)));
  for(let j=0;j<5;j++){const a=j*TAU/5,d=(j+1)*TAU/5;b.tri([x,y,z+.010],[x+r*Math.cos(a),y+r*Math.sin(a),.125],[x+r*Math.cos(d),y+r*Math.sin(d),.125],c);}
 }
 // Five bands in each direction. Adjacent intersections alternate over and under.
 const slots=[-.152,-.076,0,.076,.152],w=.033;
 for(let dir=0;dir<2;dir++)for(let k=0;k<slots.length;k++){
  const fixed=slots[k],bound=Math.sqrt(.235*.235-(Math.abs(fixed)+w/2)**2);
  const points=[-bound,bound];
  for(const q of slots)for(const dx of [-.024,-.012,.012,.024])if(q+dx>-bound&&q+dx<bound)points.push(q+dx);
  points.sort((a,b)=>a-b);
  const height=t=>{let z=.145;for(let j=0;j<slots.length;j++){
    const f=Math.max(0,1-Math.abs(t-slots[j])/.030);const over=(k+j+dir)%2===0;
    z+=f*(over?.012:-.009);
   }return z;};
  const pos=(t,d)=>dir===0?[t,fixed+d,height(t)]:[fixed+d,t,height(t)];
  const col=p.crust.map(v=>v*(.98+.02*Math.cos(k*1.8+dir)));
  for(let i=0;i<points.length-1;i++){
   const a=points[i],c=points[i+1],q=[pos(a,-w/2),pos(c,-w/2),pos(c,w/2),pos(a,w/2)];
   // Reverse second direction so its visible top has the same normal.
   dir===0?b.quad(...q,col):b.quad(q[3],q[2],q[1],q[0],col);
   for(const s of [-1,1]){
    const v=pos(a,s*w/2),u=pos(c,s*w/2);b.quad(v,u,[u[0],u[1],u[2]-.009],[v[0],v[1],v[2]-.009],p.crust);
   }
  }
 }
 return b.finish();
}
