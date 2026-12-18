// Original low-poly championship trophy and rustic podium. +Y front, Z up.
// Trophy emblem recorded from the EXACT shared scoreboard brand vector.
import {drawBrand,awardBrand} from '../scoreboard/scoreboard.js';
export const TROPHY_FINISHES={
 gold:{metal:[.91,.67,.22],light:[1,.83,.39],dark:[.66,.43,.14]},
 silver:{metal:[.67,.72,.74],light:[.90,.92,.91],dark:[.45,.49,.52]},
 bronze:{metal:[.69,.39,.19],light:[.91,.60,.31],dark:[.49,.27,.16]}
};
const TTAU=Math.PI*2,wood=[.42,.26,.15],woodLight=[.61,.40,.23],plaque=[.88,.73,.38],ink=[.31,.21,.10];
const tsub=(a,b)=>a.map((x,i)=>x-b[i]),tunit=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l);};
const tcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ttone=(c,f)=>c.map(v=>Math.min(1,v*f));
function trophyBuilder(){
 const data=[];
 function tri(a,b,c,col){const n=tunit(tcross(tsub(b,a),tsub(c,a))),shade=.74+.26*Math.max(0,-.43*n[0]+.52*n[1]+.74*n[2]);for(const p of [a,b,c])data.push(...p,...ttone(col,shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];for(const q of [[d,c,b,a],[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h],[e,f,g,h]])quad(...q,col);}
 function lathe(rings,col,n=20,reverse=false){
  const pt=(q,i)=>[q[0]*Math.cos(i*TTAU/n),q[0]*Math.sin(i*TTAU/n),q[1]];
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
   const q=[pt(rings[j],i),pt(rings[j],i+1),pt(rings[j+1],i+1),pt(rings[j+1],i)];const c=ttone(col,.94+.06*Math.cos(i*TTAU/n+.3));reverse?quad(q[3],q[2],q[1],q[0],c):quad(...q,c);}
 }
 // Tube with a consistent side axis; used for handles and raised brand strokes.
 function tube(points,r,col,n=8){
  const rings=points.map((p,i)=>{const axis=tunit(tsub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)])),u=tunit(tcross(axis,[0,1,0])),v=tcross(axis,u);
   return Array.from({length:n},(_,j)=>p.map((x,k)=>x+r*(u[k]*Math.cos(j*TTAU/n)+v[k]*Math.sin(j*TTAU/n))));});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){let k=(j+1)%n;quad(rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j],col);}
  for(let j=0;j<n;j++){let k=(j+1)%n;tri(points[0],rings[0][k],rings[0][j],col);tri(points.at(-1),rings.at(-1)[j],rings.at(-1)[k],col);}
 }
 return {tri,quad,box,lathe,tube,data};
}
function brandPaths(brand){
 const paths=[];let current=[];const ctx={save(){},restore(){},translate(){},scale(){},beginPath(){},stroke(){},moveTo(x,y){current=[[x,y]];paths.push(current);},lineTo(x,y){current.push([x,y]);},quadraticCurveTo(cx,cy,x,y){const a=current.at(-1);for(let i=1;i<=6;i++){let t=i/6,u=1-t;current.push([u*u*a[0]+2*u*t*cx+t*t*x,u*u*a[1]+2*u*t*cy+t*t*y]);}}};
 drawBrand(ctx,brand,0,0,100);
 return paths;
}
export function trophyMesh({identity=null,finish='gold'}={}){
 const p=TROPHY_FINISHES[finish];if(!p)throw Error('Unknown trophy finish');
 const b=trophyBuilder(),{box,lathe,tube}=b;
 // Dark wooden plinth, chamfered trim, solid brass front badge.
 box(-.40,.40,-.31,.31,0,.075,wood);
 box(-.36,.36,-.28,.28,.075,.28,woodLight);
 box(-.40,.40,-.31,.31,.28,.34,wood);
 box(-.285,.285,.281,.302,.093,.263,p.dark);
 box(-.267,.267,.302,.314,.106,.25,plaque);
 if(identity){
  const col=typeof identity.color==='string'&&/^#[0-9a-f]{6}$/i.test(identity.color)?[1,3,5].map(i=>parseInt(identity.color.slice(i,i+2),16)/255):p.metal;
  box(-.267,.267,.314,.321,.106,.119,col);
  // The recessed dark mark is modeled, not a texture, so it stays visible offline.
  const paths=brandPaths(identity.brand);
  for(const path of paths){const pts=path.map(([x,y])=>[(50-x)*.0020,.318,.184+(50-y)*.00162]);tube(pts,.0067,ink,6);}
 }
 // Pedestal cup: separate outer and inner rings form a true hollow bowl.
 lathe([[0,.34],[.27,.34],[.29,.39],[.25,.44],[.16,.48],[.13,.53]],p.metal);
 lathe([[.13,.53],[.10,.61],[.10,.72],[.15,.79],[.19,.80]],p.dark);
 lathe([[.18,.78],[.22,.83],[.29,.92],[.36,1.04],[.41,1.18],[.44,1.35],[.45,1.40]],p.metal);
 lathe([[.449,1.367],[.472,1.38],[.472,1.42],[.447,1.445],[.416,1.43],[.414,1.40]],p.light);
 lathe([[.414,1.40],[.39,1.23],[.33,1.05],[.20,.91],[.05,.855],[0,.85]],p.dark);
 // Two sweeping handles with a raised ornamental collar.
 for(const sign of [-1,1]){
  const pts=[];for(let i=0;i<=16;i++){const t=i/16,a=t*Math.PI;pts.push([sign*(.39+.29*Math.sin(a)-.12*t),0,1.30-.40*t]);}
  tube(pts,.046,p.metal,8);
  const collar=[[sign*.405,-.008,1.31],[sign*.46,-.008,1.31]];tube(collar,.054,p.light,8);
 }
 return {data:new Float32Array(b.data),triangles:b.data.length/18,brand:identity?.brand??null,team:identity?.id??null,height:1.445};
}
// Returns null on ties or incomplete matches; no invented winner.
export function trophyForMatch(state,options={}){const identity=awardBrand(state);return identity?trophyMesh({...options,identity}):null;}
export const PODIUM_SLOTS=[{rank:1,x:0,z:.78},{rank:2,x:1.66,z:.52},{rank:3,x:-1.66,z:.32}];
export function podiumMesh(){
 const b=trophyBuilder(),{box}=b;
 // Wooden stage planks with a subtle brass numeral on each front.
 for(const {rank,x,z} of PODIUM_SLOTS){
  const min=x-.79,max=x+.79;
  box(min,max,-.99,.99,0,z-.065,wood);
  for(let i=0;i<6;i++){let yy=-.99+i*.33;box(min-.025,max+.025,yy,yy+.323,z-.065,z,ttone(woodLight,.92+.09*Math.sin(i*3.6+rank)));}
  box(min-.015,max+.015,.982,1.015,.055,.115,woodLight);
  box(min-.015,max+.015,.982,1.015,z-.13,z-.065,woodLight);
  box(min+.05,min+.13,1.004,1.025,.115,z-.13,woodLight);box(max-.13,max-.05,1.004,1.025,.115,z-.13,woodLight);
  const h=Math.min(z*.40,.21),mid=z*.54;for(let k=0;k<rank;k++){const a=x+(k-(rank-1)/2)*.085;box(a-.023,a+.023,1.024,1.039,mid-h/2,mid+h/2,plaque);}
 }
 return {data:new Float32Array(b.data),triangles:b.data.length/18,slots:PODIUM_SLOTS.map(v=>({...v}))};
}
