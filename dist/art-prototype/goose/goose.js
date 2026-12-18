// Original low-poly goose and independent golden egg prop for Hillbilly Hoedown.
export const GOOSE_COLORS={
 white:{body:[.97,.94,.83],wing:[.90,.86,.73],head:[.98,.95,.86],bill:[.97,.53,.15],foot:[.93,.48,.13]},
 gray:{body:[.68,.65,.57],wing:[.54,.51,.46],head:[.79,.76,.66],bill:[.95,.52,.18],foot:[.89,.46,.16]}
};
export const GOOSE_ACTIONS=['idle','walk','run','honk','flap','lay'];
export function gooseMesh(color='white',action='idle',phase=0){
 if(!GOOSE_COLORS[color]||!GOOSE_ACTIONS.includes(action))throw Error('Invalid goose variation');
 const p=GOOSE_COLORS[color],eye=[.16,.115,.08],glint=[1,.97,.88],parts={body:[],neck:[],head:[],lowerBill:[],leftWing:[],rightWing:[],leftFoot:[],rightFoot:[]};let part='body';
 function tri(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.80+.20*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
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
 function tube(points,col,n=10){
  const rows=points.map(([x,y,z,r],i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dy,dz)||1;
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n;return [x+r*Math.cos(t),y+r*(-dz/l)*Math.sin(t),z+r*(dy/l)*Math.sin(t)]});
  });
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];tri(a,b,c,col);tri(b,d,c,col);
  }
 }
 function wedge(a,b,c,d,e,f,col){
  tri(a,b,c,col);tri(d,f,e,col);tri(a,d,e,col);tri(a,e,b,col);tri(b,e,f,col);tri(b,f,c,col);tri(c,f,d,col);tri(c,d,a,col);
 }
 // Broad goose body, small raised tail, and folded wing feathers.
 oval(0,-.104,.304,.179,.270,.159,p.body,14,6,.92);
 oval(0,-.303,.350,.100,.135,.062,p.body,10,5);
 for(const side of [-1,1]){
  part=side<0?'leftWing':'rightWing';
  oval(side*.134,-.12,.346,.071,.176,.092,p.wing,12,5);
  for(let i=0;i<2;i++){
   wedge([side*.151,-.09-i*.037,.365-i*.022],[side*.187,-.15-i*.03,.320-i*.017],[side*.139,-.306-i*.012,.349-i*.025],
         [side*.161,-.09-i*.037,.370-i*.022],[side*.197,-.15-i*.03,.325-i*.017],[side*.149,-.306-i*.012,.354-i*.025],p.wing);
  }
  part=side<0?'leftFoot':'rightFoot';
  const x=side*.077;
  oval(x,-.035,.122,.029,.034,.106,p.foot,8,4);
  // Flattened webbed feet.
  oval(x,.019,.034,.066,.100,.032,p.foot,10,4,.76);
 }
 // Long flexible S-shaped neck. The transition points connect to breast and head.
 part='neck';
 tube([[0,.034,.325,.093],[0,.024,.398,.081],[0,.026,.487,.066],[0,.056,.582,.057],[0,.107,.672,.058],[0,.155,.755,.065]],p.body,12);
 part='head';oval(0,.176,.786,.091,.106,.087,p.head,12,6);
 for(const side of [-1,1]){
  oval(side*.071,.238,.809,.020,.025,.026,eye,8,4);
  oval(side*.084,.248,.818,.005,.006,.007,glint,6,3);
 }
 // Upper bill and articulated lower bill with dark nostrils.
 oval(0,.293,.774,.065,.100,.034,p.bill,12,5,.75);
 for(const side of [-1,1])oval(side*.032,.318,.798,.008,.012,.005,[.57,.28,.09],6,3);
 part='lowerBill';oval(0,.302,.746,.061,.088,.017,p.bill.map(x=>x*.85),12,4,.72);
 const moving=action==='walk'||action==='run',run=action==='run',honk=action==='honk',flap=action==='flap',lay=action==='lay';
 const wave=Math.sin(phase),call=honk?Math.pow(Math.max(0,wave),.7):0,settle=lay?Math.pow(Math.max(0,wave),.7):0,flapAmt=flap?.12+1.16*Math.max(0,wave):0,bob=moving?.016*Math.abs(wave):.004*wave;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='lowerBill'){[y,z]=turn(y-.236,z-.754,-.52*call);y+=.236;z+=.754;}
  if(name==='head'||name==='lowerBill'||name==='neck'){
   const weight=name==='neck'?Math.max(0,Math.min(1,(z-.325)/.43)):1;
   y+=weight*(.107*call+(moving?.022*wave:0));z-=weight*.072*call;
  }
  if(name==='leftWing'||name==='rightWing'){
   const side=name==='leftWing'?-1:1;[x,z]=turn(x-side*.108,z-.35,side*flapAmt);x+=side*.108;z+=.35;
  }
  if(name==='leftFoot'||name==='rightFoot'){
   const side=name==='leftFoot'?-1:1;
   if(moving){y+=side*wave*(run?.074:.046);z+=Math.max(0,side*wave)*.036;}
   z*=1-.42*settle;
  }else z+=bob-.085*settle;
  out.push(x,y,Math.max(.001,z),...verts.slice(i+3,i+6));
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
// Independent, reusable gold egg prop, not attached to a goose or game rule.
export function goldenEggMesh(){
 const out=[],n=12,rows=6,shade=(a,b,c)=>{
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...normal)||1;
  const light=Math.max(0,(-.48*normal[0]+.48*normal[1]+.73*normal[2])/l);
  const col=[.83+.17*light,.56+.35*light,.09+.30*light];for(const p of [a,b,c])out.push(...p,...col);
 };
 const rings=Array.from({length:rows+1},(_,i)=>{
  const t=Math.PI*i/rows,z=.105*(1-Math.cos(t)),r=.077*Math.sin(t)*(1+.18*Math.cos(t));
  return Array.from({length:n},(_,j)=>{const a=2*Math.PI*j/n;return [r*Math.cos(a),r*Math.sin(a),z]});
 });
 for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
  const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];if(i>0)shade(a,b,c);if(i<rows-1)shade(b,d,c);
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
