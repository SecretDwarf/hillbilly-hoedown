// Hillbilly Hoedown original low-poly hen. Z up, +Y forward; same position/color
// triangle format as the existing Movement Lab. Feet remain at ground height.
export const HEN_COLORS={
 white:{body:[.96,.91,.77],wing:[.90,.83,.65],tail:[.88,.81,.63]},
 brown:{body:[.72,.42,.23],wing:[.57,.28,.14],tail:[.63,.33,.17]},
 speckled:{body:[.87,.85,.76],wing:[.42,.40,.32],tail:[.36,.34,.28]}
};
export const HEN_ACTIONS=['idle','walk','peck','flap'];
export const ROOSTER_COLORS={
 classic:{body:[.60,.28,.14],wing:[.72,.36,.14],tail:[.19,.37,.32],neck:[.93,.59,.20],head:[.84,.43,.15]},
 white:{body:[.94,.89,.78],wing:[.83,.79,.69],tail:[.28,.33,.32],neck:[.96,.92,.81],head:[.94,.89,.78]},
 copper:{body:[.55,.25,.17],wing:[.64,.31,.19],tail:[.23,.29,.28],neck:[.77,.38,.20],head:[.74,.33,.16]}
};
export const ROOSTER_ACTIONS=[...HEN_ACTIONS,'crow'];
export function chickenMesh(color='white',action='idle',phase=0,species='hen'){
 const rooster=species==='rooster', colors=rooster?ROOSTER_COLORS:HEN_COLORS, actions=rooster?ROOSTER_ACTIONS:HEN_ACTIONS;
 if(!['hen','rooster'].includes(species)||!colors[color]||!actions.includes(action))throw Error('Invalid chicken variation');
 const p=colors[color],red=[.81,.19,.16],beak=[.96,.66,.18],foot=[.86,.49,.14],eye=[.15,.105,.075],glint=[1,.94,.77];
 const out=[];let part='body';const parts={body:[],head:[],leftWing:[],rightWing:[],leftFoot:[],rightFoot:[],lowerBeak:[]};
 function triangle(a,b,c,col){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n)||1, shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])parts[part].push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=10,rows=5){
  const rings=Array.from({length:rows+1},(_,i)=>{
   const a=Math.PI*i/rows,s=Math.sin(a),h=-Math.cos(a);
   return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n;return [x+rx*s*Math.cos(t),y+ry*s*Math.sin(t),z+rz*h]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];
   if(i>0)triangle(a,b,c,col);if(i<rows-1)triangle(b,d,c,col);
  }
 }
 function wedge(a,b,c,d,e,f,col){
  triangle(a,b,c,col);triangle(d,f,e,col);triangle(a,d,e,col);triangle(a,e,b,col);
  triangle(b,e,f,col);triangle(b,f,c,col);triangle(c,f,d,col);triangle(c,d,a,col);
 }
 // Belly, upright breast and tail: one clean, recognizable body silhouette.
 oval(0,-.025,.237,.158,.221,.150,p.body,14,7);
 oval(0,.10,.289,.121,.125,.142,p.body,12,6);
 if(rooster){
  // Curved, tapered sickle feathers: a bold silhouette rather than texture.
  for(const s of [-2,-1,0,1,2]){
   const h=1-Math.abs(s)*.095, x=s*.039;
   const spine=[[-.14,.35,.045],[-.21,.44,.063],[-.275,.54*h,.067],[-.34,.585*h,.056],[-.405,.565*h,.039],[-.46,.498*h,.020],[-.47,.453*h,.004]];
   // Feather blade breadth follows the curve's local normal in the YZ
   // plane; its thin edge faces the other feathers, with no tubular holes.
   const path=spine.map(([y,z,w],i)=>[y+Math.abs(s)*.026*i/(spine.length-1),z,w*(1-Math.abs(s)*.10)]);
   const rows=path.map(([y,z,w],i)=>{
    const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
    const dy=next[0]-prev[0],dz=next[1]-prev[1],l=Math.hypot(dy,dz)||1;
    const ny=-dz/l,nz=dy/l,xx=x*(.48+.12*i),thick=.022*(1-.10*i);
    return [[xx,y+ny*w,z+nz*w],[xx+thick,y,z],[xx,y-ny*w,z-nz*w],[xx-thick,y,z]];
   });
   const tint=p.tail.map(v=>Math.min(1,v*(1+(.10*(2-Math.abs(s))))));
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){
    const k=(j+1)%4,a=rows[i][j],b=rows[i][k],c=rows[i+1][j],d=rows[i+1][k];
    triangle(a,b,c,tint);triangle(b,d,c,tint);
   }
   for(let j=1;j<3;j++)triangle(rows.at(-1)[0],rows.at(-1)[j],rows.at(-1)[j+1],tint);
  }
 }else{
  for(const s of [-1,0,1]){
   const x=s*.051,z=.315+(.02*(1-Math.abs(s)));
   wedge([x-.048,-.151,z-.036],[x+.05,-.151,z-.036],[x,-.341,z+.085],
         [x-.04,-.158,z+.035],[x+.042,-.158,z+.035],[x,-.33,z+.105],p.tail);
  }
 }
 // articulated head and comb
 part='head';
 oval(0,.141,.371,.090,.089,.113,rooster?p.neck:p.body,12,6);
 oval(0,.169,.440,.094,.088,.092,rooster?p.head:p.body,12,6);
 for(const s of [-1,1]){
  oval(s*.080,.192,.451,.014,.021,.022,eye,8,4);
  oval(s*.091,.199,.458,.004,.007,.007,glint,6,3);
  oval(s*.024,.232,.397,rooster?.029:.025,.026,rooster?.049:.039,red,8,4);
 }
 // Flat triangular beak points forward. Rooster's lower mandible can open.
 if(rooster){
  wedge([-.037,.235,.444],[.037,.235,.444],[0,.319,.430],
        [-.033,.235,.429],[.033,.235,.429],[0,.317,.428],beak);
  part='lowerBeak';
  wedge([-.030,.235,.425],[.030,.235,.425],[0,.314,.425],
        [-.027,.235,.413],[.027,.235,.413],[0,.309,.421],beak.map(v=>v*.85));
  part='head';
  // Single comb base with five tall, pointed lobes.
  oval(0,.161,.520,.028,.085,.025,red,10,4);
  for(let i=0;i<5;i++){
   const y=.092+i*.035,z=.543+(.012*(2-Math.abs(i-2)));
   oval(0,y,z,.022,.028,.050-(i===4?.010:0),red,8,4);
  }
 }else{
  wedge([-.038,.235,.443],[.038,.235,.443],[0,.316,.427],
        [-.029,.235,.416],[.029,.235,.416],[0,.308,.422],beak);
  for(let i=0;i<3;i++){
   const y=.117+i*.042,z=.502+(i===1?.012:0);
   oval(0,y,z,.026,.030,.046-i*.004,red,8,4);
  }
 }
 // Teardrop wings; overlap the flank to keep the shoulder connected while flapping.
 for(const side of [-1,1]){
  part=side<0?'leftWing':'rightWing';
  oval(side*.125,-.032,.258,.051,.143,.086,p.wing,12,5);
  for(let i=0;i<2;i++){
   wedge([side*.141,-.025-i*.028,.280-i*.025],[side*.161,-.056-i*.028,.235-i*.020],[side*.127,-.206-i*.02,.257-i*.027],
         [side*.157,-.025-i*.028,.284-i*.025],[side*.174,-.056-i*.028,.237-i*.020],[side*.138,-.208-i*.02,.259-i*.027],p.wing);
  }
  part=side<0?'leftFoot':'rightFoot';
  const x=side*.062;
  oval(x,.013,.083,.023,.026,.079,foot,8,4);
  for(let toe=-1;toe<=1;toe++)oval(x+toe*.019,.056+(.013*(toe===0)),.018,.014,.049,.013,foot,8,4);
  oval(x,-.021,.019,.014,.029,.013,foot,8,4);
 }
 // Animation is a deterministic CPU pose, no per-character skeleton or texture.
 // All parts are pre-batched for easy use in the prototype WebGL renderer.
 const walk=action==='walk',peck=action==='peck',flap=action==='flap',crow=action==='crow';
 const crowAmt=crow?Math.pow(Math.max(0,Math.sin(phase)),.6):0;
 const peckAmt=peck?Math.pow(Math.max(0,Math.sin(phase)),1.5):0;
 const stride=walk?Math.sin(phase):0;
 const bob=walk?.018*Math.abs(stride):.004*Math.sin(phase);
 const flapAmt=flap?.10+1.40*Math.max(0,Math.sin(phase)):0;
 const turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 for(const [name,verts] of Object.entries(parts)){
  for(let i=0;i<verts.length;i+=6){
   let [x,y,z]=verts.slice(i,i+3);
   if(name==='head'||name==='lowerBeak'){
    if(name==='lowerBeak'){[y,z]=turn(y-.235,z-.425,-.58*crowAmt);y+=.235;z+=.425;}
    if(rooster){z+=.058; y-=.01;}
    if(crow){[y,z]=turn(y-.112,z-.268,.48*crowAmt);y+=.112;z+=.268+.024*crowAmt;}
    // Rotate at base of neck: forward and down during the peck.
    [y,z]=turn(y-.112,z-.268,-1.17*peckAmt);y+=.112;z+=.268-(rooster?.136:.104)*peckAmt;
    y+=walk?.017*stride:0;
   }
   if(name==='leftWing'||name==='rightWing'){
    const side=name==='leftWing'?-1:1;[x,z]=turn(x-side*.105,z-.282,side*flapAmt);x+=side*.105;z+=.282;
   }
   if(name==='leftFoot'||name==='rightFoot'){
    const s=name==='leftFoot'?-1:1;y+=s*stride*.046;z+=Math.max(0,s*stride)*.029;
   }else z+=bob-.023*peckAmt;
   out.push(x,y,z,...verts.slice(i+3,i+6));
  }
 }
 return {data:new Float32Array(out),triangles:out.length/18};
}
