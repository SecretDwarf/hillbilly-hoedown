// Surface-conforming team marks, sourced from the shared scoreboard vector.
// These simulate engraved/burned-in marks using dark and bevel-colored surface ribbons.
import {drawBrand} from '../scoreboard/scoreboard.js';
export function brandPaths(brand){
 const paths=[];let current=[];const ctx={save(){},restore(){},translate(){},scale(){},beginPath(){},stroke(){},moveTo(x,y){current=[[x,y]];paths.push(current);},lineTo(x,y){current.push([x,y]);},quadraticCurveTo(cx,cy,x,y){const a=current.at(-1);for(let i=1;i<=8;i++){let t=i/8,u=1-t;current.push([u*u*a[0]+2*u*t*cx+t*t*x,u*u*a[1]+2*u*t*cy+t*t*y]);}}};
 drawBrand(ctx,brand,0,0,100);return paths;
}
export function brandStampMesh({brand,surface,ink=[.27,.17,.10],bevel=null,width=6.5}={}){
 if(typeof surface!=='function'||!Number.isFinite(width)||width<=0)throw Error('Invalid stamp surface');
 const data=[],paths=brandPaths(brand);
 function tri(a,b,c,col,lift){for(const p of [a,b,c]){const q=surface(p[0],p[1],lift);if(q.length!==3||!q.every(Number.isFinite))throw Error('Invalid surface coordinates');data.push(...q,...col);}}
 function stroke(col,r,dx,dy,lift=0){
  for(const path of paths){
   for(let i=0;i<path.length-1;i++){
    const a=path[i],b=path[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;
    const n=[-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r],steps=Math.max(1,Math.ceil(d/2.5));
    for(let k=0;k<steps;k++){
     const pt=(t,s)=>[a[0]+(b[0]-a[0])*t+n[0]*s+dx,a[1]+(b[1]-a[1])*t+n[1]*s+dy],q=[pt(k/steps,1),pt((k+1)/steps,1),pt((k+1)/steps,-1),pt(k/steps,-1)];tri(q[0],q[1],q[2],col,lift);tri(q[0],q[2],q[3],col,lift);
    }
   }
   for(const p of path)for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4;tri([p[0]+dx,p[1]+dy],[p[0]+dx+r*Math.cos(a),p[1]+dy+r*Math.sin(a)],[p[0]+dx+r*Math.cos(b),p[1]+dy+r*Math.sin(b)],col,lift);}
  }
 }
 // Small light edge makes the dark groove read as an engraving.
 if(bevel)stroke(bevel,width*.58,1.0,1.0);
 stroke(ink,width*.5,0,0,bevel?.002:0);
 return {data:new Float32Array(data),triangles:data.length/18,brand};
}
// Map front-facing brand coordinates onto a faceted turned surface, not a floating plane.
export function curvedBrandSurface({rings,zCenter,zScale,angleScale,offset=.003,segments=20}){
 function radius(z){for(let i=1;i<rings.length;i++)if(z<=rings[i][1]){const [a,az]=rings[i-1],[b,bz]=rings[i];const t=Math.max(0,Math.min(1,(z-az)/(bz-az)));return a+(b-a)*t;}return rings.at(-1)[0];}
 return (u,v,lift=0)=>{const z=zCenter+(50-v)*zScale,theta=Math.PI/2+(u-50)*angleScale,step=2*Math.PI/segments,mid=(Math.floor(theta/step)+.5)*step,r=radius(z)*Math.cos(step/2)/Math.cos(theta-mid)+offset+lift;return [r*Math.cos(theta),r*Math.sin(theta),z];};
}
export function mergeBrandMesh(base,stamp,identity){const data=new Float32Array(base.data.length+stamp.data.length);data.set(base.data);data.set(stamp.data,base.data.length);return {data,triangles:data.length/18,brand:identity.brand,team:identity.id};}
