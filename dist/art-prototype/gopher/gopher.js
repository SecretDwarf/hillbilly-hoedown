// Original low-poly gopher. Shared +Y-forward, Z-up mesh format.
export const GOPHER_COLORS={
 brown:{body:[.58,.39,.24],face:[.86,.73,.53],ear:[.46,.30,.20],foot:[.62,.43,.28]},
 sandy:{body:[.74,.58,.38],face:[.96,.85,.65],ear:[.61,.43,.29],foot:[.78,.62,.44]},
 gray:{body:[.53,.50,.46],face:[.80,.76,.68],ear:[.42,.39,.35],foot:[.62,.58,.53]}
};
export const GOPHER_ACTIONS=['idle','scurry','peek','pop','dig'];
// Golden target uses a removable gold neckerchief rather than gold fur.
export function gopherMesh(color='brown',action='idle',phase=0,golden=false){
 if(!GOPHER_COLORS[color]||!GOPHER_ACTIONS.includes(action))throw Error('Invalid gopher variation');
 const p=GOPHER_COLORS[color],eye=[.14,.09,.06],glint=[1,.97,.90],nose=[.31,.20,.16],inner=[.68,.43,.38];
 const parts={body:[],head:[],tail:[],scarf:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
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
 // Chunky upright burrowing rodent: wide cheeks, small ears, short limbs.
 oval(0,-.020,.165,.125,.107,.157,p.body,12,6,.86);
 oval(0,.064,.165,.101,.049,.119,p.face,12,6,.95);
 part='head';
 oval(0,.026,.304,.122,.106,.100,p.body,12,6,.86);
 for(const side of [-1,1]){
   oval(side*.095,-.010,.361,.038,.025,.041,p.ear,10,5);
   oval(side*.099,.008,.365,.024,.011,.028,inner,10,4);
   oval(side*.052,.106,.273,.063,.046,.046,p.face,10,5);
   oval(side*.081,.095,.325,.026,.025,.030,p.face,10,5);
   oval(side*.085,.110,.327,.018,.015,.021,eye,10,5);
   oval(side*.085,.121,.333,.005,.004,.006,glint,6,4);
 }
 oval(0,.150,.300,.031,.020,.020,nose,10,4);
 for(const side of [-1,1])oval(side*.013,.141,.244,.013,.012,.028,[.99,.95,.78],8,4,.43);
 // Tiny arms held in front, broad digging paws and visible claws.
 for(const side of [-1,1]){
   part=side<0?'LB':'RB';
   oval(side*.076,-.043,.058,.047,.053,.060,p.body,10,5);
   oval(side*.075,.006,.021,.048,.063,.022,p.foot,10,4,.85);
   part=side<0?'LF':'RF';
   oval(side*.106,.039,.181,.037,.039,.071,p.body,10,5);
   oval(side*.092,.079,.125,.041,.043,.040,p.foot,10,5);
   for(let j=0;j<3;j++)oval(side*.092+(j-1)*.019,.115,.118,.006,.019,.010,[.78,.70,.56],6,3,.7);
 }
 part='tail';oval(0,-.126,.062,.028,.065,.028,p.foot,8,4);
 if(golden){
   part='scarf';
   const gold=[.97,.68,.15],dark=[.79,.46,.08];
   oval(0,.025,.237,.116,.101,.024,gold,12,4,.85);
   tri([-.065,.111,.243],[.055,.116,.242],[.010,.126,.162],gold);
   tri([-.065,.111,.243],[.010,.126,.162],[-.015,.125,.219],dark);
   oval(.092,.052,.236,.027,.023,.022,gold,8,4);
 }
 const wave=Math.sin(phase),dig=action==='dig',scurry=action==='scurry',peek=action==='peek',pop=action==='pop';
 const emerge=peek?.30+.12*(.5+.5*wave):pop?(.5-.5*Math.cos(phase)):1;
 const sink=(1-emerge)*.43+(dig?(.5-.5*Math.cos(phase))*.44:0);
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='LF'||name==='RF'){
   const side=name[0]==='L'?-1:1;
   const swing=dig?(.55+.7*side*wave):scurry?.60*side*wave:.035*wave;
   [y,z]=turn(y-.04,z-.23,swing);y+=.04;z+=.23;
  }
  if(name==='LB'||name==='RB'){
   const side=name[0]==='L'?-1:1;
   if(scurry){[y,z]=turn(y+.04,z-.08,-.45*side*wave);y-=.04;z+=.08;}
  }
  if(scurry){[y,z]=turn(y,z-.055,-.28);z+=.055;z+=.011*Math.abs(wave);}
  if(name==='head'&&(peek||pop)){x+=.006*wave;}
  z-=sink;out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
// Separate mound prop. A dark cavity cap at ground level masks underground geometry.
export function burrowMesh(){
 const out=[],n=16;
 function tri(a,b,c,col){for(const p of [a,b,c])out.push(...p,...col);}
 function ring(i,r,z){const t=i*2*Math.PI/n;return [r*(1+.045*Math.sin(i*2.8))*Math.cos(t),r*(1+.045*Math.sin(i*2.8))*Math.sin(t),z];}
 for(let i=0;i<n;i++){
  const j=(i+1)%n,shade=.86+.13*Math.sin(i*1.7);
  const soil=[.59*shade,.39*shade,.23*shade],rim=[.68*shade,.48*shade,.31*shade],dark=[.27*shade,.19*shade,.12*shade];
  const a=ring(i,.262,.006),b=ring(j,.262,.006),c=ring(i,.184,.057),d=ring(j,.184,.057),e=ring(i,.139,.009),f=ring(j,.139,.009);
  tri(a,b,c,soil);tri(b,d,c,soil);tri(c,d,e,rim);tri(d,f,e,rim);
  tri([0,0,.008],e,f,dark);
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
