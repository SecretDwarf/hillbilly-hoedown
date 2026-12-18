// Original low-poly coyote. Shared +Y-forward, Z-up mesh format.
export const COYOTE_COLORS={
 tawny:{body:[.66,.51,.32],face:[.88,.82,.69],ear:[.44,.36,.28],leg:[.57,.42,.29],tip:[.28,.24,.20],back:[.38,.36,.30]},
 gray:{body:[.56,.55,.51],face:[.87,.85,.76],ear:[.37,.35,.32],leg:[.45,.42,.38],tip:[.23,.24,.23],back:[.34,.34,.32]},
 sandy:{body:[.79,.66,.45],face:[.95,.87,.71],ear:[.56,.45,.34],leg:[.68,.53,.34],tip:[.34,.28,.21],back:[.49,.42,.30]}
};
export const COYOTE_ACTIONS=['idle','walk','run','prowl','howl'];
export function coyoteMesh(color='tawny',action='idle',phase=0){
 if(!COYOTE_COLORS[color]||!COYOTE_ACTIONS.includes(action))throw Error('Invalid coyote variation');
 const p=COYOTE_COLORS[color],eye=[.14,.10,.07],iris=[.94,.73,.29],glint=[1,.96,.86],nose=[.18,.13,.11],inner=[.76,.45,.40];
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
 // Narrow waist, high shoulders and a darker shaggy saddle.
 oval(0,-.055,.355,.107,.256,.108,p.body,14,6,.9);
 oval(0,-.078,.411,.097,.203,.066,p.back,12,5,.9);
 oval(0,.143,.371,.111,.123,.137,p.body,12,6,.84);
 oval(0,.205,.405,.081,.087,.123,p.face,10,5,.87);
 // Long neck and angular wedge-shaped head.
 oval(0,.165,.453,.090,.101,.124,p.body,12,5);
 part='head';
 oval(0,.236,.500,.092,.119,.094,p.body,12,6,.82);
 oval(0,.325,.469,.072,.122,.052,p.face,12,5,.85);
 oval(0,.377,.493,.060,.073,.039,p.body,10,5);
 oval(0,.439,.489,.036,.023,.022,nose,10,4);
 for(const side of [-1,1]){
  oval(side*.068,.303,.518,.027,.020,.019,p.ear,10,4);
  oval(side*.081,.314,.516,.014,.012,.014,iris,8,4);
  oval(side*.086,.323,.516,.007,.005,.011,eye,8,4);
  oval(side*.085,.327,.520,.003,.003,.004,glint,6,3);
  const a=[side*.031,.21,.549],b=[side*.093,.199,.532],c=[side*.091,.178,.689];
  const d=[side*.033,.255,.555],e=[side*.096,.245,.541],f=[side*.093,.223,.680];
  tri(a,c,b,p.ear);tri(d,e,f,p.body);tri(a,b,e,p.ear);tri(a,e,d,p.ear);tri(b,c,f,p.ear);tri(b,f,e,p.ear);tri(c,a,d,p.ear);tri(c,d,f,p.ear);
  tri([side*.043,.257,.562],[side*.084,.246,.553],[side*.088,.228,.658],inner);
 }
 // Slender long legs with recognizable bent hind hocks.
 for(const side of [-1,1])for(const front of [false,true]){
  part=(side<0?'L':'R')+(front?'F':'B');
  const x=side*.070,y=front?.144:-.209;
  if(front){
    tube([[x,y,.346,.044],[x,y+.006,.198,.029],[x,y+.018,.063,.022],[x,y+.025,.035,.024]],p.leg,8);
  }else{
    oval(x,y,.277,.048,.079,.101,p.body,10,5);
    tube([[x,y+.026,.249,.043],[x,y-.048,.137,.028],[x,y-.017,.062,.022],[x,y+.015,.034,.024]],p.leg,8);
  }
  oval(x,y+.029,.028,.034,.056,.028,p.leg,10,4,.83);
 }
 // Low carried narrow brush, unlike the large raised fox tail.
 part='tail';
 tube([[0,-.282,.376,.045],[0,-.362,.319,.055],[0,-.439,.254,.055],[0,-.516,.221,.043]],p.body,10);
 tube([[0,-.516,.221,.043],[0,-.573,.215,.032],[0,-.624,.230,.002]],p.tip,10);
 const move=action==='walk'||action==='run'||action==='prowl',run=action==='run',sneak=action==='prowl',howl=action==='howl';
 const wave=Math.sin(phase),lift=howl?.18+.65*Math.pow(Math.max(0,wave),.6):0,bob=move&&!sneak?.013*Math.abs(wave):.003*wave;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='tail'){const f=Math.max(0,Math.min(1,(-y-.282)/.34));x+=wave*.038*f;z-=sneak?.05*f:0;}
  if(name==='head'){if(sneak)y+=.025;if(howl){[y,z]=turn(y-.205,z-.448,lift);y+=.205;z+=.448;}}
  if(name.length===2){
   const front=name[1]==='F',side=name[0]==='L'?-1:1,pivot=front?.144:-.209;
   const swing=move?(front?1:-1)*side*wave*(run?.67:sneak?.23:.34):0;
   [y,z]=turn(y-pivot,z-.30,swing);y+=pivot;z+=.30;
  }
  if(sneak)z*=.86;
  z+=bob;minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 for(let i=2;i<out.length;i+=6)out[i]+=Math.max(0,-minZ);
 return {data:new Float32Array(out),triangles:out.length/18};
}
