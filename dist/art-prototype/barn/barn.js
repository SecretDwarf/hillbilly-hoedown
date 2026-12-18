// Original low-poly gambrel-roof barn. +Y forward, Z up.
export const BARN_FINISHES={
 red:{wall:[.67,.24,.19],trim:[.94,.87,.73],roof:[.32,.35,.36]},
 timber:{wall:[.63,.45,.30],trim:[.84,.71,.50],roof:[.36,.38,.32]},
 sage:{wall:[.41,.55,.41],trim:[.91,.88,.73],roof:[.38,.40,.39]}
};
const wood=[.66,.48,.29],dark=[.35,.26,.18],metal=[.29,.31,.31],glass=[.31,.49,.52];
function palette(finish){if(!BARN_FINISHES[finish])throw Error('Unknown barn finish');return BARN_FINISHES[finish];}
function builder(){
 const data=[];
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.73+.27*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])data.push(...q,...col.map(v=>v*shade));
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){
  const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];
  for(const q of [[d,c,b,a],[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h],[e,f,g,h]])quad(...q,col);
 }
 function slab(a,b,c,d,thick,col){
  quad(a,b,c,d,col);const low=[a,b,c,d].map(p=>[p[0],p[1],p[2]-thick]);
  quad(low[3],low[2],low[1],low[0],col);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad([a,b,c,d][i],low[i],low[j],[a,b,c,d][j],col);}
 }
 const finish=()=>({data:new Float32Array(data),triangles:data.length/18});
 return {box,tri,quad,slab,finish};
}
const varied=(col,i)=>col.map(v=>v*(.94+.06*Math.sin(i*2.37+.8)));
// Main shell has a real open doorway and a clear playable ground floor.
export function barnShellMesh({finish='red'}={}){
 const p=palette(finish),{box,slab,finish:done}=builder();
 box(-3.1,3.1,-3.35,3.35,.01,.075,[.58,.50,.36]);
 for(let i=0;i<18;i++){
   const x=-3.1+i*6.2/18;box(x,x+6.2/18-.004,-3.35,-3.22,.075,3.03,varied(p.wall,i));
 }
 for(const s of [-1,1])for(let i=0;i<20;i++){
   const y=-3.22+i*.322;
   box(s<0?-3.1:2.97,s<0?-2.97:3.1,y,y+.321,.075,3.03,varied(p.wall,i+4));
 }
 for(const [lo,hi] of [[-3.1,-1.40],[1.40,3.1]])for(let i=0;i<5;i++){
  const x=lo+(hi-lo)*i/5;box(x,x+(hi-lo)/5-.004,3.22,3.35,.075,3.03,varied(p.wall,i));
 }
 box(-1.4,1.4,3.22,3.35,2.57,3.03,p.wall);
 for(const s of [-1,1]){
  box(s<0?-1.52:1.40,s<0?-1.40:1.52,3.35,3.43,.075,2.68,p.trim);
  for(const y of [-3.35,3.35]){
   box(s*3.1-.085,s*3.1+.085,y-.08,y+.08,.075,3.08,p.trim);
  }
  // Window panels with cross muntins.
  for(const y of [-1.85,1.60]){
   const x=s*3.1;
   const a=s<0?x-.09:x,b=s<0?x:x+.09;
   box(a,b,y-.48,y+.48,1.57,2.42,p.trim);
   const c=s<0?x-.105:x+.09,d=s<0?x-.09:x+.105;
   box(c,d,y-.38,y+.38,1.67,2.32,glass);
   const e=s<0?x-.13:x+.105,f=s<0?x-.105:x+.13;
   box(e,f,y-.035,y+.035,1.67,2.32,p.trim);
   box(e,f,y-.38,y+.38,1.96,2.03,p.trim);
  }
  box(s*3.1-.08,s*3.1+.08,-3.35,3.35,2.94,3.09,p.trim);
 }
 box(-1.52,1.52,3.35,3.44,2.57,2.69,p.trim);
 // Visible door rail, threshold and a small ramp.
 box(-2.95,2.95,3.43,3.50,2.76,2.83,metal);
 box(-3.18,3.18,-3.44,-3.34,.075,.19,p.trim);
 slab([-1.40,3.35,.075],[1.40,3.35,.075],[1.40,3.66,.015],[-1.40,3.66,.015],.02,wood);
 return done();
}
// Gambrel gables are attached to removable roof, maximizing visibility indoors.
export function barnRoofMesh({finish='red'}={}){
 const p=palette(finish),{box,tri,quad,slab,finish:done}=builder();
 const profile=[[-3.34,3.04],[-2.12,4.50],[0,5.16],[2.12,4.50],[3.34,3.04]];
 for(let k=0;k<profile.length-1;k++){
  const [xa,za]=profile[k],[xb,zb]=profile[k+1];
  for(let i=0;i<12;i++){const y=-3.57+i*7.14/12,ye=y+7.14/12-.005;slab([xa,y,za],[xb,y,zb],[xb,ye,zb],[xa,ye,za],.11,varied(p.roof,i+k));}
 }
 box(-.07,.07,-3.65,3.65,5.11,5.20,p.roof);
 for(const y of [-3.35,3.35]){
  const shape=[[-3.10,y,3.03],[-2.06,y,4.40],[0,y,5.04],[2.06,y,4.40],[3.10,y,3.03]];
  for(let i=1;i<shape.length-1;i++)tri(shape[0],shape[i],shape[i+1],p.wall);
  const fy=y>0?y+.025:y-.10,by=y>0?y+.10:y-.025;
  box(-.55,.55,fy,by,3.45,4.32,p.trim);
  box(-.45,.45,y>0?by:fy-.012,y>0?by+.012:fy,3.55,4.22,dark);
  for(let i=0;i<5;i++)box(-.44,.44,y>0?by+.013:fy-.025,y>0?by+.025:fy-.013,3.58+i*.13,3.63+i*.13,p.trim);
 }
 return done();
}
// Separate moving doors, each sliding sideways on an exterior track.
export function barnDoorsMesh({finish='red',open=0}={}){
 const p=palette(finish),{box,quad,finish:done}=builder();
 if(!Number.isFinite(open))throw Error('Invalid barn door state');
 const travel=1.43*Math.max(0,Math.min(1,open));
 for(const s of [-1,1]){
  const lo=s<0?-1.39-travel:.02+travel,hi=s<0?-.02-travel:1.39+travel;
  for(let i=0;i<5;i++){const x=lo+(hi-lo)*i/5;box(x,x+(hi-lo)/5-.004,3.44,3.57,.09,2.58,varied(p.wall,i));}
  for(const z of [.10,2.43])box(lo,hi,3.57,3.64,z,z+.13,p.trim);
  for(const x of [lo,hi-.12])box(x,x+.12,3.57,3.64,.10,2.56,p.trim);
  // Oversized white X braces, extruded rectangular strips.
  for(const d of [-1,1]){
   const a=lo+.13,b=hi-.13,za=d<0?2.34:.28,zb=d<0?.28:2.34,dx=b-a,dz=zb-za,l=Math.hypot(dx,dz),ox=-dz/l*.062,oz=dx/l*.062;
   const q=[[a+ox,3.65,za+oz],[b+ox,3.65,zb+oz],[b-ox,3.65,zb-oz],[a-ox,3.65,za-oz]];
   const r=q.map(v=>[v[0],3.59,v[2]]);
   quad(...q,p.trim);quad(r[3],r[2],r[1],r[0],p.trim);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(q[i],r[i],r[j],q[j],p.trim);}
  }
  for(const x of [lo+.22,hi-.22])box(x-.08,x+.08,3.48,3.56,2.58,2.80,metal);
  const h=s<0?hi-.22:lo+.22;box(h-.09,h+.09,3.64,3.72,1.18,1.31,metal);
 }
 return done();
}
// Optional loft is separate for gameplay camera culling and later platform collision.
export function barnLoftMesh(){
 const {box,finish:done}=builder();
 for(let i=0;i<10;i++){
  const x=-2.95+i*.59;box(x,x+.589,-3.20,-.75,2.69,2.82,varied(wood,i));
 }
 for(const x of [-2.72,2.72])box(x-.10,x+.10,-.89,-.69,.075,2.69,dark);
 box(-2.95,2.95,-.89,-.66,2.54,2.69,dark);
 for(const x of [-2.95,-2.07,-1.6,0,1.6,2.8])box(x-.05,x+.05,-.79,-.67,2.82,3.44,wood);
 box(-2.07,2.89,-.79,-.67,3.30,3.43,wood);
 // Ladder leaves an opening at the left rail end.
 for(const x of [-2.72,-2.18])box(x-.045,x+.045,-.61,-.51,.075,2.96,dark);
 for(let z=.27;z<2.85;z+=.29)box(-2.73,-2.17,-.64,-.47,z,z+.06,wood);
 return done();
}
export function barnMesh({finish='red',open=0,roof=true,loft=true}={}){
 const parts=[barnShellMesh({finish}),barnDoorsMesh({finish,open})];if(roof)parts.push(barnRoofMesh({finish}));if(loft)parts.push(barnLoftMesh());
 const data=new Float32Array(parts.reduce((s,m)=>s+m.data.length,0));let off=0;for(const m of parts){data.set(m.data,off);off+=m.data.length;}
 return {data,triangles:data.length/18};
}

