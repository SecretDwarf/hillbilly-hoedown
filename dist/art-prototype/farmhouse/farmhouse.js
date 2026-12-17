// Original low-poly farmhouse. +Y forward, +Z up.
export const HOUSE_FINISHES={
 cream:{wall:[.91,.83,.65],trim:[.98,.95,.84],shutter:[.34,.49,.36],door:[.53,.35,.22],roof:[.35,.38,.37]},
 blue:{wall:[.53,.68,.72],trim:[.94,.93,.84],shutter:[.32,.43,.49],door:[.39,.49,.52],roof:[.33,.36,.38]},
 sage:{wall:[.60,.69,.49],trim:[.94,.90,.76],shutter:[.44,.48,.30],door:[.48,.34,.22],roof:[.37,.39,.34]}
};
const wood=[.64,.46,.28],foundation=[.53,.51,.44],glass=[.34,.50,.56],brick=[.62,.35,.26],metal=[.34,.33,.28];
function palette(finish){if(!HOUSE_FINISHES[finish])throw Error('Unknown farmhouse finish');return HOUSE_FINISHES[finish];}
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
// Main house shell with a real entry opening and clear interior.
export function farmhouseShellMesh({finish='cream'}={}){
 const p=palette(finish),{box,slab,finish:done}=builder();
 box(-2.85,2.85,-1.92,1.92,.0,.28,foundation);
 box(-2.80,2.80,-1.87,1.87,.28,.35,wood);
 // Clapboard siding, horizontal courses. Front wall divided for door.
 for(let i=0;i<12;i++){
  const z=.35+i*.205,top=z+.203,col=varied(p.wall,i);
  box(-2.82,2.82,-1.91,-1.78,z,top,col);
  box(-2.82,-2.69,-1.78,1.78,z,top,col);
  box(2.69,2.82,-1.78,1.78,z,top,col);
  for(const [a,b] of [[-2.82,-.49],[.49,2.82]])box(a,b,1.78,1.91,z,top,col);
  if(z>=2.195)box(-.49,.49,1.78,1.91,z,top,col);
 }
 // Header closes the small remaining strip over the opening.
 box(-.49,.49,1.78,1.91,2.18,2.40,p.wall);
 for(const x of [-2.82,2.82])for(const y of [-1.91,1.91])box(x-.06,x+.06,y-.06,y+.06,.30,2.83,p.trim);
 box(-.55,.55,1.91,1.99,2.18,2.29,p.trim);
 for(const s of [-1,1])box(s<0?-.56:.49,s<0?-.49:.56,1.91,1.99,.35,2.22,p.trim);
 // Front and rear windows with colored shutters.
 for(const sign of [-1,1])for(const x of [-1.61,1.61]){
  const y=sign*1.91,a=sign>0?y:y-.065,b=sign>0?y+.065:y,outer=sign>0?b:a;
  box(x-.51,x+.51,a,b,1.12,2.13,p.trim);
  box(x-.41,x+.41,outer+(sign<0?-.018:0),outer+(sign>0?.018:0),1.22,2.03,glass);
  const v=outer+sign*.019,w=outer+sign*.047,lo=Math.min(v,w),hi=Math.max(v,w);
  box(x-.035,x+.035,lo,hi,1.22,2.03,p.trim);box(x-.41,x+.41,lo,hi,1.59,1.66,p.trim);
  for(const s of [-1,1]){
   const a=x+s*.70-.17,b=x+s*.70+.17;
   box(a,b,Math.min(y+sign*.015,y+sign*.060),Math.max(y+sign*.015,y+sign*.060),1.12,2.13,p.shutter);
   for(let k=0;k<7;k++){
    const z=1.19+k*.13;box(a+.02,b-.02,Math.min(y+sign*.06,y+sign*.077),Math.max(y+sign*.06,y+sign*.077),z,z+.025,p.trim.map(v=>v*.70));
   }
  }
  box(x-.56,x+.56,Math.min(y+sign*.035,y+sign*.13),Math.max(y+sign*.035,y+sign*.13),1.07,1.13,p.trim);
 }
 // Side windows, also opaque colored panes for the prototype.
 for(const sign of [-1,1])for(const y of [-.77,.80]){
  const x=sign*2.82,x0=Math.min(x,x+sign*.065),x1=Math.max(x,x+sign*.065),outer=x+sign*.067;
  box(x0,x1,y-.42,y+.42,1.12,2.03,p.trim);
  box(Math.min(outer,outer+sign*.018),Math.max(outer,outer+sign*.018),y-.33,y+.33,1.22,1.94,glass);
  const l=Math.min(x+sign*.087,x+sign*.11),h=Math.max(x+sign*.087,x+sign*.11);
  box(l,h,y-.034,y+.034,1.22,1.94,p.trim);box(l,h,y-.33,y+.33,1.53,1.59,p.trim);
 }
 // Covered porch spans the front; broad empty bays fit Granny and her chair.
 for(let i=0;i<15;i++){const x=-2.94+i*.392;box(x,x+.389,1.91,3.37,.24,.35,varied(wood,i));}
 for(const x of [-2.86,2.86])box(x-.10,x+.10,2.96,3.30,.02,.24,foundation);
 for(const x of [-2.79,-.96,.96,2.79]){
  box(x-.073,x+.073,3.18,3.32,.35,2.41,p.trim);
  box(x-.092,x+.092,3.15,3.35,.35,.46,p.trim);
 }
 box(-2.94,2.94,3.17,3.33,2.35,2.49,p.trim);
 // Railings on front side bays; open center landing and steps.
 for(const [a,b] of [[-2.79,-.96],[.96,2.79]]){
  for(const z of [.49,1.04])box(a,b,3.20,3.30,z,z+.075,p.trim);
  for(let i=1;i<6;i++){const x=a+(b-a)*i/6;box(x-.027,x+.027,3.22,3.28,.56,1.04,p.trim);}
 }
 for(const x of [-2.82,2.82]){
  for(const z of [.49,1.04])box(x-.044,x+.044,1.92,3.20,z,z+.075,p.trim);
  for(let i=1;i<4;i++){const y=1.92+i*.32;box(x-.028,x+.028,y-.028,y+.028,.56,1.04,p.trim);}
 }
 box(-.99,.99,3.37,3.67,.12,.24,wood);box(-1.04,1.04,3.67,3.98,0,.12,wood);
 return done();
}
export function farmhouseRoofMesh({finish='cream'}={}){
 const p=palette(finish),{box,tri,slab,finish:done}=builder();
 // Main roof ridge follows X; side gables included with roof for camera culling.
 for(const s of [-1,1]){
  for(let i=0;i<12;i++){
   const x=-3.03+i*6.06/12,end=x+6.06/12-.003;
   slab([x,0,4.04],[end,0,4.04],[end,s*2.13,2.76],[x,s*2.13,2.76],.12,varied(p.roof,i));
  }
  box(-3.03,3.03,s*2.13-.045,s*2.13+.045,2.65,2.79,p.trim);
  const x=s*2.82;tri([x,-1.91,2.81],[x,1.91,2.81],[x,0,3.98],p.wall);
 }
 box(-3.06,3.06,-.065,.065,3.98,4.09,p.roof);
 // Porch shed roof.
 for(let i=0;i<12;i++){
  const x=-3.03+i*6.06/12,e=x+6.06/12-.003;
  slab([x,1.88,2.85],[e,1.88,2.85],[e,3.51,2.46],[x,3.51,2.46],.095,varied(p.roof,i+3));
 }
 box(-3.03,3.03,3.47,3.54,2.35,2.47,p.trim);
 // Brick chimney on rear roof slope.
 for(let i=0;i<7;i++){const z=3.28+i*.15;box(1.65,2.12,-.97,-.55,z,z+.147,varied(brick,i));}
 box(1.58,2.19,-1.03,-.49,4.29,4.40,foundation);
 box(1.67,2.10,-.94,-.58,4.40,4.42,[.26,.25,.21]);
 return done();
}
export function farmhouseDoorMesh({finish='cream',open=0}={}){
 const p=palette(finish),{box,finish:done}=builder();
 if(!Number.isFinite(open))throw Error('Invalid door configuration');
 const t=Math.max(0,Math.min(1,open))*Math.PI*.53,c=Math.cos(t),s=Math.sin(t),hinge=-.48;
 // Raised panel door and small upper window.
 box(-.48,.48,1.915,1.985,.35,2.18,p.door);
 for(const z of [.52,1.09])box(-.32,.32,1.985,2.018,z,z+.38,p.door.map(v=>v*1.15));
 box(-.30,.30,1.985,2.025,1.62,2.02,p.trim);
 box(-.23,.23,2.025,2.044,1.69,1.95,glass);
 box(-.025,.025,2.044,2.060,1.69,1.95,p.trim);
 box(.33,.40,2.02,2.09,1.16,1.23,metal);
 const m=done();
 for(let i=0;i<m.data.length;i+=6){const x=m.data[i]-hinge,y=m.data[i+1]-1.95;m.data[i]=hinge+x*c-y*s;m.data[i+1]=1.95+x*s+y*c;}
 return m;
}
export function farmhouseMesh({finish='cream',open=0,roof=true}={}){
 const parts=[farmhouseShellMesh({finish}),farmhouseDoorMesh({finish,open})];if(roof)parts.push(farmhouseRoofMesh({finish}));
 const data=new Float32Array(parts.reduce((s,m)=>s+m.data.length,0));let i=0;for(const m of parts){data.set(m.data,i);i+=m.data.length;}return {data,triangles:data.length/18};
}
