// Buck the Hay: visual cues only. Coordinates are local, +Z up.
// These meshes have no scoring, timing, hit detection, or player ownership.
export const RELAY_CUE_LABELS=Object.freeze({
 incoming:'Incoming bale · double chevrons',
 catch:'Guided catch zone · ring and crosshair',
 slot:'Next open stack slot · four corner brackets',
 swap:'Role swap · opposing arrows',
});
const INK=[.15,.19,.17],CREAM=[1,.97,.82],AMBER=[1,.69,.20],TEAL=[.14,.81,.78],BLUE=[.38,.70,1],LILAC=[.80,.65,1];
function painter(){
 const data=[];
 function tri(a,b,c,color){for(const p of [a,b,c])data.push(...p,...color);}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
 function strip(a,b,width,color,z){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
  if(!l)return;
  const ox=-dy/l*width/2,oy=dx/l*width/2;
  quad([a[0]+ox,a[1]+oy,z],[a[0]-ox,a[1]-oy,z],[b[0]-ox,b[1]-oy,z],[b[0]+ox,b[1]+oy,z],color);
 }
 function line(a,b,width,color){strip(a,b,width+.055,INK,.012);strip(a,b,width,color,.019);}
 function arrow(a,b,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
  const p=[b[0]-ux*.21,b[1]-uy*.21];
  line(a,b,.083,color);
  line([p[0]-uy*.16,p[1]+ux*.16],b,.083,color);
  line([p[0]+uy*.16,p[1]-ux*.16],b,.083,color);
 }
 function ring(r,width,color,z){
  for(let i=0;i<32;i++){
   const p=(j,rad)=>[rad*Math.cos(j*Math.PI/16),rad*Math.sin(j*Math.PI/16),z];
   quad(p(i,r-width/2),p(i,r+width/2),p(i+1,r+width/2),p(i+1,r-width/2),color);
  }
 }
 function tile(w,h){quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],INK);}
 return {data,strip,line,arrow,ring,tile};
}
// Open shapes preserve underlying art; thick dark keylines and unique silhouettes
// distinguish each cue even without color. Swap/incoming can also be screen-facing.
export function relayCueMesh(kind){
 const p=painter();
 switch(kind){
  case 'incoming':
   // Paired downward chevrons on a dark, compact plate.
   p.tile(.68,.72);
   for(const y of [.13,-.18]){
    p.line([-.24,y+.12],[0,y-.10],.095,AMBER);
    p.line([0,y-.10],[.24,y+.12],.095,AMBER);
   }
   break;
  case 'catch':
   p.ring(.63,.145,INK,.012);p.ring(.63,.083,TEAL,.020);
   p.ring(.25,.10,INK,.012);p.ring(.25,.05,CREAM,.020);
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2,u=[Math.cos(a),Math.sin(a)];
    p.line(u.map(v=>v*.34),u.map(v=>v*.51),.075,CREAM);
   }
   break;
  case 'slot':
   // The existing rectangular bale is 1.04 × .63; leave room around it.
   for(const sx of [-1,1])for(const sy of [-1,1]){
    const c=[sx*.55,sy*.33];
    p.line(c,[sx*.31,sy*.33],.075,BLUE);
    p.line(c,[sx*.55,sy*.11],.075,BLUE);
   }
   break;
  case 'swap':
   p.tile(.94,.74);
   p.arrow([-.31,.16],[.31,.16],LILAC);
   p.arrow([.31,-.16],[-.31,-.16],CREAM);
   break;
  default:throw new RangeError('Invalid relay cue');
 }
 return {data:new Float32Array(p.data),triangles:p.data.length/18};
}
