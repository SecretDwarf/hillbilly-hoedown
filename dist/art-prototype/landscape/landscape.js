// Hillbilly Hoedown original low-poly landscape assets, Z up.
// All collision shapes are suggested 2D footprints, not physics objects.
export const LANDSCAPE_TYPES=['boulder','stones','stump','log','stonewall','outcrop'];
export const LANDSCAPE_PALETTES={
 granite:{rock:[.54,.55,.51],moss:[.40,.54,.31],wood:[.53,.35,.21],cut:[.84,.65,.39],ring:[.64,.45,.27]},
 sandstone:{rock:[.72,.61,.45],moss:[.50,.59,.31],wood:[.55,.37,.24],cut:[.87,.69,.44],ring:[.67,.47,.28]},
 slate:{rock:[.43,.49,.52],moss:[.36,.49,.31],wood:[.47,.32,.21],cut:[.80,.62,.39],ring:[.60,.43,.25]}
};
const LTAU=Math.PI*2;
const lhash=(a,s)=>{let n=Math.sin(a*127.17+s*37.91)*43758.5453;return n-Math.floor(n);};
const lsub=(a,b)=>a.map((v,i)=>v-b[i]),lnorm=a=>{let m=Math.hypot(...a)||1;return a.map(v=>v/m);};
const lcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ltone=(a,f)=>a.map(v=>Math.min(1,v*f));
function landscapeBuilder(seed){
 const data=[];
 function tri(a,b,c,col){const n=lnorm(lcross(lsub(b,a),lsub(c,a))),light=.74+.26*Math.max(0,-.43*n[0]+.52*n[1]+.74*n[2]);for(const p of [a,b,c])data.push(...p,...ltone(col,light));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 // Jagged but stable silhouette: lower, shoulder and top rings, asymmetric facets.
 function rock(x,y,z,rx,ry,h,key,p,moss,n=8){
  const a0=lhash(key,seed)*LTAU,pt=(ring,i)=>{const a=i*LTAU/n+a0+(ring===1?.17:ring===2?-.12:0),r=(ring===0?.76:ring===1?1:.56)*(.80+.20*lhash(i+key+ring*32,seed)),zz=ring===0?0:ring===1?h*(.48+.16*lhash(i+key+91,seed)):h*(.85+.11*lhash(i+key+44,seed));return [x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),z+zz];};
  const t=[x+rx*.12*(lhash(key+1,seed)-.5),y+ry*.12*(lhash(key+2,seed)-.5),z+h];
  for(let i=0;i<n;i++){
   const j=(i+1)%n,A=pt(0,i),B=pt(0,j),C=pt(1,i),D=pt(1,j),E=pt(2,i),F=pt(2,j);
   const col=ltone(p.rock,.90+.17*lhash(i+key+6,seed));
   quad(A,B,D,C,col);
   tri(C,D,E,col);tri(D,F,E,moss&&lhash(i+key,seed)>.65?p.moss:col);
   tri(E,F,t,moss&&lhash(i+key,seed)>.45?p.moss:ltone(col,1.04));
  }
 }
 // Squared, chipped stones for a contiguous dry-stacked wall.
 function wallStone(x,y,z,w,d,h,key,p,moss){
  const outline=[[-.5,-.32],[-.33,-.5],[.33,-.5],[.5,-.32],[.5,.32],[.33,.5],[-.33,.5],[-.5,.32]];
  const pt=(ring,i)=>{let [a,b]=outline[i%8],f=ring===0?.92:ring===1?1:.93;
    return [x+w*a*f,y+d*b*f,z+(ring===0?0:ring===1?h*.22:h*(.95+.05*lhash(i+key,seed)))];};
  const top=[x,y,z+h];
  for(let i=0;i<8;i++){let j=i+1,A=pt(0,i),B=pt(0,j),C=pt(1,i),D=pt(1,j),E=pt(2,i),F=pt(2,j);const col=ltone(p.rock,.88+.17*lhash(i+key+3,seed));quad(A,B,D,C,col);quad(C,D,F,E,col);tri(E,F,top,moss&&lhash(i+key,seed)>.65?p.moss:ltone(col,1.06));}
 }
 // Log cylinder along arbitrary axis, with a visible cut end and growth rings.
 function timber(a,b,r0,r1,key,p,n=12,cutBoth=true){
  const axis=lnorm(lsub(b,a)),u=lnorm(lcross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),v=lcross(axis,u);
  const rr=i=>.88+.12*lhash(i+key,seed);
  const pt=(c,r,i)=>{let t=(i%n)*LTAU/n;return c.map((x,k)=>x+r*rr(i%n)*(Math.cos(t)*u[k]+Math.sin(t)*v[k]));};
  for(let i=0;i<n;i++)quad(pt(a,r0,i),pt(a,r0,i+1),pt(b,r1,i+1),pt(b,r1,i),ltone(p.wood,.78+.27*lhash(i+key+33,seed)));
  function end(c,r,sign){
   const center=c.map((v,k)=>v+axis[k]*sign*.002);
   const rings=[0,.18,.23,.43,.48,.69,.74,.88,1];
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
    const col=j===1||j===3||j===5?p.ring:j===7?p.wood:p.cut;
    const q=[pt(center,r*rings[j],i),pt(center,r*rings[j+1],i),pt(center,r*rings[j+1],i+1),pt(center,r*rings[j],i+1)];
    if(j===0){if(sign>0)tri(q[0],q[1],q[2],col);else tri(q[0],q[2],q[1],col);}else if(sign>0)quad(...q,col);else quad(q[3],q[2],q[1],q[0],col);
   }
  }
  if(cutBoth)end(a,r0,-1);end(b,r1,1);
 }
 function root(a,b,r0,r1,p,key){ // exposed tapered root, grounded
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=[-dy/l,dx/l,0];
  const L=[a[0]+u[0]*r0,a[1]+u[1]*r0,0],R=[a[0]-u[0]*r0,a[1]-u[1]*r0,0],T=[a[0],a[1],a[2]],l0=[b[0]+u[0]*r1,b[1]+u[1]*r1,0],r0p=[b[0]-u[0]*r1,b[1]-u[1]*r1,0],t=[b[0],b[1],b[2]];quad(L,l0,t,T,p);quad(T,t,r0p,R,ltone(p,.88));tri(t,l0,r0p,p);
 }
 return {rock,wallStone,timber,root,data};
}
export function landscapeMesh({type='boulder',palette='granite',seed=1,moss=true,scale=1}={}){
 if(!LANDSCAPE_TYPES.includes(type)||!LANDSCAPE_PALETTES[palette]||!Number.isFinite(seed)||!Number.isFinite(scale)||scale<=0)throw Error('Invalid landscape options');
 const p=LANDSCAPE_PALETTES[palette],b=landscapeBuilder(seed),footprints=[];
 const circle=(x,y,r)=>footprints.push({kind:'circle',center:[x,y],radius:r});
 const box=(x,y,w,h)=>footprints.push({kind:'box',center:[x,y],size:[w,h]});
 if(type==='boulder'){
  b.rock(0,0,0,.79,.65,1.05,1,p,moss,9);circle(0,0,.67);
 }else if(type==='stones'){
  const s=[[-.35,-.05,.43,.31,.34],[.19,.14,.36,.26,.28],[.43,-.25,.23,.19,.19],[-.12,-.38,.21,.17,.17]];
  s.forEach(([x,y,rx,ry,h],i)=>b.rock(x,y,0,rx,ry,h,10+i*21,p,moss,7));
  // Decorative / walkable small stones, no obstacle footprint.
 }else if(type==='stump'){
  b.timber([0,0,0],[0,0,.62],.37,.28,4,p,12,false);
  for(let i=0;i<5;i++){const a=i*LTAU/5+lhash(7,seed)*.35;b.root([Math.cos(a)*.24,Math.sin(a)*.24,.22],[Math.cos(a)*.55,Math.sin(a)*.55,.017],.15,.025,p.wood,i);}
  circle(0,0,.37);
 }else if(type==='log'){
  b.timber([-1.05,0,.31],[1.05,0,.31],.31,.29,8,p,12,true);
  b.timber([-.19,.08,.43],[-.34,.37,.58],.13,.09,14,p,8,false);
  b.timber([.43,-.08,.42],[.57,-.32,.53],.11,.07,23,p,8,false);
  box(0,0,2.1,.64);
 }else if(type==='stonewall'){
  // 4-unit wall section, aligned along X to match adjacent terrain tiles.
  for(let row=0;row<2;row++){
   const n=row===0?5:6,step=4/n;
   for(let i=0;i<n;i++){const x=-2+step*(i+.5),z=row*.27;
    b.wallStone(x,0,z,step*1.02,.66-row*.06,.34,row*31+i*7,p,moss&&row===1);}
  }
  box(0,0,4,.62);
 }else if(type==='outcrop'){
  // Layered rocky boundary feature, useful along the edge of a play area.
  for(const [i,x,y,rx,ry,h] of [[0,-.88,.10,.82,.72,1.18],[1,.25,-.14,.95,.80,1.65],[2,.99,.18,.65,.59,1.02],[3,-.18,.55,.65,.57,.73]]){b.rock(x,y,0,rx,ry,h,60+i*11,p,moss,9);circle(x,y,Math.max(rx,ry)*.84);}
 }
 const data=new Float32Array(b.data);for(let i=0;i<data.length;i+=6){data[i]*=scale;data[i+1]*=scale;data[i+2]*=scale;}
 for(const f of footprints){f.center=f.center.map(v=>v*scale);if(f.radius)f.radius*=scale;if(f.size)f.size=f.size.map(v=>v*scale);}
 return {data,triangles:data.length/18,footprints};
}
