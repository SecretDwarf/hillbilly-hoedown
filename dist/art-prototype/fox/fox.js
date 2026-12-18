// Original low-poly fox. Shared +Y-forward, Z-up mesh format.
export const FOX_COLORS={
 red:{body:[.83,.38,.16],face:[.96,.89,.76],ear:[.50,.23,.13],leg:[.30,.21,.17],tip:[.95,.88,.75]},
 silver:{body:[.39,.41,.40],face:[.83,.83,.76],ear:[.23,.25,.25],leg:[.20,.21,.21],tip:[.85,.85,.76]},
 arctic:{body:[.94,.94,.88],face:[.99,.97,.91],ear:[.67,.68,.67],leg:[.76,.77,.73],tip:[.99,.97,.91]}
};
export const FOX_ACTIONS=['idle','walk','run','sneak','pounce'];
export function foxMesh(color='red',action='idle',phase=0){
 if(!FOX_COLORS[color]||!FOX_ACTIONS.includes(action))throw Error('Invalid fox variation');
 const p=FOX_COLORS[color],eye=[.14,.10,.07],iris=[.94,.73,.29],glint=[1,.96,.86],nose=[.18,.13,.11],inner=[.76,.45,.40];
 const parts={body:[],head:[],tail:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.79+.21*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=10,rows=5,power=1){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n,f=u=>Math.sign(u)*Math.abs(u)**power;return [x+rx*s*f(Math.cos(t)),y+ry*s*f(Math.sin(t)),z+rz*h]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];
   if(i>0)tri(a,b,c,col);if(i<rows-1)tri(b,d,c,col);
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
 // Agile body with broad but low shoulders and a cream chest.
 oval(0,-.04,.275,.130,.244,.119,p.body,14,6,.90);
 oval(0,.132,.286,.112,.144,.130,p.face,12,6,.82);
 // Fox's wedge-shaped head, elongated cream jaw and small nose.
 part='head';
 oval(0,.236,.359,.119,.121,.113,p.body,12,6,.80);
 oval(0,.328,.327,.091,.128,.064,p.face,12,6,.85);
 oval(0,.408,.348,.052,.057,.037,p.body,10,5);
 oval(0,.451,.353,.041,.025,.025,nose,10,4);
 for(const side of [-1,1]){
  oval(side*.086,.300,.379,.025,.027,.028,p.face,10,5);
  oval(side*.098,.320,.382,.017,.013,.020,iris,8,4);
  oval(side*.102,.331,.383,.009,.006,.016,eye,8,4);
  oval(side*.100,.336,.389,.004,.003,.005,glint,6,3);
  // Triangular ears are visibly different from the dog's floppy ears.
  const a=[side*.046,.221,.429],b=[side*.138,.210,.407],c=[side*.120,.187,.578];
  const d=[side*.044,.272,.433],e=[side*.142,.259,.413],f=[side*.119,.233,.566];
  tri(a,c,b,p.ear);tri(d,e,f,p.body);tri(a,b,e,p.ear);tri(a,e,d,p.ear);tri(b,c,f,p.ear);tri(b,f,e,p.ear);tri(c,a,d,p.ear);tri(c,d,f,p.ear);
  tri([side*.061,.275,.442],[side*.126,.263,.430],[side*.116,.237,.546],inner);
 }
 // Thin black stockings with simple solid paws.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.083,y=front?.119:-.193;
  oval(x,y,.145,.044,.052,.119,p.body,10,5);
  oval(x,y+.010,.079,.032,.042,.071,p.leg,10,4);
  oval(x,y+.026,.030,.046,.067,.031,p.leg,10,4,.78);
 }
 // Thick tapered brush tail, creamy tip, curved from the rump.
 part='tail';
 tube([[0,-.247,.309,.063],[0,-.330,.330,.082],[0,-.423,.361,.099],[0,-.514,.374,.091],[0,-.593,.362,.068]],p.body,10);
 tube([[0,-.593,.362,.068],[0,-.661,.334,.049],[0,-.718,.306,.003]],p.tip,10);
 const move=action==='walk'||action==='run'||action==='sneak',run=action==='run',sneak=action==='sneak',pounce=action==='pounce';
 const wave=Math.sin(phase),jump=pounce?.20*Math.pow(Math.max(0,wave),1.4):0,bob=move&&!sneak?.011*Math.abs(wave):.003*wave;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='tail'){const f=Math.max(0,Math.min(1,(-y-.247)/.47));x+=wave*.055*f;z-=sneak?.05*f:0;}
  if(name==='head'&&sneak)y+=.025;
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.119:-.193;
   const swing=move?(front?1:-1)*side*wave*(run?.67:sneak?.23:.34):pounce?(front?-.63:.55)*Math.max(0,wave):0;
   [y,z]=turn(y-pivot,z-.22,swing);y+=pivot;z+=.22;
  }
  if(sneak)z*=.73;
  z+=bob;minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 for(let i=2;i<out.length;i+=6)out[i]+=Math.max(0,-minZ)+jump;
 return {data:new Float32Array(out),triangles:out.length/18};
}
