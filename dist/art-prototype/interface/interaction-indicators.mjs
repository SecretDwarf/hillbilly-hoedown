// Presentation contract only. Use caller-provided action, eligibility, progress,
// and target. No pickup, repair, harvest, cooperation or networking behavior.
const action=(label,target)=>Object.freeze({label,target});
export const INTERACTION_ACTIONS=Object.freeze({
 pickup:action('Pick up','Crate'),
 drop:action('Set down','Crate'),
 use:action('Use','Barrel'),
 repair:action('Repair','Mailbox'),
 harvest:action('Harvest','Corn'),
 cooperate:action('Help','Teammate'),
});
export const INTERACTION_STATES=Object.freeze({
 available:'Available',blocked:'Unavailable',working:'In progress',waiting:'Waiting for teammate',complete:'Complete',
});
export function interactionCue(snapshot){
 if(!snapshot||snapshot.hidden||snapshot.paused||!Object.hasOwn(INTERACTION_ACTIONS,snapshot.action)||!Object.hasOwn(INTERACTION_STATES,snapshot.status))return null;
 const spec=INTERACTION_ACTIONS[snapshot.action],status=snapshot.status;
 const target=typeof snapshot.target==='string'&&snapshot.target.trim()?snapshot.target.trim():spec.target;
 const reason=status==='blocked'&&typeof snapshot.reason==='string'&&snapshot.reason.trim()?snapshot.reason.trim():INTERACTION_STATES[status];
 const progress=status==='working'&&Number.isFinite(snapshot.progress)&&snapshot.progress>=0&&snapshot.progress<=1?snapshot.progress:null;
 const input=status==='available'?(snapshot.input==='keyboard'?'E':snapshot.input==='touch'?'USE':null):null;
 return {action:snapshot.action,label:spec.label,target,status,reason,progress,input};
}
const path=(ctx,points,close=false)=>{
 ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);if(close)ctx.closePath();ctx.stroke();
};
const circle=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();};
const box=(ctx,x,y,w,h)=>path(ctx,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],true);
// Original low-detail pictograms in a shared 24×24 coordinate space.
export function drawInteractionGlyph(ctx,id,x,y,size,ink='#fff6df'){
 if(!Object.hasOwn(INTERACTION_ACTIONS,id)||!Number.isFinite(size)||size<=0)throw new RangeError('Invalid interaction glyph');
 ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
 ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';
 switch(id){
  case 'pickup':
   box(ctx,6,15,12,6);path(ctx,[[12,13],[12,3]]);path(ctx,[[7,8],[12,3],[17,8]]);break;
  case 'drop':
   box(ctx,6,15,12,6);path(ctx,[[12,3],[12,13]]);path(ctx,[[7,8],[12,13],[17,8]]);break;
  case 'use':
   // Index finger and tap rays.
   path(ctx,[[9,20],[6,15],[6,12],[8,11],[10,14],[10,5],[13,5],[13,12],[16,11],[19,13],[18,20],[9,20]]);
   path(ctx,[[4,5],[6,7]]);path(ctx,[[17,5],[15,7]]);break;
  case 'repair':
   path(ctx,[[4,7],[8,3],[15,3],[19,7],[15,11],[11,7],[7,11],[4,7]],true);
   path(ctx,[[12,9],[21,18],[18,21],[9,12]],true);break;
  case 'harvest':
   path(ctx,[[12,21],[12,3]]);
   for(const [a,b] of [[5,7],[8,10],[11,13],[14,16]]){
    path(ctx,[[12,b],[6,a],[7,b+1],[12,b+2]]);
    path(ctx,[[12,b],[18,a],[17,b+1],[12,b+2]]);
   }break;
  case 'cooperate':
   circle(ctx,7,6,3);circle(ctx,17,6,3);
   path(ctx,[[2,15],[2,12],[6,10],[9,12],[12,15],[15,12],[18,10],[22,12],[22,15]]);
   path(ctx,[[4,20],[4,16],[9,16],[12,18],[15,16],[20,16],[20,20]]);break;
 }
 ctx.restore();
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const len=Math.hypot(...v);return len>1e-8?v.map(x=>x/len):null;};
// Same perspective and basis as movement/scene.js. Returns CSS-pixel position
// only for on-screen anchors ahead of the camera. Not an occlusion test.
export function projectInteractionAnchor(point,{eye,target,zoom,width,height}){
 if(![width,height,zoom].every(v=>Number.isFinite(v)&&v>0)||![point,eye,target].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))return null;
 const ahead=unit(sub(target,eye));if(!ahead)return null;
 const right=unit(cross(ahead,[0,0,1]));if(!right)return null;
 const up=cross(right,ahead),delta=sub(point,eye),depth=dot(delta,ahead);
 if(depth<=.051||depth>=142)return null;
 const aspect=width/height,nx=dot(delta,right)*zoom/Math.max(1,aspect)/depth,ny=dot(delta,up)*zoom*Math.min(1,aspect)/depth;
 if(Math.abs(nx)>1||Math.abs(ny)>1)return null;
 return {x:(nx+1)*width/2,y:(1-ny)*height/2};
}
// Static sample fixtures, not live interaction state.
export function interactionArtSnapshot(action,status,input){
 const reasons={pickup:'Hands full',drop:'No space here',use:'Tool needed',repair:'Missing parts',harvest:'Not ripe',cooperate:'Teammate busy'};
 return {action,status,input,reason:reasons[action],progress:.55};
}
