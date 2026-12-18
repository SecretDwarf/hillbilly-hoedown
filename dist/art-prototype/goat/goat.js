// Original simplified goat for Hillbilly Hoedown, matching the existing
// practice animal scale and Z-up/+Y-forward mesh format.
export const GOAT_COLORS={
 tan:{body:[.75,.57,.36],face:[.92,.84,.66],hoof:[.29,.21,.17],mark:[.47,.31,.20]},
 white:{body:[.96,.92,.81],face:[.97,.94,.85],hoof:[.34,.27,.22],mark:[.70,.62,.48]},
 gray:{body:[.55,.53,.49],face:[.77,.73,.65],hoof:[.25,.22,.20],mark:[.33,.32,.30]}
};
export const GOAT_ACTIONS=['idle','walk','run','ram','hop'];
export function goatMesh(color='tan',action='idle',phase=0){
 if(!GOAT_COLORS[color]||!GOAT_ACTIONS.includes(action))throw Error('Invalid goat variation');
 const p=GOAT_COLORS[color],horn=[.87,.73,.48],ear=[.84,.52,.45],eye=[.18,.12,.08],white=[.99,.95,.82],collar=[.22,.57,.49],bell=[.95,.70,.25],parts={body:[],head:[],tail:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
 function tri(a,b,c,col){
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
   if(i>0)tri(a,b,c,col);if(i<rows-1)tri(b,d,c,col);
  }
 }
 function tube(points,col,n=8){
  const rows=points.map(([x,y,z,r],i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],t=b.slice(0,3).map((v,j)=>v-a[j]),l=Math.hypot(...t)||1,d=t.map(v=>v/l),ref=Math.abs(d[2])>.88?[1,0,0]:[0,0,1];
   const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   const u=cross(d,ref),ul=Math.hypot(...u)||1,ux=u.map(v=>v/ul),vv=cross(d,ux);
   return Array.from({length:n},(_,j)=>{const a=2*Math.PI*j/n;return [x,y,z].map((q,k)=>q+r*(ux[k]*Math.cos(a)+vv[k]*Math.sin(a)))});
  });
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];tri(a,b,c,col);tri(b,d,c,col);
  }
  for(let j=1;j<n-1;j++)tri(rows.at(-1)[0],rows.at(-1)[j],rows.at(-1)[j+1],col);
 }
 // Tapered barrel, slender flank, front shoulders and rear tail.
 oval(0,-.055,.365,.190,.325,.169,p.body,14,6,.86);
 part='tail';oval(0,-.347,.433,.060,.100,.065,p.face,10,4);
 part='head';oval(0,.174,.437,.119,.174,.160,p.face,12,6,.90);
 oval(0,.298,.493,.128,.146,.124,p.body,12,6,.80);
 oval(0,.400,.443,.107,.095,.075,p.face,12,5,.83);
 oval(0,.472,.455,.059,.027,.030,p.mark,10,4);
 // Short triangular goatee, joined to the underside of the jaw.
 tube([[0,.348,.398,.046],[0,.353,.358,.043],[0,.345,.311,.027],[0,.331,.287,.004]],p.face,8);
 for(const side of [-1,1]){
  oval(side*.153,.283,.524,.095,.052,.043,p.body,10,4);
  oval(side*.182,.317,.521,.062,.018,.022,ear,8,4);
  // Thick roots and gently backward-curving horns, not long sharp spikes.
  tube([[side*.081,.258,.565,.042],[side*.105,.207,.642,.036],[side*.132,.151,.704,.030],[side*.159,.089,.735,.022],[side*.181,.028,.738,.007]],horn,8);
  oval(side*.096,.387,.530,.037,.023,.033,white,10,5);
  oval(side*.104,.405,.530,.017,.010,.022,eye,8,4);
  oval(side*.100,.414,.537,.006,.004,.007,white,6,3);
 }
 // Narrow teal collar and gold bell from the existing goat design.
 oval(0,.130,.425,.130,.067,.108,collar,12,5);
 oval(0,.190,.344,.043,.035,.052,bell,10,4,.72);
 // Four small articulated hooves.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.12,y=front?.124:-.228;
  oval(x,y,.155,.051,.062,.143,p.body,10,5);
  oval(x,y+.014,.043,.064,.074,.043,p.hoof,10,4,.72);
 }
 const moving=action==='walk'||action==='run'||action==='ram',run=action==='run',ram=action==='ram',hop=action==='hop';
 const wave=Math.sin(phase),impact=ram?Math.pow(Math.max(0,wave),1.3):0,bob=moving?.012*Math.abs(wave):.004*Math.sin(phase),launch=hop?.16*Math.pow(Math.max(0,wave),1.4):0;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='head'){[y,z]=turn(y-.115,z-.43,-.88*impact);y+=.115;z+=.43;}
  if(name==='tail')x+=.025*wave;
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.124:-.228;
   const swing=moving?(front?1:-1)*side*wave*(run||ram?.54:.32):hop?(front?-.38:.43)*Math.max(0,wave):0;
   [y,z]=turn(y-pivot,z-.265,swing);y+=pivot;z+=.265;
  }
  z+=bob;minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 for(let i=2;i<out.length;i+=6)out[i]+=Math.max(0,-minZ)+launch;
 return {data:new Float32Array(out),triangles:out.length/18};
}
