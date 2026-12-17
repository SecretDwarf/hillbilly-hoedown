// Original low-poly farm well and separate reusable water bucket. +Z up.
export const WELL_FINISHES={
 gray:{stone:[.57,.59,.56],mortar:[.41,.43,.41],wood:[.59,.40,.24],roof:[.44,.29,.19]},
 sandstone:{stone:[.75,.65,.48],mortar:[.54,.46,.34],wood:[.64,.44,.24],roof:[.47,.32,.20]},
 moss:{stone:[.49,.57,.42],mortar:[.34,.42,.31],wood:[.51,.39,.24],roof:[.36,.40,.29]}
};
const metal=[.34,.36,.36],rope=[.71,.56,.33],bucketWood=[.70,.50,.30],water=[.28,.58,.63];
const TAU=Math.PI*2;
const vary=(col,i)=>col.map(v=>v*(.89+.11*Math.sin(i*2.37+.8)));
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
 function sector(z0,z1,r0,r1,a,b,col){
  const pt=(z,r,t)=>[r*Math.cos(t),r*Math.sin(t),z];
  const p=[pt(z0,r0,a),pt(z0,r1,a),pt(z0,r1,b),pt(z0,r0,b)],q=p.map(v=>[v[0],v[1],z1]);
  quad(p[0],p[3],p[2],p[1],col);quad(...q,col);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[i],p[j],q[j],q[i],col);}
 }
 function disc(z,r,col,n=20){ for(let i=0;i<n;i++){const a=i*TAU/n,c=(i+1)*TAU/n;tri([0,0,z],[r*Math.cos(a),r*Math.sin(a),z],[r*Math.cos(c),r*Math.sin(c),z],col);}}
 function cylinderX(x0,x1,y,z,r,col,n=12){
  const pt=(x,i)=>[x,y+r*Math.cos(i*TAU/n),z+r*Math.sin(i*TAU/n)];
  for(let i=0;i<n;i++){const j=i+1;quad(pt(x0,i),pt(x0,j),pt(x1,j),pt(x1,i),col);tri([x0,y,z],pt(x0,j),pt(x0,i),col);tri([x1,y,z],pt(x1,i),pt(x1,j),col);}
 }
 return {tri,quad,beam,sector,disc,cylinderX,finish:()=>({data:new Float32Array(data),triangles:data.length/18})};
}
function palette(finish){if(!WELL_FINISHES[finish])throw Error('Unknown well finish');return WELL_FINISHES[finish];}
export function wellBaseMesh({finish='gray'}={}){
 const p=palette(finish),b=builder();
 // Staggered stone blocks on a ring, true hollow shaft.
 for(let row=0;row<3;row++){
  const n=12,z=.02+row*.205;
  for(let i=0;i<n;i++){
   const a=(i+.5*(row%2))*TAU/n+.012,c=a+TAU/n-.025;
   b.sector(z,z+.196,.405,.605+.008*Math.sin(i*2.4+row),a,c,vary(p.stone,i+row*13));
  }
  for(let i=0;i<n;i++)b.sector(z-.012,z+.205,.420,.585,i*TAU/n,(i+1)*TAU/n,p.mortar);
 }
 // Wider stone cap.
 for(let i=0;i<12;i++)b.sector(.620,.735,.383,.647,i*TAU/12+.012,(i+1)*TAU/12-.012,vary(p.stone,i+4));
 b.disc(.095,.416,water);b.disc(.092,.421,[.21,.39,.41]);
 // Tall side posts, upper beam, brackets, and spindle bearings.
 for(const x of [-.67,.67]){
  b.beam([x,0,.025],[x,0,1.99],.135,.135,p.wood);
  for(const s of [-1,1])b.beam([x,0,1.58],[x,s*.40,1.99],.078,.078,p.wood);
  b.cylinderX(x-.087,x+.087,0,1.38,.095,metal);
 }
 b.beam([-.78,0,1.99],[.78,0,1.99],.13,.13,p.wood);
 return b.finish();
}
export function wellRoofMesh({finish='gray'}={}){
 const p=palette(finish),b=builder();
 // Two sloping wooden panels, broad eaves and visible slats.
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const x0=-.93+i*1.86/8,x1=x0+1.86/8-.003;
   const a=[x0,0,2.43],c=[x1,0,2.43],d=[x1,s*.67,1.98],e=[x0,s*.67,1.98],low=[a,c,d,e].map(q=>[q[0],q[1],q[2]-.065]),col=vary(p.roof,i);
   b.quad(a,c,d,e,col);b.quad(low[3],low[2],low[1],low[0],col);
   const q=[a,c,d,e];for(let k=0;k<4;k++){const j=(k+1)%4;b.quad(q[k],low[k],low[j],q[j],col);}
  }
  b.beam([-.95,s*.665,1.97],[.95,s*.665,1.97],.065,.085,p.wood);
 }
 b.beam([-.96,0,2.435],[.96,0,2.435],.075,.10,p.wood);
 for(const x of [-.67,.67]){b.beam([x,0,1.98],[x,0,2.37],.10,.10,p.wood);for(const s of [-1,1])b.beam([x,0,2.37],[x,s*.63,1.94],.075,.075,p.wood);}
 return b.finish();
}
// Separate reusable wooden bucket: real hollow body, metal straps and arched handle.
export function bucketMesh({filled=false}={}){
 const b=builder(),n=12;
 const pt=(r,z,j)=>[r*Math.cos(j*TAU/n),r*Math.sin(j*TAU/n),z];
 for(let i=0;i<n;i++){
  const j=i+1,col=vary(bucketWood,i);
  b.quad(pt(.115,.015,i),pt(.115,.015,j),pt(.145,.245,j),pt(.145,.245,i),col);
  b.quad(pt(.096,.036,i),pt(.096,.036,j),pt(.124,.245,j),pt(.124,.245,i),col.map(v=>v*.72));
  b.quad(pt(.124,.245,i),pt(.124,.245,j),pt(.145,.245,j),pt(.145,.245,i),col);
  for(const z of [.045,.19]){const r=.115+(z-.015)/.23*.030+.003;b.quad(pt(r,z,i),pt(r,z,j),pt(r+.004,z+.027,j),pt(r+.004,z+.027,i),metal);}
 }
 b.disc(.015,.115,bucketWood,n);b.disc(.036,.096,bucketWood.map(v=>v*.68),n);
 for(let i=0;i<10;i++){
  const a=i*Math.PI/10,c=(i+1)*Math.PI/10;
  b.beam([.137*Math.cos(a),0,.218+.155*Math.sin(a)],[.137*Math.cos(c),0,.218+.155*Math.sin(c)],.016,.016,metal);
 }
 if(filled)b.disc(.208,.119,water,n);
 return b.finish();
}
export function wellMechanismMesh({finish='gray',lift=0,filled=false}={}){
 const p=palette(finish),b=builder();if(!Number.isFinite(lift))throw Error('Invalid well lift');
 lift=Math.max(0,Math.min(1,lift));const angle=lift*.73/.075,by=.14+.73*lift;
 // Spindle, winding drum, turning crank and rope.
 b.cylinderX(-.77,.80,0,1.38,.051,p.wood);
 b.cylinderX(-.14,.14,0,1.38,.075,rope);
 b.cylinderX(-.165,-.13,0,1.38,.088,p.wood);b.cylinderX(.13,.165,0,1.38,.088,p.wood);
 const cy=.18*Math.cos(angle),cz=1.38+.18*Math.sin(angle);
 b.beam([.80,0,1.38],[.80,cy,cz],.044,.044,metal);b.cylinderX(.80,.96,cy,cz,.038,p.wood,10);
 b.beam([0,0,1.305],[0,0,by+.373],.015,.015,rope);
 const m=b.finish(),bucket=bucketMesh({filled}),data=new Float32Array(m.data.length+bucket.data.length);data.set(m.data);data.set(bucket.data,m.data.length);
 for(let i=m.data.length+2;i<data.length;i+=6)data[i]+=by;
 return {data,triangles:data.length/18};
}
export function wellMesh({finish='gray',lift=0,roof=true,filled=false}={}){
 const parts=[wellBaseMesh({finish}),wellMechanismMesh({finish,lift,filled})];if(roof)parts.push(wellRoofMesh({finish}));
 const data=new Float32Array(parts.reduce((a,m)=>a+m.data.length,0));let i=0;for(const m of parts){data.set(m.data,i);i+=m.data.length;}return {data,triangles:data.length/18};
}
