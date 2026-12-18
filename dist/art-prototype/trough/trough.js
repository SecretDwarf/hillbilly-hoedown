// Original low-poly animal trough. Long axis X; +Z up.
export const TROUGH_FINISHES={
 timber:{body:[.66,.45,.26],rim:[.79,.57,.34],inside:[.48,.33,.19],frame:[.49,.34,.20]},
 weathered:{body:[.55,.50,.43],rim:[.66,.60,.49],inside:[.40,.37,.31],frame:[.43,.39,.33]},
 galvanized:{body:[.55,.61,.63],rim:[.72,.76,.77],inside:[.44,.50,.52],frame:[.37,.42,.43]}
};
const TAU=Math.PI*2;
const vary=(col,i)=>col.map(v=>v*(.93+.07*Math.sin(i*2.37+.8)));
function palette(finish){if(!TROUGH_FINISHES[finish])throw Error('Unknown trough finish');return TROUGH_FINISHES[finish];}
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
export const TROUGH_SIZE=[1.90,.75,.59];
export function troughBodyMesh({finish='timber'}={}){
 const p=palette(finish),b=builder();
 const coords=(x,y,s)=>[[-x,-y,s],[x,-y,s],[x,y,s],[-x,y,s]];
 const ob=coords(.78,.19,.18),ot=coords(.93,.35,.55),ib=coords(.738,.147,.225),it=coords(.881,.302,.55);
 const lerp=(a,c,t)=>a.map((v,i)=>v+(c[i]-v)*t);
 // Four sloping walls, layered planks and a genuinely empty interior.
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  for(let k=0;k<3;k++){
   const u=k/3,v=(k+1)/3;
   b.quad(lerp(ob[i],ot[i],u),lerp(ob[j],ot[j],u),lerp(ob[j],ot[j],v),lerp(ob[i],ot[i],v),vary(p.body,k+i*2));
  }
  b.quad(ib[i],it[i],it[j],ib[j],p.inside);
  b.quad(ot[i],ot[j],it[j],it[i],p.rim);
  b.beam(ot[i].map((v,k)=>k===2?v+.012:v),ot[j].map((v,k)=>k===2?v+.012:v),.054,.062,p.rim);
 }
 b.quad(...ib,p.inside);b.quad(ob[3],ob[2],ob[1],ob[0],p.frame);
 // Support legs and base cross braces.
 for(const x of [-.62,.62]){
  for(const s of [-1,1]){
   b.beam([x,s*.24,.025],[x,s*.14,.185],.085,.085,p.frame);
   b.beam([x,s*.22,.16],[x,s*.30,.45],.052,.055,p.frame);
  }
  b.beam([x,-.27,.045],[x,.27,.045],.072,.085,p.frame);
 }
 b.beam([-.70,0,.145],[.70,0,.145],.075,.075,p.frame);
 return b.finish();
}
// Independent contents mesh: water surface or subtly mounded feed.
export function troughFillMesh({contents='feed',level=1}={}){
 if(!['feed','water','empty'].includes(contents)||!Number.isFinite(level))throw Error('Invalid trough contents');
 const b=builder();level=Math.max(0,Math.min(1,level));
 if(level===0||contents==='empty')return b.finish();
 const z=.225+.285*level,f=(z-.225)/.325,x=.738+(.881-.738)*f-.013,y=.147+(.302-.147)*f-.013;
 if(contents==='water'){
  b.quad([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[.28,.59,.64]);
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
   const a=i*Math.PI*1.5/9,c=(i+1)*Math.PI*1.5/9,r=.055+j*.04,pt=(rr,t)=>[.25+rr*1.6*Math.cos(t),.015+rr*Math.sin(t),z+.001];
   b.quad(pt(r,a),pt(r,c),pt(r+.005,c),pt(r+.005,a),[.55,.79,.79]);
  }
 }else{
  const nx=10,ny=4,p=(i,j)=>{
   const a=i/nx,b=j/ny,m=Math.sin(a*Math.PI)*Math.sin(b*Math.PI),height=Math.max(.001,m*(.035+.012*Math.sin(i*2.1+j*3.8)))*level;
   return [-x+2*x*a,-y+2*y*b,z+height];
  };
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const a=p(i,j),c=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1);
   b.tri(a,c,d,vary([.86,.68,.35],i*6+j));b.tri(a,d,e,vary([.89,.70,.37],i*6+j+3));
  }
  // A few bold grain accents make the feed readable at gameplay scale.
  for(let i=0;i<14;i++){
   const a=(i*7%13+1)/15,c=(i*11%9+1)/11;
   const px=-x+2*x*a,py=-y+2*y*c,pz=z+.049*level*Math.sin(a*Math.PI)*Math.sin(c*Math.PI)+.008;
   b.tri([px-.023,py-.011,pz],[px+.027,py-.006,pz],[px+.008,py+.012,pz],[.97,.83,.49]);
  }
 }
 return b.finish();
}
export function troughMesh({finish='timber',contents='empty',level=1}={}){
 const a=troughBodyMesh({finish}),b=troughFillMesh({contents,level}),data=new Float32Array(a.data.length+b.data.length);data.set(a.data);data.set(b.data,a.data.length);
 return {data,triangles:data.length/18};
}
