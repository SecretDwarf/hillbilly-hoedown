// Original, simplified pig asset for Hillbilly Hoedown.
// Uses existing pig dimensions and +Y-forward, Z-up Movement Lab coordinate system.
export const PIG_COLORS={
 pink:{body:[.95,.59,.57],muzzle:[.98,.68,.65],ear:[.83,.39,.41],hoof:[.46,.27,.25]},
 spotted:{body:[.96,.76,.68],muzzle:[.98,.66,.63],ear:[.84,.42,.43],hoof:[.39,.27,.25],patch:[.34,.24,.20]},
 brown:{body:[.69,.46,.34],muzzle:[.89,.49,.45],ear:[.76,.36,.34],hoof:[.36,.23,.20]}
};
export const PIG_ACTIONS=['idle','trot','sprint','caught','slide'];
export function pigMesh(color='pink',action='idle',phase=0) {
 if(!PIG_COLORS[color]||!PIG_ACTIONS.includes(action))throw Error('Invalid pig variation');
 const p=PIG_COLORS[color],snout=[.61,.25,.29],eye=[.17,.12,.11],glint=[1,.95,.88],parts={body:[],head:[],tail:[],LF:[],RF:[],LB:[],RB:[]};
 let part='body';
 function triangle(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n)||1,shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=12,rows=6,patch=false,power=1){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n,f=u=>Math.sign(u)*Math.abs(u)**power;return [x+rx*s*f(Math.cos(t)),y+ry*s*f(Math.sin(t)),z+rz*h]});
  });
  const paint=(a,b,c,center)=>{
   const [mx,my,mz]=center;
   const spotted=patch&&p.patch&&(((mx-.20)**2/.16**2+(my+.16)**2/.18**2+(mz-.40)**2/.20**2<1)||((mx+.20)**2/.17**2+(my-.015)**2/.16**2+(mz-.39)**2/.18**2<1));
   triangle(a,b,c,spotted?p.patch:col);
  };
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];const center=a.map((v,j)=>(v+b[j]+c[j]+d[j])/4);if(i>0)paint(a,b,c,center);if(i<rows-1)paint(b,d,c,center);
  }
 }
 function wedge(a,b,c,d,e,f,col){
  triangle(a,b,c,col);triangle(d,f,e,col);triangle(a,d,e,col);triangle(a,e,b,col);triangle(b,e,f,col);triangle(b,f,c,col);triangle(c,f,d,col);triangle(c,d,a,col);
 }
 // Rounded barrel body and a broad, slightly flattened piglet head.
 oval(0,-.055,.309,.255,.365,.218,p.body,16,8,true,.91);
 part='head';
 oval(0,.234,.341,.221,.222,.191,p.body,14,7,false,.84);
 oval(0,.425,.314,.142,.103,.092,p.body,12,6,false,.80);
 oval(0,.485,.320,.127,.068,.076,p.muzzle,12,6,false,.67);
 for(const side of [-1,1]){
  // Nostril dimples, expressive dark eyes and small cheek marks.
  oval(side*.050,.547,.329,.025,.012,.027,snout,8,4);
  oval(side*.133,.396,.408,.028,.019,.033,eye,10,5);
  oval(side*.138,.411,.419,.007,.006,.009,glint,6,3);
  oval(side*.183,.365,.327,.028,.009,.016,p.ear,8,4);
  // Rounded triangular ears fold slightly outward and forward.
  const earProfile=[[.089,.468,.255],[.185,.465,.246],[.250,.510,.241],[.263,.580,.248],[.225,.610,.265],[.154,.570,.275]];
  const outer=earProfile.map(([x,z,y])=>[side*x,y,z]);
  const front=outer.map(([x,y,z])=>[x,y+.047,z]);
  const center=[side*.183,.289,.543],back=[side*.183,.248,.543];
  for(let j=0;j<outer.length;j++){
   const k=(j+1)%outer.length;
   triangle(back,outer[k],outer[j],p.body);
   triangle(center,front[j],front[k],p.body);
   triangle(outer[j],outer[k],front[j],p.body);triangle(outer[k],front[k],front[j],p.body);
  }
  const inset=front.map(q=>q.map((v,j)=>center[j]+.70*(v-center[j])));inset.forEach(p=>p[1]+=.004);
  for(let j=0;j<inset.length;j++)triangle([center[0],center[1]+.006,center[2]],inset[j],inset[(j+1)%inset.length],p.ear);

 }
 // Short feet with broad dark pink hooves; four independent joints.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.151,y=front?.130:-.239;
  oval(x,y,.120,.067,.075,.111,p.body,10,5);
  oval(x,y+.010,.043,.068,.083,.043,p.hoof,10,5,false,.74);
  oval(x,y+.085,.034,.008,.005,.014,[.29,.18,.15],6,3);
 }
 // Curly tail: single continuous tapered tube around a planar spiral.
 part='tail';
 const path=Array.from({length:17},(_,i)=>{
  const t=i/16,a=t*2.4*Math.PI,r=.057*(1-t*.45);
  return [r*Math.sin(a),-.37-.068*t,.367+r*(1-Math.cos(a))*.8,.019-.008*t];
 });
 const rows=path.map(([x,y,z,r],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
  return Array.from({length:6},(_,j)=>{const u=2*Math.PI*j/6;return [x+(-dz/l)*r*Math.cos(u),y+r*Math.sin(u),z+(dx/l)*r*Math.cos(u)]});
 });
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<6;j++){
  const k=(j+1)%6,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];triangle(a,b,c,p.body);triangle(b,d,c,p.body);
 }
 for(let j=1;j<5;j++)triangle(rows.at(-1)[0],rows.at(-1)[j],rows.at(-1)[j+1],p.body);
 // Deterministic joint poses keep the existing animation pipeline simple.
 const moving=action==='trot'||action==='sprint', sprint=action==='sprint',caught=action==='caught',slide=action==='slide';
 const wave=Math.sin(phase),bounce=moving?(sprint?.021:.012)*Math.abs(wave):.004*Math.sin(phase);
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='head'){
   y+=moving?.012*wave:0;
   if(caught){[y,z]=turn(y-.18,z-.32,.12*wave);y+=.18;z+=.32;}
  }
  if(name==='tail'){
   x+=.015*Math.sin(phase)*(1+Number(caught));
  }
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,diagonal=(front?1:-1)*side,pivot=front?.130:-.239;
   if(moving){[y,z]=turn(y-pivot,z-.205,diagonal*wave*(sprint?.59:.36));y+=pivot;z+=.205;}
   if(caught){[y,z]=turn(y-pivot,z-.19,(front?-.55:.55)+side*.22*wave);y+=pivot;z+=.23;}
   if(slide){[y,z]=turn(y-pivot,z-.20,front?-.55:.65);y+=pivot;z+=.20;x+=side*.022;}
  }
  if(slide)z*=.77;
  if(caught){[x,z]=turn(x,z-.31,.08*wave);z+=.31;}
  z+=bounce;
  out.push(x,y,Math.max(.001,z),...verts.slice(i+3,i+6));
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