// Small practice board by the barn door; not a modification to the real barn shell.
export const BARN_PAINT_POSITION=Object.freeze([5.96,-5.54,0]);
export const BARN_PAINT_LOOKOUT=Object.freeze([6.78,-4.23]);
export const BARN_PAINT_STATES=Object.freeze(['bare','primed','finished']);
export const BARN_PAINT_COLLIDERS=Object.freeze([
 {kind:'box',x:5.96,y:-5.19,w:1.15,h:.59},
 {kind:'circle',x:5.33,y:-5.10,r:.21},
].map(Object.freeze));

export function barnPaintCornerMesh(state='bare'){
 if(!BARN_PAINT_STATES.includes(state))throw new RangeError('Unknown barn paint preview state');
 const b=builder(),{box,tri,quad}=b;
 const trim=palette('red').trim,red=palette('red').wall,cream=[.86,.82,.67];
 // All states use the same joints and footprint; only the face finish changes.
 for(const x of [-.56,.56])box(x-.036,x+.036,-.027,.11,0,1.79,dark);
 box(-.59,.59,.018,.083,.26,.366,dark);
 const finish=state==='bare'?wood:state==='primed'?cream:red;
 for(let i=0;i<6;i++){
  const x=-.55+i*.184;
  box(x,x+.177,.063,.128,.36,1.72,varied(finish,i));
  if(state==='bare'){
   const z=.52+i*.135;
   box(x+.057,x+.061,.128,.132,z,z+.41,varied(dark,i));
   box(x+.117,x+.12,.128,.131,z+.19,z+.48,varied(dark,i+1));
  }
  box(x+.078,x+.101,.128,.142,.397,.417,metal);
  box(x+.078,x+.101,.128,.142,1.657,1.677,metal);
 }
 if(state==='finished'){
  // Cream chevron, with the lower endpoints inset away from the unpainted frame.
  for(const s of [-1,1])quad([0,.136,.70],[s*.50,.136,1.14],[s*.50,.136,1.29],[0,.136,.85],trim);
  box(-.548,.548,.132,.145,.39,.48,trim);
  box(-.548,.548,.132,.145,1.61,1.70,trim);
 }
 // Low freestanding two-step platform, short enough for the starter paint cards.
 box(-.43,.43,.18,.69,.018,.099,dark);
 for(const [z,y0,y1] of [[.14,.19,.69],[.27,.18,.45]]){
  for(let i=0;i<5;i++){
   const x=-.45+i*.18;box(x,x+.172,y0,y1,z-.041,z,varied(wood,i));
  }
 }
 box(-.40,.40,.18,.22,.14,.229,dark);
 box(-.40,.40,.404,.445,.14,.229,dark);
 // Open paint tins with rims, contrasting contents and wire handles.
 function tin(cx,cy,r,h,paint){
  const n=12,ring=(f,z,i)=>[cx+f*r*Math.cos(i*2*Math.PI/n),cy+f*r*Math.sin(i*2*Math.PI/n),z];
  for(let i=0;i<n;i++){
   let j=(i+1)%n;
   quad(ring(.78,.01,i),ring(.78,.01,j),ring(1,h,j),ring(1,h,i),metal);
   quad(ring(1,h,i),ring(1,h,j),ring(.85,h,j),ring(.85,h,i),trim);
   quad(ring(.85,h,i),ring(.85,h,j),ring(.85,h-.04,j),ring(.85,h-.04,i),dark);
   tri([cx,cy,h-.04],ring(.85,h-.04,i),ring(.85,h-.04,j),paint);
  }
  for(let i=0;i<8;i++){
   const p=k=>[cx+r*Math.cos(k*Math.PI/8),h-.03+r*.82*Math.sin(k*Math.PI/8)];
   const [x,z]=p(i),[a,c]=p(i+1);
   quad([x,cy-.012,z],[a,cy-.012,c],[a,cy-.012,c+.014],[x,cy-.012,z+.014],trim);
   quad([x,cy-.009,z],[x,cy+.013,z],[a,cy+.013,c],[a,cy-.009,c],metal);
  }
 }
 tin(-.63,.43,.13,.25,red);
 tin(-.57,.75,.095,.19,trim);
 box(.01,.24,.30,.36,.273,.315,wood);
 box(.21,.34,.29,.373,.272,.313,red);
 return b.finish();
}
