// Original low-poly vegetation for Hillbilly Hoedown. Units match the 4-unit terrain tiles; Z up.
export const VEGETATION_TYPES=['oak','pine','apple','bush','corn','wheat','sunflower','reeds'];
export const VEGETATION_PALETTES={
 summer:{leaf:[.41,.62,.29],light:[.57,.72,.34],dark:[.32,.48,.25],pine:[.28,.49,.34],pineLight:[.37,.58,.38],stem:[.39,.55,.25]},
 autumn:{leaf:[.78,.49,.19],light:[.87,.64,.27],dark:[.64,.37,.17],pine:[.29,.48,.34],pineLight:[.38,.56,.39],stem:[.50,.55,.27]}
};
const TAU=2*Math.PI,wood=[.52,.35,.22],bark=[.44,.29,.18];
const hash=(i,s)=>{let v=Math.sin(i*127.13+s*37.97)*43758.5453;return v-Math.floor(v);};
const tone=(c,f)=>c.map(v=>Math.min(1,v*f));
const vegSub=(a,b)=>a.map((v,i)=>v-b[i]),norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
const vegCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function plantBuilder(seed){
 const data=[];
 function tri(a,b,c,col){const n=norm(vegCross(vegSub(b,a),vegSub(c,a))),f=.76+.24*Math.max(0,-.43*n[0]+.52*n[1]+.74*n[2]);for(const p of [a,b,c])data.push(...p,...tone(col,f));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function branch(a,b,r0,r1,col,n=7){
  const axis=norm(vegSub(b,a)),u=norm(vegCross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),v=vegCross(axis,u);
  const pt=(p,r,i)=>p.map((x,k)=>x+r*(u[k]*Math.cos(i*TAU/n)+v[k]*Math.sin(i*TAU/n)));
  for(let i=0;i<n;i++){const A=pt(a,r0,i),B=pt(a,r0,i+1),C=pt(b,r1,i+1),D=pt(b,r1,i);quad(A,B,C,D,tone(col,.92+.12*hash(i,seed)));tri(b,D,C,col);}
 }
 // Irregular convex crown, 8-10 sides, two staggered latitude rings.
 function crown(center,radii,col,key,n=9){
  const [x,y,z]=center,[rx,ry,rz]=radii,top=[x,y,z+rz],bot=[x,y,z-rz];
  const pt=(ring,i)=>{const a=(i+(ring===0?.5:0))*TAU/n+hash(key,seed)*TAU,r=(ring===0?.86:.91)*(.88+.22*hash(i+ring*n+key,seed));return [x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,z+rz*(ring===0?.42:-.42)];};
  for(let i=0;i<n;i++){const a=pt(0,i),b=pt(0,i+1===n?0:i+1),c=pt(1,i),d=pt(1,i+1===n?0:i+1),cl=tone(col,.91+.14*hash(i+key,seed));tri(top,a,b,cl);tri(a,c,d,cl);tri(a,d,b,tone(cl,.96));tri(bot,d,c,cl);}
  return Array.from({length:n},(_,i)=>pt(1,i));
 }
 function tier(x,y,z,r,h,col,key,n=10){
  const pt=(i,rr,zz)=>{const a=i*TAU/n+hash(key,seed)*.6;return [x+rr*Math.cos(a),y+rr*Math.sin(a),zz];};const tip=[x+.045,y,z+h];
  for(let i=0;i<n;i++){const a=pt(i,r,z),b=pt(i+1,r,z),c=pt(i+1,r*.78,z+h*.24),d=pt(i,r*.78,z+h*.24);quad(a,b,c,d,tone(col,.91+.14*hash(i+key,seed)));tri(d,c,tip,col);tri([x,y,z],b,a,tone(col,.81));}
 }
 // Thick folded leaf, expressed in plant space, not a billboard.
 function leaf(a,angle,long,wide,rise,col){
  const u=[Math.cos(angle),Math.sin(angle),0],v=[-u[1],u[0],0],p=(t,w,h)=>[a[0]+u[0]*long*t+v[0]*wide*w,a[1]+u[1]*long*t+v[1]*wide*w,a[2]+h];
  const t=p(1,0,rise),m=p(.46,0,rise*.75+.035),l=p(.43,-.5,rise*.60),r=p(.43,.5,rise*.60);
  tri(a,l,m,col);tri(l,t,m,col);tri(a,m,r,tone(col,.82));tri(m,t,r,tone(col,.82));
 }
 return {tri,quad,branch,crown,tier,leaf,data};
}
export function vegetationMesh({type='oak',palette='summer',seed=1,growth=1,produce=true}={}){
 if(!VEGETATION_TYPES.includes(type)||!VEGETATION_PALETTES[palette]||!Number.isFinite(seed)||!Number.isFinite(growth)||growth<=0||growth>1)throw Error('Invalid vegetation options');
 const p=VEGETATION_PALETTES[palette],b=plantBuilder(seed),v=hash(4,seed),tree=type==='oak'||type==='apple'||type==='pine';
 let collisionRadius=0;
 if(type==='oak'||type==='apple'){
  const apple=type==='apple',h=apple?2.25:3.05,spread=apple?.72:1.06;
  b.branch([0,0,0],[.045,0,h*.52],apple?.17:.24,apple?.09:.13,wood,8);
  b.branch([0,0,0],[.008,0,.25],apple?.23:.31,apple?.16:.22,bark,8);
  for(let i=0;i<3;i++){const t=i*TAU/3+v,dx=Math.cos(t),dy=Math.sin(t);
   b.branch([.025,0,h*.36],[dx*spread*.56,dy*spread*.56,h*.68],.105,.045,wood,6);
   const ring=b.crown([dx*spread*.52,dy*spread*.52,h*.70+.08*hash(i,seed)],[spread*.77,spread*.77,h*.27],i===1?p.dark:p.leaf,i*17,10);
   if(apple&&produce&&growth>.72){
    const outer=ring.sort((a,b)=>b[0]*dx+b[1]*dy-a[0]*dx-a[1]*dy).slice(0,4);
    outer.forEach((q,j)=>b.crown([q[0]+dx*.025,q[1]+dy*.025,q[2]],[.091,.091,.096],j===0?[.88,.58,.16]:[.84,.18,.14],80+i*4+j,6));
   }
  }
  b.crown([-.10,.03,h*.84],[spread*.76,spread*.75,h*.24],p.light,57,10);
  collisionRadius=apple?.23:.30;
 }else if(type==='pine'){
  b.branch([0,0,0],[.025,0,2.65],.18,.075,bark,8);
  b.tier(0,0,.55,1.02,1.25,p.pine,8);b.tier(.02,0,1.22,.81,1.22,p.pineLight,9);b.tier(-.025,.01,1.91,.59,1.23,p.pine,10);
  collisionRadius=.20;
 }else if(type==='bush'){
  for(let i=0;i<5;i++){const a=i*TAU/5+v,r=i===4?0:.31,dx=Math.cos(a),dy=Math.sin(a);
   const ring=b.crown([r*dx,r*dy,i===4?.51:.35],[.39,.38,i===4?.38:.31],i===4?p.light:i%2?p.leaf:p.dark,i*7,8);
   if(i<4&&produce&&growth>.72){
    const outer=ring.sort((a,b)=>b[0]*dx+b[1]*dy-a[0]*dx-a[1]*dy).slice(0,3);
    outer.forEach((q,j)=>b.crown([q[0]+dx*.012,q[1]+dy*.012,q[2]],[.055,.055,.055],[.36,.23,.49],56+i*3+j,5));
   }
  }
 }else if(type==='corn'){
  const h=1.55;
  b.branch([0,0,0],[.035,0,h],.034,.018,p.stem,6);
  for(let i=0;i<5;i++)b.leaf([0,0,.23+i*.225],v+i*2.4,.48-i*.038,.16,.16+i*.018,p.leaf);
  if(produce&&growth>.72){for(let i=0;i<2;i++){const a=v+i*2.4,x=.11*Math.cos(a),y=.11*Math.sin(a),z=.68+i*.30;
   b.crown([x,y,z+.09],[.075,.075,.19],[.94,.73,.23],43+i,7);b.leaf([x,y,z-.09],a,.18,.15,.29,p.dark);b.leaf([x,y,z-.08],a+2.2,.14,.13,.27,p.leaf);}
   for(let i=0;i<5;i++)b.branch([.035,0,h-.03],[.035+.12*Math.cos(i*TAU/5),.12*Math.sin(i*TAU/5),h+.13],.012,.005,[.76,.57,.28],4);
  }
 }else if(type==='wheat'){
  for(let i=0;i<7;i++){const a=i*TAU/7+v,r=i===0?0:.13,x=r*Math.cos(a),y=r*Math.sin(a),h=.65+.32*hash(i,seed),ripe=produce&&growth>.72;
   b.branch([x,y,0],[x*1.28,y*1.28,h],.014,.008,ripe?[.74,.63,.30]:p.stem,5);
   b.leaf([x,y,h*.38],a,.16,.055,.12,ripe?[.68,.60,.24]:p.leaf);
   if(ripe)b.crown([x*1.28,y*1.28,h+.065],[.047,.047,.13],[.90,.70,.29],i,6);
  }
 }else if(type==='sunflower'){
  b.branch([0,0,0],[0,.05,1.08],.025,.020,p.stem,6);
  for(let i=0;i<4;i++)b.leaf([0,0,.20+i*.16],i*2.4+v,.30,.20,.18,p.leaf);
  if(produce&&growth>.72){
   const center=[0,.08,1.10];b.branch([0,.04,1.10],[0,.13,1.10],.14,.13,[.48,.34,.16],12);
   for(let i=0;i<12;i++){const a=i*TAU/12,dx=Math.cos(a),dz=Math.sin(a),inner=[dx*.11,.11,1.10+dz*.11],tip=[dx*.29,.12,1.10+dz*.29],q=[dx*.21-dz*.055,.12,1.10+dz*.21+dx*.055],r=[dx*.21+dz*.055,.12,1.10+dz*.21-dx*.055];b.quad(inner,q,tip,r,[.96,.70,.18]);}
   b.branch([0,.13,1.10],[0,.15,1.10],.105,.10,[.33,.23,.15],12);
  }
 }else if(type==='reeds'){
  for(let i=0;i<6;i++){const a=i*TAU/6+v,r=.14*hash(i,seed),x=r*Math.cos(a),y=r*Math.sin(a),h=.53+.40*hash(i+9,seed);
   b.branch([x,y,0],[x*1.4,y*1.4,h],.015,.009,p.stem,5);
   b.leaf([x,y,.14],a,.21,.035,.40,p.leaf);
   if(i%2===0&&produce&&growth>.72)b.branch([x*1.4,y*1.4,h-.09],[x*1.4,y*1.4,h+.08],.03,.025,bark,6);
  }
 }
 let f=growth*(tree?(.94+.12*v):1);const data=new Float32Array(b.data);for(let i=0;i<data.length;i+=6){data[i]*=f;data[i+1]*=f;data[i+2]*=f;}
 return {data,triangles:data.length/18,collisionRadius:collisionRadius*f,grounded:true,harvestable:['apple','bush','corn','wheat','sunflower','reeds'].includes(type)&&produce&&growth>.72};
}
