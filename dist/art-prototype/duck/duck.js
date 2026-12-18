// Original low-poly duck, smaller than our goose, with shared mesh format.
export const DUCK_COLORS={
 mallard:{body:[.66,.65,.57],wing:[.50,.49,.42],head:[.15,.50,.36],breast:[.42,.24,.15],bill:[.94,.71,.19],foot:[.92,.48,.15],neck:[.95,.92,.83]},
 white:{body:[.96,.93,.83],wing:[.90,.86,.71],head:[.98,.95,.86],breast:[.96,.93,.83],bill:[.96,.54,.14],foot:[.91,.46,.13],neck:[.96,.93,.83]},
 brown:{body:[.66,.45,.28],wing:[.51,.34,.21],head:[.75,.54,.33],breast:[.78,.55,.33],bill:[.89,.54,.17],foot:[.86,.43,.15],neck:[.75,.54,.33]}
};
export const DUCK_ACTIONS=['idle','waddle','swim','quack','flap'];
export function duckMesh(color='mallard',action='idle',phase=0){
 if(!DUCK_COLORS[color]||!DUCK_ACTIONS.includes(action))throw Error('Invalid duck variation');
 const p=DUCK_COLORS[color],eye=[.14,.10,.08],glint=[1,.97,.85],parts={body:[],head:[],lowerBill:[],leftWing:[],rightWing:[],leftFoot:[],rightFoot:[]};let part='body';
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
 function wedge(a,b,c,d,e,f,col){
  tri(a,b,c,col);tri(d,f,e,col);tri(a,d,e,col);tri(a,e,b,col);tri(b,e,f,col);tri(b,f,c,col);tri(c,f,d,col);tri(c,d,a,col);
 }
 // Compact body, low tail, rounded short neck and unmistakable shovel bill.
 oval(0,-.065,.210,.144,.223,.125,p.body,14,6,.86);
 oval(0,.08,.232,.119,.113,.126,p.breast,12,6);
 oval(0,-.240,.251,.083,.113,.055,p.wing,10,4);
 part='head';
 oval(0,.119,.289,.075,.083,.089,p.neck,12,5);
 oval(0,.151,.363,.088,.092,.088,p.head,12,6);
 for(const side of [-1,1]){
  oval(side*.070,.205,.379,.017,.020,.026,eye,8,4);
  oval(side*.081,.212,.389,.005,.006,.007,glint,6,3);
 }
 oval(0,.256,.347,.066,.090,.027,p.bill,12,5,.65);
 for(const side of [-1,1])oval(side*.029,.274,.366,.008,.011,.005,[.53,.30,.10],6,3);
 part='lowerBill';oval(0,.263,.324,.063,.080,.015,p.bill.map(x=>x*.88),12,4,.72);
 for(const side of [-1,1]){
  part=side<0?'leftWing':'rightWing';
  oval(side*.109,-.077,.238,.058,.150,.078,p.wing,12,5);
  if(color==='mallard'){
   oval(side*.159,-.100,.246,.011,.061,.029,[.18,.34,.53],8,4,.7);
   oval(side*.160,-.151,.238,.008,.013,.020,p.neck,8,3);
  }
  wedge([side*.121,-.083,.260],[side*.151,-.13,.212],[side*.106,-.250,.250],
        [side*.133,-.083,.264],[side*.163,-.13,.216],[side*.119,-.250,.253],p.wing);
  part=side<0?'leftFoot':'rightFoot';
  const x=side*.057;
  oval(x,-.018,.078,.025,.028,.070,p.foot,8,4);
  oval(x,.023,.026,.055,.083,.026,p.foot,10,4,.72);
 }
 const walk=action==='waddle',swim=action==='swim',quack=action==='quack',flap=action==='flap';
 const wave=Math.sin(phase),call=quack?Math.max(0,wave):0,flapAmt=flap?.20+1.18*Math.max(0,wave):0,bob=walk?.012*Math.abs(wave):.004*wave;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='lowerBill'){[y,z]=turn(y-.205,z-.335,-.43*call);y+=.205;z+=.335;}
  if(name==='head'||name==='lowerBill'){y+=walk?.013*wave:swim?.004*wave:.018*call;}
  if(name==='leftWing'||name==='rightWing'){
   const side=name==='leftWing'?-1:1;[x,z]=turn(x-side*.084,z-.25,side*flapAmt);x+=side*.084;z+=.25;
  }
  if(name==='leftFoot'||name==='rightFoot'){
   const side=name==='leftFoot'?-1:1;
   if(walk){y+=side*wave*.042;z+=Math.max(0,side*wave)*.024;}
   if(swim){y-=.06+side*wave*.03;z=.074+z*.35;}
  }else{z+=bob-(swim?.075:0);if(walk)x+=.009*wave;}
  out.push(x,y,Math.max(.001,z),...verts.slice(i+3,i+6));
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
