// Original low-poly rabbit. Shared +Y-forward, Z-up mesh format.
export const RABBIT_COLORS={
 brown:{body:[.62,.43,.27],face:[.92,.82,.64],ear:[.48,.31,.22],foot:[.73,.57,.39],tip:[.97,.93,.82]},
 gray:{body:[.54,.55,.55],face:[.85,.84,.80],ear:[.40,.41,.42],foot:[.66,.66,.64],tip:[.96,.95,.91]},
 white:{body:[.94,.92,.84],face:[.99,.97,.91],ear:[.76,.73,.69],foot:[.88,.85,.78],tip:[1,.99,.96]}
};
export const RABBIT_ACTIONS=['idle','hop','dash','alert','nibble'];
export function rabbitMesh(color='brown',action='idle',phase=0){
 if(!RABBIT_COLORS[color]||!RABBIT_ACTIONS.includes(action))throw Error('Invalid rabbit variation');
 const p=RABBIT_COLORS[color],eye=[.15,.10,.07],glint=[1,.97,.90],nose=[.67,.38,.36],inner=[.83,.49,.47];
 const parts={body:[],head:[],LE:[],RE:[],tail:[],LF:[],RF:[],LB:[],RB:[]};let part='body';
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
 // Compact pear-shaped body with round haunches and pale chest.
 oval(0,-.046,.153,.120,.155,.139,p.body,12,6,.90);
 oval(0,.088,.180,.088,.095,.112,p.face,12,6);
 part='head';
 oval(0,.109,.269,.104,.100,.103,p.body,12,6,.90);
 for(const side of [-1,1]){
   oval(side*.032,.186,.238,.044,.045,.037,p.face,10,5);
   oval(side*.080,.155,.287,.026,.023,.033,p.ear,10,5);
   oval(side*.092,.166,.290,.017,.014,.023,eye,10,5);
   oval(side*.096,.175,.299,.005,.004,.007,glint,6,4);
 }
 oval(0,.222,.259,.023,.014,.013,nose,10,4);
 // Little paired incisors under the muzzle.
 for(const side of [-1,1])oval(side*.010,.215,.217,.010,.008,.016,[.99,.97,.89],8,4,.55);
 // Long, slightly splayed ears with visible pink inset panels.
 for(const side of [-1,1]){
   part=side<0?'LE':'RE';
   oval(side*.054,.092,.391,.041,.034,.139,p.body,10,7,.78);
   oval(side*.065,.119,.405,.025,.009,.106,inner,10,6,.75);
 }
 // Big rear thighs and feet, small front paws.
 for(const side of [-1,1]){
   part=side<0?'LB':'RB';
   oval(side*.092,-.082,.100,.064,.103,.092,p.body,12,5);
   oval(side*.093,-.018,.034,.045,.105,.034,p.foot,10,5,.85);
   part=side<0?'LF':'RF';
   oval(side*.056,.109,.089,.030,.037,.069,p.body,10,5);
   oval(side*.059,.131,.022,.032,.051,.023,p.foot,10,4);
 }
 part='tail';oval(0,-.193,.148,.055,.060,.059,p.tip,10,5);
 const move=action==='hop'||action==='dash',dash=action==='dash',alert=action==='alert',nibble=action==='nibble';
 const wave=Math.sin(phase),air=move?Math.max(0,Math.sin(phase)):0;
 const jump=air*(dash?.115:.085),crouch=move?Math.max(0,-wave):0;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(const [name,verts] of Object.entries(parts))for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  if(name==='head'||name.endsWith('E')){
    if(nibble){[y,z]=turn(y-.10,z-.236,-.25+.055*Math.sin(phase*3));y+=.10;z+=.236;}
    if(alert)z+=.035*Math.max(0,wave);
  }
  if(name.endsWith('E')){
   const side=name[0]==='L'?-1:1;
   [x,z]=turn(x-side*.054,z-.293,side*(-.17+.045*wave));x+=side*.054;z+=.293;
   [y,z]=turn(y-.092,z-.293,move?(.40*air+.12):.08*wave);y+=.092;z+=.293;
  }
  if(name==='head'&&nibble&&z<.26)y+=.002*Math.sin(phase*6);
  if(name==='LF'||name==='RF'||name==='LB'||name==='RB'){
    const front=name[1]==='F',pivot=front?.109:-.082;
    const swing=move?(front?-.62:.85)*air:0;
    [y,z]=turn(y-pivot,z-.13,swing);y+=pivot;z+=.13;
  }
  if(move){z*=1-.14*crouch;y*=1+.10*air;}
  if(alert){z*=1+.09*Math.max(0,wave);}
  minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 for(let i=2;i<out.length;i+=6)out[i]+=Math.max(0,-minZ)+jump;
 return {data:new Float32Array(out),triangles:out.length/18};
}
