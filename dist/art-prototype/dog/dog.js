// Original low-poly farm dog. Existing herding-dog scale, +Y forward, Z up.
export const DOG_COLORS={
 collie:{body:[.24,.23,.21],face:[.94,.90,.77],ear:[.20,.19,.18],patch:[.94,.90,.77],hoof:[.35,.31,.27]},
 brown:{body:[.52,.33,.19],face:[.93,.83,.63],ear:[.34,.22,.14],patch:[.91,.81,.62],hoof:[.42,.27,.17]},
 golden:{body:[.83,.60,.33],face:[.95,.79,.53],ear:[.66,.42,.23],patch:[.95,.82,.60],hoof:[.74,.49,.26]}
};
export const DOG_ACTIONS=['idle','walk','run','sit','bark'];
export function dogMesh(color='collie',action='idle',phase=0){
 if(!DOG_COLORS[color]||!DOG_ACTIONS.includes(action))throw Error('Invalid dog variation');
 const p=DOG_COLORS[color],eye=[.11,.09,.08],glint=[1,.96,.86],nose=[.16,.12,.10],inner=[.67,.42,.40],tongue=[.87,.37,.40],collar=[.73,.24,.20],tag=[.95,.71,.27];
 const parts={body:[],head:[],jaw:[],tail:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=10,rows=5,power=1){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n,f=u=>Math.sign(u)*Math.abs(u)**power;return [x+rx*s*f(Math.cos(t)),y+ry*s*f(Math.sin(t)),z+rz*h]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];if(i>0)tri(a,b,c,col);if(i<rows-1)tri(b,d,c,col);
  }
 }
 function tube(points,col,n=8){
  const rows=points.map(([x,y,z,r],i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dy,dz)||1;
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n;return [x+r*Math.cos(t),y+r*(-dz/l)*Math.sin(t),z+r*(dy/l)*Math.sin(t)]});
  });
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];tri(a,b,c,col);tri(b,d,c,col);
  }
 }
 // Long athletic body, contrasting chest bib and broad shoulders.
 oval(0,-.025,.329,.153,.270,.143,p.body,14,6,.86);
 oval(0,.155,.355,.134,.140,.157,p.patch,12,6,.85);
 // Friendlier collie/hound head; muzzle and jaw separate for a bark.
 part='head';
 oval(0,.228,.445,.126,.128,.126,p.body,12,6,.86);
 oval(0,.321,.397,.090,.100,.065,p.face,12,6,.88);
 oval(0,.409,.415,.057,.035,.034,nose,10,5,.75);
 if(color==='collie')oval(0,.308,.490,.035,.047,.061,p.face,10,5);
 for(const side of [-1,1]){
  oval(side*.071,.325,.470,.033,.021,.038,p.face,10,5);
  oval(side*.077,.344,.469,.019,.010,.024,eye,8,4);
  oval(side*.073,.352,.477,.006,.004,.007,glint,6,3);
  // Drooped, softly triangular ears on each side of the head.
  oval(side*.111,.182,.453,.053,.074,.106,p.ear,10,5,.72);
  oval(side*.128,.230,.440,.029,.016,.069,inner,8,4);
 }
 part='jaw';oval(0,.332,.365,.075,.082,.031,p.face,10,5,.76);
 oval(0,.367,.378,.041,.046,.007,tongue,10,3);
 part='body';
 oval(0,.136,.365,.139,.048,.112,collar,12,5);
 oval(0,.184,.282,.033,.019,.035,tag,10,4);
 // Separate feet, with dark coat above contrasting sock markings.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.091,y=front?.128:-.197;
  oval(x,y,.184,.047,.055,.148,p.body,10,5);
  oval(x,y+.009,.091,.038,.046,.065,p.patch,10,4);
  oval(x,y+.027,.033,.052,.074,.034,p.patch,10,4,.76);
 }
 // Curved tail, with a cream tip to read clearly during the wag.
 part='tail';
 tube([[0,-.256,.379,.055],[0,-.338,.408,.047],[0,-.412,.454,.036],[0,-.485,.495,.025]],p.body,8);
 tube([[0,-.485,.495,.025],[0,-.524,.512,.018],[0,-.545,.518,.003]],p.patch,8);
 const move=action==='walk'||action==='run',run=action==='run',sit=action==='sit',bark=action==='bark';
 const wave=Math.sin(phase),barkAmt=bark?Math.pow(Math.max(0,wave),.72):0,bob=move?.013*Math.abs(wave):.003*wave;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='jaw'){[y,z]=turn(y-.27,z-.383,-.52*barkAmt);y+=.27;z+=.383;}
  if(name==='head'||name==='jaw'){z+=.018*barkAmt;y+=move?.014*wave:0;}
  if(name==='tail'){const w=Math.max(0,Math.min(1,(-y-.255)/.29));x+=wave*.095*w;z-=sit?.15*w:0;}
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.128:-.197;
   if(move){[y,z]=turn(y-pivot,z-.292,(front?1:-1)*side*wave*(run?.68:.37));y+=pivot;z+=.292;}
   if(sit&&!front){[y,z]=turn(y-pivot,z-.24,.72);y+=pivot+.075;z+=.24-.053;}
  }else if(sit){const w=Math.max(0,Math.min(1,(-y+.11)/.36));z-=.145*w;}
  z+=bob;minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 if(minZ<0)for(let i=2;i<out.length;i+=6)out[i]-=minZ;
 return {data:new Float32Array(out),triangles:out.length/18};
}
