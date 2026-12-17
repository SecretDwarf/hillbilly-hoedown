// Original seated Granny, Hillbilly Hoedown. +Y forward, +Z up.
export const GRANNY_OUTFITS={
 lilac:{dress:[.53,.43,.68],trim:[.72,.61,.79],apron:[.96,.90,.76]},
 teal:{dress:[.30,.57,.54],trim:[.48,.75,.67],apron:[.96,.90,.76]},
 rose:{dress:[.72,.37,.38],trim:[.85,.57,.56],apron:[.97,.91,.79]}
};
export const GRANNY_ACTIONS=['idle','wave','hold','feed'];
export function grannyMesh(outfit='lilac',action='idle',phase=0){
 if(!GRANNY_OUTFITS[outfit]||!GRANNY_ACTIONS.includes(action)||!Number.isFinite(phase))throw Error('Invalid Granny pose');
 const p=GRANNY_OUTFITS[outfit],skin=[.91,.68,.51],cheek=[.91,.48,.40],hair=[.78,.79,.76],hairDark=[.58,.60,.59],eye=[.21,.15,.12],glasses=[.35,.28,.22],shoe=[.34,.24,.19],white=[.98,.95,.86];
 const vertices=[],wave=Math.sin(phase);
  function tri(a,b,c,color) {
    const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=Math.hypot(...n)||1, shade=.79+.21*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
    for(const p of [a,b,c])vertices.push(...p,...color.map(x=>x*shade));
  }
  function ringShape(x,y,z,rings,color,segments=8,square=false) {
    const ring=rings.map(([h,rx,ry])=>Array.from({length:segments},(_,i)=>{
      const a=(i+.5)*2*Math.PI/segments;
      const f=t=>square?Math.sign(t)*Math.pow(Math.abs(t),typeof square==="number"?square:.50):t;
      return [x+rx*f(Math.cos(a)),y+ry*f(Math.sin(a)),z+h];
    }));
    for(let j=0;j<ring.length-1;j++)for(let i=0;i<segments;i++){
      const k=(i+1)%segments,a=ring[j][i],b=ring[j][k],c=ring[j+1][i],d=ring[j+1][k];
      tri(a,b,c,color);tri(b,d,c,color);
    }
    for(let i=0;i<segments;i++){
      const k=(i+1)%segments;
      tri([x,y,z+rings[0][0]],ring[0][k],ring[0][i],color);
      tri([x,y,z+rings.at(-1)[0]],ring.at(-1)[i],ring.at(-1)[k],color);
    }
  }
  function rounded(x,y,z,rx,ry,rz,color,segments=8,square=true){
    ringShape(x,y,z,[[-rz,rx*.70,ry*.70],[-rz*.70,rx,ry],[rz*.70,rx,ry],[rz,rx*.68,ry*.68]],color,segments,square);
  }
  function oval(x,y,z,rx,ry,rz,color,segments=10){
    ringShape(x,y,z,[[-rz,rx*.18,ry*.18],[-rz*.70,rx*.71,ry*.71],[0,rx,ry],[rz*.70,rx*.71,ry*.71],[rz,rx*.18,ry*.18]],color,segments,false);
  }
 function rod(a,b,r,col,n=8){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),u=d.map(x=>x/l);
  const ref=Math.abs(u[0])>.9?[0,1,0]:[1,0,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const q0=cross(u,ref),m=Math.hypot(...q0),q=q0.map(v=>v/m),w=cross(u,q);
  const at=(p,i)=>p.map((v,k)=>v+r*(q[k]*Math.cos(i*2*Math.PI/n)+w[k]*Math.sin(i*2*Math.PI/n)));
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(at(a,i),at(a,j),at(b,j),col);tri(at(a,i),at(b,j),at(b,i),col);}
 }
 // Shoes peek out from the hem and rest on the floor forward of the chair.
 for(const s of [-1,1]){
  rounded(s*.088,.27,.041,.077,.116,.041,shoe,8,true);
  rounded(s*.088,.235,.095,.066,.070,.064,shoe,8,true);
  rounded(s*.088,.231,.206,.065,.064,.115,skin,8,true);
 }
 // Bent skirt: seated lap and drape down in front of the seat.
 oval(0,-.035,.543,.225,.255,.091,p.dress,12);
 rounded(0,.202,.405,.203,.098,.118,p.dress,12,.65);
 oval(0,-.080,.655,.184,.138,.115,p.dress,12);
 rounded(0,-.085,.795,.180,.125,.140,p.dress,12,.75);
 rounded(0,-.067,.931,.064,.068,.055,skin,10,true);
 // Apron bib and lap panel.
 rounded(0,.035,.786,.111,.023,.110,p.apron,10,.75);
 rounded(0,.059,.679,.146,.024,.027,p.apron,10,true);
 // Continuous apron drapes from waist onto the seated lap and down the knees.
 const ar=[[.083,.675,.115],[.155,.642,.135],[.265,.592,.157],[.312,.505,.151],[.316,.359,.141]];
 for(let i=0;i<ar.length-1;i++){
  const [y,z,w]=ar[i],[ny,nz,nw]=ar[i+1];
  tri([-w,y,z],[w,y,z],[nw,ny,nz],p.apron);tri([-w,y,z],[nw,ny,nz],[-nw,ny,nz],p.apron);
 }
 for(const s of [-1,1]){
  rounded(s*.064,.020,.912,.058,.030,.032,white,8,true);
  rounded(s*.115,-.015,.866,.028,.028,.030,p.trim,8,true);
 }
 // Friendly softly squared head, gray hair swept back into a bun.
 rounded(0,-.070,1.102,.179,.158,.160,skin,16,.80);
 oval(0,-.124,1.210,.177,.137,.091,hair,12);
 oval(-.063,.012,1.238,.106,.079,.042,hair,12);
 oval(.068,.004,1.245,.095,.080,.045,hair,12);
 oval(0,-.202,1.178,.139,.097,.114,hairDark,12);
 oval(0,-.266,1.230,.087,.076,.077,hair,12);
 for(const s of [-1,1]){
  oval(s*.169,-.060,1.103,.028,.036,.039,skin,10);
  oval(s*.157,-.111,1.150,.035,.074,.075,hair,10);
  // Eyebrows, expressive eyes, rosy cheeks.
  oval(s*.071,.075,1.171,.038,.012,.008,hairDark,10);
  oval(s*.072,.080,1.129,.034,.014,.028,white,10);
  oval(s*.072,.095,1.129,.017,.008,.020,eye,10);
  oval(s*.068,.102,1.137,.005,.004,.006,white,6);
  oval(s*.112,.069,1.065,.026,.011,.016,cheek,8);
  // Thin round reading glasses, without opaque lens geometry.
  for(let j=0;j<12;j++){const a=j*Math.PI/6,b=(j+1)*Math.PI/6;rod([s*.072+.047*Math.cos(a),.103,1.13+.039*Math.sin(a)],[s*.072+.047*Math.cos(b),.103,1.13+.039*Math.sin(b)],.005,glasses,6);}
  rod([s*.119,.103,1.13],[s*.171,-.030,1.13],.0045,glasses,6);
 }
 rod([-.025,.104,1.134],[.025,.104,1.134],.005,glasses,6);
 oval(0,.095,1.089,.031,.029,.024,skin.map((v,i)=>v*(i===0?.99:.92)),10);
 // Gentle U-shaped smile, mouth corners raised.
 const smile=[[-.047,.079,1.056],[-.025,.086,1.043],[0,.090,1.040],[.025,.086,1.043],[.047,.079,1.056]];
 for(let i=0;i<smile.length-1;i++)rod(smile[i],smile[i+1],.005,[.48,.25,.21],6);
 // Sleeved upper arms and pose-dependent forearms.
 for(const s of [-1,1]){
  const shoulder=[s*.17,-.078,.845];let elbow=[s*.228,.004,.708],hand=[s*.185,.145,.632];
  if(action==='hold'){elbow=[s*.218,.055,.722];hand=[s*.133,.31,.785];}
  if(action==='wave'&&s===1){elbow=[.267,.030,.82];hand=[.335+.028*wave,.068,1.08+.024*Math.sin(phase*2)];}
  if(action==='feed'&&s===1){elbow=[.239,.075,.688];hand=[.31,.32,.535+.025*wave];}
  rod(shoulder,elbow,.060,p.dress,10);oval(...elbow,.058,.055,.058,p.trim,10);
  rod(elbow,hand,.038,skin,10);oval(...hand,.049,.043,.051,skin,10);
  // Small thumb and cuff.
  oval(hand[0]-s*.029,hand[1]+.015,hand[2]+.004,.020,.022,.027,skin,8);
 }
 return {data:new Float32Array(vertices),triangles:vertices.length/18};
}
