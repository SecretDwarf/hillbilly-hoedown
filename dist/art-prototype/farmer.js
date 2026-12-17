// Original prototype farmer, matching Movement Lab position/color and wave range conventions.
// Coordinates: Z up, +Y forward; foot, hip, elbow and shoulder align to the existing shader.
export function simplifiedFarmer() {
  const vertices=[], waveSections=[];
  const palette={skin:[.93,.65,.44], cheek:[.96,.51,.32], shirt:[.76,.25,.20], cuff:[.95,.57,.40], denim:[.27,.47,.66], seam:[.21,.37,.54], gold:[.95,.72,.29], straw:[.93,.76,.41], band:[.48,.20,.15], boot:[.38,.23,.15], sole:[.22,.15,.11], hair:[.34,.19,.12], eye:[.19,.13,.10], cream:[.99,.93,.78]};
  function tri(a,b,c,color) {
    const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=Math.hypot(...n)||1, shade=.79+.21*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
    for(const p of [a,b,c])vertices.push(...p,...color.map(x=>x*shade));
  }
  function ringShape(x,y,z,rings,color,segments=8,square=false) {
    const ring=rings.map(([h,rx,ry])=>Array.from({length:segments},(_,i)=>{
      const a=(i+.5)*2*Math.PI/segments;
      const f=t=>square?Math.sign(t)*Math.pow(Math.abs(t),.50):t;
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
  const {skin,cheek,shirt,cuff,denim,seam,gold,straw,band,boot,sole,hair,eye,cream}=palette;
  // Boots and trouser legs. Keep the original shader's knee and hip heights.
  for(const s of [-1,1]){
    rounded(s*.115,.036,.050,.099,.143,.050,sole);
    rounded(s*.115,.030,.114,.094,.132,.080,boot);
    rounded(s*.115,-.005,.149,.081,.084,.051,boot);
    ringShape(s*.115,-.015,0,[[.18,.083,.090],[.25,.104,.097],[.47,.105,.108],[.59,.118,.117]],denim,8,true);
    rounded(s*.115,.000,.19,.094,.097,.022,seam);
  }
  rounded(0,-.02,.570,.210,.135,.107,denim);
  rounded(0,-.02,.718,.199,.131,.145,shirt);
  // Neck + simple front bib and straps. Rear straps use the same palette.
  rounded(0,-.014,.873,.078,.083,.052,skin);
  rounded(0,.108,.668,.160,.025,.132,denim);
  rounded(0,.135,.650,.071,.009,.049,seam);
  for(const s of [-1,1]){
    rounded(s*.124,.100,.786,.041,.031,.079,denim);
    rounded(s*.117,-.129,.767,.036,.018,.100,denim);
    oval(s*.124,.137,.744,.020,.010,.020,gold,8);
  }
  for(const s of [-1,1]){
    let start=vertices.length/6;
    rounded(s*.213,-.013,.752,.077,.083,.082,shirt);
    rounded(s*.246,-.010,.690,.067,.075,.028,cuff);
    if(s>0)waveSections.push([start,vertices.length/6,'sleeve']);
    start=vertices.length/6;
    rounded(s*.257,-.005,.621,.057,.060,.074,skin);
    rounded(s*.275,.002,.535,.066,.072,.059,skin);
    oval(s*.234,.047,.553,.030,.034,.038,skin,8);
    if(s>0)waveSections.push([start,vertices.length/6,'hand']);
  }
  // A broad, softly squared head gives a readable silhouette at game distance.
  rounded(0,-.015,1.038,.197,.174,.185,skin,12,true);
  rounded(0,-.112,1.121,.193,.090,.077,hair,12,true);
  for(const s of [-1,1]){
    oval(s*.200,-.004,1.021,.039,.051,.054,skin,8);
    oval(s*.209,.036,1.019,.017,.020,.026,cheek,8);
    // Distinct warm dark eyebrows and simple inset cartoon eyes.
    rounded(s*.079,.151,1.105,.048,.014,.014,hair,8);
    oval(s*.080,.158,1.067,.030,.014,.033,cream,10);
    oval(s*.080,.173,1.066,.018,.009,.024,eye,8);
    oval(s*.074,.181,1.075,.006,.004,.008,cream,6);
    oval(s*.133,.149,1.010,.025,.008,.015,cheek,8);
  }
  oval(0,.169,1.029,.040,.045,.034,cheek,10);
  rounded(0,.164,.967,.043,.012,.012,eye,8);
  oval(-.038,.174,.991,.049,.022,.021,hair,10);
  oval(.038,.174,.991,.049,.022,.021,hair,10);
  // Original straw hat: wide hexadecagonal brim, tapered crown, single band.
  ringShape(0,-.012,0,[[1.180,.247,.218],[1.193,.286,.255],[1.215,.286,.255],[1.224,.247,.218]],straw,16,false);
  ringShape(0,-.020,0,[[1.208,.172,.154],[1.254,.166,.149],[1.330,.146,.130],[1.348,.112,.103]],straw,12,true);
  ringShape(0,-.020,0,[[1.224,.176,.158],[1.256,.171,.153]],band,12,true);
  return {data:new Float32Array(vertices), waveSections, triangles:vertices.length/18};
}
