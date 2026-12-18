// Original low-poly sheep for Hillbilly Hoedown: +Y forward, Z up.
export const SHEEP_COLORS={
 cream:{wool:[.96,.90,.76],face:[.42,.33,.27],ear:[.67,.43,.39],hoof:[.27,.20,.18]},
 charcoal:{wool:[.45,.43,.39],face:[.28,.24,.21],ear:[.53,.34,.33],hoof:[.20,.17,.15]},
 white:{wool:[.98,.96,.88],face:[.89,.82,.68],ear:[.78,.53,.47],hoof:[.42,.32,.26]}
};
export const SHEEP_ACTIONS=['idle','walk','run','graze','hop'];
export function sheepMesh(color='cream',action='idle',phase=0){
 if(!SHEEP_COLORS[color]||!SHEEP_ACTIONS.includes(action))throw Error('Invalid sheep variation');
 const p=SHEEP_COLORS[color],eye=[.14,.105,.09],glint=[1,.96,.85],parts={body:[],head:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
 function triangle(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n)||1,shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=10,rows=5,power=1){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n,f=u=>Math.sign(u)*Math.abs(u)**power;return [x+rx*s*f(Math.cos(t)),y+ry*s*f(Math.sin(t)),z+rz*h]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];
   if(i>0)triangle(a,b,c,col);if(i<rows-1)triangle(b,d,c,col);
  }
 }
 const tint=(c,f)=>c.map(x=>Math.min(1,x*f));
 // A single wool mass plus a handful of broad, connected rounded lobes.
 // Avoid individual curls, so a flock remains inexpensive to render.
 oval(0,-.065,.332,.253,.355,.224,p.wool,14,6,.84);
 for(const side of [-1,1]){
  for(const [y,z,rx,ry,rz] of [[-.245,.380,.115,.158,.150],[-.03,.384,.130,.172,.159],[.170,.375,.114,.144,.145]]){
   oval(side*.163,y,z,rx,ry,rz,tint(p.wool,.99),10,5);
  }
  oval(side*.104,-.182,.477,.141,.156,.113,p.wool,10,5);
  oval(side*.092,.061,.490,.142,.161,.106,p.wool,10,5);
 }
 oval(0,-.382,.340,.070,.082,.070,p.wool,10,5);
 // Head and its wool cap animate together at the neck.
 part='head';
 oval(0,.195,.367,.162,.184,.149,p.wool,12,6);
 oval(0,.312,.375,.132,.142,.135,p.face,12,6,.91);
 oval(0,.414,.334,.108,.096,.076,tint(p.face,.87),12,5,.79);
 oval(0,.309,.478,.139,.121,.081,p.wool,12,5,.82);
 for(const side of [-1,1]){
  oval(side*.080,.359,.472,.067,.066,.056,p.wool,10,4);
  oval(side*.155,.290,.413,.087,.042,.042,p.face,10,5);
  oval(side*.181,.319,.411,.056,.014,.025,p.ear,8,4);
  oval(side*.097,.398,.410,.020,.020,.026,eye,10,5);
  oval(side*.105,.410,.420,.006,.006,.007,glint,6,3);
  oval(side*.035,.503,.350,.012,.006,.010,eye,6,3);
 }
 oval(0,.499,.311,.026,.008,.010,eye,8,3);
 // Legs and hooves are independent for walking, running and hopping.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.13,y=front?.145:-.22;
  oval(x,y,.145,.052,.061,.132,p.face,10,5);
  oval(x,y+.013,.043,.060,.073,.043,p.hoof,10,4,.70);
 }
 const walk=action==='walk'||action==='run',run=action==='run',graze=action==='graze',hop=action==='hop';
 const wave=Math.sin(phase),bend=graze?1.02*Math.pow(Math.max(0,wave),1.3):0,launch=hop?.18*Math.pow(Math.max(0,wave),1.4):0,bob=walk?(run?.021:.012)*Math.abs(wave):.003*Math.sin(phase);
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='head'){[y,z]=turn(y-.135,z-.33,-bend);y+=.135;z+=.33-(graze?.025*Math.pow(Math.max(0,wave),1.3):0);}
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.145:-.22;
   const swing=walk?(front?1:-1)*side*wave*(run?.55:.35):hop?(front?-.40:.43)*Math.max(0,wave):0;
   [y,z]=turn(y-pivot,z-.24,swing);y+=pivot;z+=.24;
  }
  z+=bob;minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 for(let i=2;i<out.length;i+=6)out[i]+=Math.max(0,-minZ)+launch;
 return {data:new Float32Array(out),triangles:out.length/18};
}
