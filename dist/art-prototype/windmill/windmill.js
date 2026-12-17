// Original low-poly ranch windmill. +Y forward, +Z up.
export const WINDMILL_FINISHES={
 galvanized:{tower:[.49,.55,.56],blade:[.72,.77,.77],tail:[.76,.79,.77]},
 weathered:{tower:[.45,.39,.33],blade:[.65,.57,.47],tail:[.69,.59,.48]},
 green:{tower:[.32,.43,.35],blade:[.76,.78,.71],tail:[.39,.55,.40]}
};
const TAU=Math.PI*2,HUB_Z=3.30,HUB_Y=.25;
const concrete=[.61,.61,.54],dark=[.31,.35,.34];
function palette(finish){if(!WINDMILL_FINISHES[finish])throw Error('Unknown windmill finish');return WINDMILL_FINISHES[finish];}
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
export function windmillTowerMesh({finish='galvanized'}={}){
 const p=palette(finish),b=builder();
 const levels=[.08,.93,1.78,2.65,3.13],widths=[.59,.47,.35,.23,.17];
 const corner=(i,sx,sy)=>[sx*widths[i],sy*widths[i],levels[i]];
 for(const sx of [-1,1])for(const sy of [-1,1]){
  b.beam([sx*.59,sy*.59,.015],[sx*.59,sy*.59,.10],.21,.21,concrete);
  b.beam(corner(0,sx,sy),corner(4,sx,sy),.065,.065,p.tower);
 }
 for(let i=0;i<levels.length;i++){
  for(const s of [-1,1]){
   b.beam(corner(i,-1,s),corner(i,1,s),.046,.046,p.tower);
   b.beam(corner(i,s,-1),corner(i,s,1),.046,.046,p.tower);
  }
  if(i===levels.length-1)continue;
  // X bracing, kept low-poly and consistent across all four faces.
  for(const s of [-1,1]){
   b.beam(corner(i,-1,s),corner(i+1,1,s),.035,.035,p.tower);
   b.beam(corner(i,1,s),corner(i+1,-1,s),.035,.035,p.tower);
   b.beam(corner(i,s,-1),corner(i+1,s,1),.035,.035,p.tower);
   b.beam(corner(i,s,1),corner(i+1,s,-1),.035,.035,p.tower);
  }
 }
 // Ladder running along front face, plus small platform at hub height.
 for(const x of [-.115,.115])b.beam([x,.61,.10],[x,.20,3.12],.033,.033,p.tower);
 for(let i=0;i<13;i++){
  const z=.22+i*.224,y=.61-(z-.10)/3.02*.41;
  b.beam([-.115,y,z],[.115,y,z],.031,.031,p.tower);
 }
 b.beam([0,0,3.08],[0,0,3.25],.32,.32,dark);
 return b.finish();
}
export function windmillHeadMesh({finish='galvanized'}={}){
 const p=palette(finish),b=builder();
 // Gearbox and shaft; tail vane is independent of spinning rotor.
 b.beam([0,-.10,HUB_Z],[0,.34,HUB_Z],.25,.28,dark);
 b.beam([0,-.15,HUB_Z],[0,-1.10,HUB_Z+.04],.065,.065,p.tower);
 const vane=[[0,-.62,HUB_Z+.12],[0,-1.18,HUB_Z+.35],[0,-1.33,HUB_Z+.16],[0,-1.33,HUB_Z-.29],[0,-.91,HUB_Z-.22]];
 for(const side of [-1,1])for(let i=1;i<vane.length-1;i++){
  const a=vane[0],c=vane[i],d=vane[i+1],pt=q=>[side*.025,q[1],q[2]];b.tri(pt(a),pt(c),pt(d),p.tail);
 }
 for(let i=0;i<vane.length;i++){
  const j=(i+1)%vane.length,a=vane[i],c=vane[j];b.beam(a,c,.032,.032,p.tower);
 }
 return b.finish();
}
export function windmillRotorMesh({finish='galvanized',spin=0}={}){
 const p=palette(finish),b=builder();
 if(!Number.isFinite(spin))throw Error('Invalid rotor spin');
 const n=14,pt=(r,t,y=HUB_Y)=>[r*Math.cos(t),y,HUB_Z+r*Math.sin(t)];
 // Central hub, circular planar rotor and 14 individually pitched fan blades.
 const hubN=12;
 for(let i=0;i<hubN;i++){
  const a=i*TAU/hubN,c=(i+1)*TAU/hubN;
  b.tri([0,.39,HUB_Z],pt(.135,a,.39),pt(.135,c,.39),p.tower);
  b.quad(pt(.135,a,.28),pt(.135,c,.28),pt(.135,c,.39),pt(.135,a,.39),p.tower);
 }
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const blade=[pt(.23,a-.11,.37),pt(.41,a+.12,.39),pt(1.01,a+.15,.43),pt(1.14,a-.13,.32),pt(.93,a-.19,.30)];
  const low=blade.map(q=>[q[0],q[1]-.027,q[2]]),col=p.blade.map(v=>v*(.92+.08*Math.sin(i*2.4)));
  for(let j=1;j<blade.length-1;j++){b.tri(blade[0],blade[j],blade[j+1],col);b.tri(low[0],low[j+1],low[j],col);}
  for(let j=0;j<blade.length;j++){const k=(j+1)%blade.length;b.quad(blade[j],low[j],low[k],blade[k],col);}
  if(i%2===0)b.beam(pt(.12,a,.25),pt(.96,a,.25),.027,.027,p.tower);
 }
 // Thin outside ring behind blades.
 for(let i=0;i<28;i++)b.beam(pt(1.01,i*TAU/28,.255),pt(1.01,(i+1)*TAU/28,.255),.026,.026,p.tower);
 const m=b.finish(),c=Math.cos(spin),s=Math.sin(spin);
 for(let i=0;i<m.data.length;i+=6){const x=m.data[i],z=m.data[i+2]-HUB_Z;m.data[i]=x*c-z*s;m.data[i+2]=HUB_Z+x*s+z*c;}
 return m;
}
export function windmillMesh({finish='galvanized',spin=0,yaw=0}={}){
 if(!Number.isFinite(yaw))throw Error('Invalid wind direction');
 const a=windmillTowerMesh({finish}),b=windmillHeadMesh({finish}),c=windmillRotorMesh({finish,spin});
 const data=new Float32Array(a.data.length+b.data.length+c.data.length);
 data.set(a.data);data.set(b.data,a.data.length);data.set(c.data,a.data.length+b.data.length);
 const cos=Math.cos(yaw),sin=Math.sin(yaw);
 for(let i=a.data.length;i<data.length;i+=6){const x=data[i],y=data[i+1];data[i]=x*cos-y*sin;data[i+1]=x*sin+y*cos;}
 return {data,triangles:data.length/18};
}
