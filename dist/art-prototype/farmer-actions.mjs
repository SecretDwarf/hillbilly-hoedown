// Reusable visual-only upper-body action clips for the authored farmer mesh.
// No root motion, scoring, action permissions, collision or interaction timing.
const zero=[0,0,0];
// Arm values: shoulder pitch forward, elbow flex, outward spread (radians).
const frame=(t,left,right=left)=>Object.freeze({t,left:Object.freeze([...left]),right:Object.freeze([...right])});
const clip=(duration,frames,holds=false)=>Object.freeze({duration,frames:Object.freeze(frames),holds});
export const FARMER_ACTIONS=Object.freeze({
 ready:clip(.4,[frame(0,zero),frame(1,[.12,.30,.16])],true),
 reach:clip(1.1,[frame(0,zero),frame(.36,[.10,.22,.12],[1.03,.18,.14]),frame(.61,[.10,.22,.12],[1.07,.35,.10]),frame(1,zero)]),
 carry:clip(.5,[frame(0,zero),frame(1,[.42,1.10,.05])],true),
 push:clip(1.2,[frame(0,zero),frame(.27,[.75,.67,.10]),frame(.56,[1.26,.12,.12]),frame(.70,[1.22,.18,.12]),frame(1,zero)]),
 celebrate:clip(1.5,[frame(0,zero),frame(.34,[2.70,.16,.48]),frame(.55,[2.43,.45,.55],[2.70,.16,.42]),frame(.70,[2.70,.16,.42],[2.43,.45,.55]),frame(1,zero)]),
});
const clamp01=n=>Math.max(0,Math.min(1,n));
export function sampleFarmerAction(name,seconds){
 if(!Object.hasOwn(FARMER_ACTIONS,name)||!Number.isFinite(seconds))throw new RangeError('Invalid farmer action or time');
 const clip=FARMER_ACTIONS[name],t=clamp01(seconds/clip.duration),frames=clip.frames;
 const next=frames.findIndex(f=>f.t>=t);
 if(next<=0)return {left:[...frames[0].left],right:[...frames[0].right]};
 const a=frames[next-1],b=frames[next],u=(t-a.t)/(b.t-a.t),s=u*u*(3-2*u);
 const mix=(x,y)=>x.map((v,i)=>v+(y[i]-v)*s);
 return {left:mix(a.left,b.left),right:mix(a.right,b.right)};
}
const rotateX=(p,o,c,s)=>{
 const y=p[1]-o[1],z=p[2]-o[2];
 p[1]=o[1]+y*c-z*s;p[2]=o[2]+y*s+z*c;
};
const rotateY=(p,o,c,s)=>{
 const x=p[0]-o[0],z=p[2]-o[2];
 p[0]=o[0]+x*c+z*s;p[2]=o[2]-x*s+z*c;
};
// Writes the posed XYZ/RGB stream into a reusable buffer; does not mutate the
// original farmer. For action clips, render without applying the wave shader
// on top. Existing idle, walk and wave remain available separately.
export function poseFarmerMesh(model,pose,target=new Float32Array(model.data.length)){
 if(!(target instanceof Float32Array)||target.length!==model.data.length||target.buffer===model.data.buffer||model.armSections?.length!==2)
  throw new RangeError('Farmer pose requires its original arm metadata and a separate matching buffer');
 for(const arm of ['left','right'])if(pose[arm]?.length!==3||!pose[arm].every(Number.isFinite))throw new RangeError('Invalid arm angles');
 target.set(model.data);
 const p=[0,0,0];
 for(const arm of model.armSections){
  const [pitch,elbow,spread]=pose[arm.side<0?'left':'right'];
  if(pitch===0&&elbow===0&&spread===0)continue;
  const pc=Math.cos(pitch),ps=Math.sin(pitch),ec=Math.cos(elbow),es=Math.sin(elbow),rc=Math.cos(-arm.side*spread),rs=Math.sin(-arm.side*spread);
  for(const [range,lower] of [[arm.upper,false],[arm.lower,true]]){
   for(let i=range[0]*6;i<range[1]*6;i+=6){
    p[0]=model.data[i];p[1]=model.data[i+1];p[2]=model.data[i+2];
    if(lower)rotateX(p,arm.elbow,ec,es);
    rotateY(p,arm.shoulder,rc,rs);
    rotateX(p,arm.shoulder,pc,ps);
    target[i]=p[0];target[i+1]=p[1];target[i+2]=p[2];
   }
  }
 }
 return target;
}
