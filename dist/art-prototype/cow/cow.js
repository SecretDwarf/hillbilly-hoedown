// Original low-poly dairy cow. Existing finale dimensions, Z up, +Y forward.
// Shared triangle position/color layout for Hillbilly Hoedown's WebGL renderer.
export const COW_COLORS={
 holstein:{body:[.96,.93,.85],patch:[.19,.20,.19],muzzle:[.88,.56,.53],hoof:[.28,.25,.23]},
 jersey:{body:[.72,.49,.29],patch:[.48,.32,.21],muzzle:[.59,.39,.35],hoof:[.28,.23,.18]},
 red:{body:[.89,.85,.75],patch:[.64,.33,.19],muzzle:[.86,.55,.49],hoof:[.39,.28,.21]}
};
export const COW_ACTIONS=['idle','walk','graze','charge','tip'];
export function cowMesh(color='holstein',action='idle',phase=0){
 if(!COW_COLORS[color]||!COW_ACTIONS.includes(action))throw Error('Invalid cow variation');
 const p=COW_COLORS[color],horn=[.88,.77,.53],innerEar=[.82,.51,.47],eye=[.14,.105,.09],glint=[1,.96,.85],udder=[.92,.62,.59];
 const parts={body:[],head:[],tail:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
 function triangle(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n)||1,shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=12,rows=6,texture='',power=1){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n,f=u=>Math.sign(u)*Math.abs(u)**power;return [x+rx*s*f(Math.cos(t)),y+ry*s*f(Math.sin(t)),z+rz*h]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];
   const [mx,my,mz]=a.map((v,q)=>(v+b[q]+c[q]+d[q])/4);
   let patch=false;
   if(texture==='body')patch=((mx>.04&&((my+.27)/.22)**2+((mz-.59)/.19)**2<1)||mx<-.09&&((my-.13)/.24)**2+((mz-.59)/.21)**2<1||my>.22&&mz>.73);
   if(texture==='head')patch=(mx>.025&&mz>.76&&my<.58)||(mx<-.04&&my<.44&&mz>.68);
   const ink=patch?p.patch:col;if(i>0)triangle(a,b,c,ink);if(i<rows-1)triangle(b,d,c,ink);
  }
 }
 function sweep(points,col,n=8){
  const rows=points.map(([x,y,z,r],i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const t=b.slice(0,3).map((v,j)=>v-a[j]),l=Math.hypot(...t)||1;const d=t.map(v=>v/l);
   const ref=Math.abs(d[2])>.88?[1,0,0]:[0,0,1];
   const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   const u=cross(d,ref),ul=Math.hypot(...u)||1,ux=u.map(v=>v/ul),v=cross(d,ux);
   return Array.from({length:n},(_,j)=>{const a=2*Math.PI*j/n;return [x,y,z].map((q,k)=>q+r*(ux[k]*Math.cos(a)+v[k]*Math.sin(a)))});
  });
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];triangle(a,b,c,col);triangle(b,d,c,col);
  }
 }
 // Barrel-shaped body. Broad shoulders and smaller hindquarters.
 oval(0,-.04,.595,.302,.495,.281,p.body,18,8,'body',.64);

 // Udder and four small teats for the dairy minigames.
 oval(0,-.24,.331,.136,.163,.091,udder,12,5);
 for(const side of [-1,1])for(const y of [-.30,-.19])oval(side*.065,y,.260,.026,.029,.052,udder,8,4);
 // Articulated broad head and muzzle.
 part='head';
 oval(0,.355,.647,.195,.218,.218,p.body,12,6,'body',.80);
 oval(0,.547,.743,.198,.218,.191,p.body,14,7,'head',.82);
 oval(0,.704,.657,.192,.132,.111,p.muzzle,14,6,'',.70);
 for(const side of [-1,1]){
  oval(side*.075,.814,.676,.033,.014,.023,[.48,.28,.28],8,4);
  oval(side*.154,.643,.795,.026,.020,.035,eye,10,5);
  oval(side*.160,.657,.807,.007,.006,.009,glint,6,3);
  // Wide ears with subtle inset. Small horns are rounded, not sharp.
  oval(side*.218,.477,.845,.102,.050,.060,p.body,10,5);
  oval(side*.236,.514,.850,.065,.016,.036,innerEar,10,4);
  sweep([[side*.103,.464,.873,.043],[side*.136,.465,.925,.037],[side*.162,.478,.962,.027],[side*.161,.492,.980,.013]],horn,8);
 }
 // Strong short legs and broad hooves; four separate animated joints.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.173,y=front?.30:-.32;
  oval(x,y,.300,.078,.095,.200,front?p.body:p.patch,10,6);
  oval(x,y,.143,.064,.073,.111,p.body,10,5);
  oval(x,y+.018,.05,.080,.087,.05,p.hoof,10,5,'',.75);
  oval(x,y+.098,.048,.008,.006,.026,[.17,.14,.13],6,3);
 }
 // Tail falls naturally from the rump, ending in a dark tuft.
 part='tail';
 sweep([[0,-.459,.687,.028],[0,-.531,.571,.027],[.019,-.548,.446,.023],[.033,-.533,.302,.019]],p.body,8);
 oval(.033,-.53,.266,.046,.039,.078,p.patch,10,5);
 // Deterministic motion poses. Grazing and charging tilt the head at its neck
 // joint; tipping rolls the complete model and retains a ground contact plane.
 const walking=action==='walk'||action==='charge',charging=action==='charge',graze=action==='graze',tip=action==='tip';
 const wave=Math.sin(phase),bend=graze?1.27*Math.pow(Math.max(0,wave),1.35):charging?.32:0,bob=walking?.012*Math.abs(wave):.003*Math.sin(phase);
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 const roll=tip?(Math.PI/2)*(.5-.5*Math.cos(phase)):0;
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='head'){[y,z]=turn(y-.30,z-.64,-bend);y+=.30;z+=.64-(graze?.032*Math.pow(Math.max(0,wave),1.35):0);}
  if(name==='tail')x+=.07*Math.sin(phase)*(1-z);
  if(name.length===2&&walking){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.30:-.32;
   [y,z]=turn(y-pivot,z-.43,(front?1:-1)*side*wave*(charging?.44:.28));y+=pivot;z+=.43;
  }
  z+=bob;
  if(tip){[x,z]=turn(x,z-.50,-roll);z+=.50;}
  minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 if(minZ<0||tip)for(let i=2;i<out.length;i+=6)out[i]-=minZ;
 return {data:new Float32Array(out),triangles:out.length/18};
}
