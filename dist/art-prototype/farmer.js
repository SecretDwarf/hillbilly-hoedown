// Original prototype farmer, matching Movement Lab position/color and wave range conventions.
// Coordinates: Z up, +Y forward; foot, hip, elbow and shoulder align to the existing shader.
export const TEAM_COLORS = {
  red: {label:'Red', shirt:[.77,.24,.19]},
  blue: {label:'Blue', shirt:[.20,.61,.82]},
  green: {label:'Green', shirt:[.27,.58,.24]},
  gold: {label:'Gold', shirt:[.96,.65,.16]},
};
// Team identity lives in the shirt and hat only. Team logos/brands belong next
// to scores and on the winning team's trophy, not on the farmer mesh.
export const FARMER_STYLES=['mustache','beard','ponytail','braids'];
export function simplifiedFarmer(team='red', hat='straw', style='mustache') {
  if(!FARMER_STYLES.includes(style))throw new Error('Unknown farmer style');
  const bearded=style==='beard', braided=style==='braids', female=style==='ponytail'||braided;
  if(!TEAM_COLORS[team])throw new Error('Unknown team color');
  if(!['straw','cap'].includes(hat))throw new Error('Unknown hat style');
  const teamColor=TEAM_COLORS[team].shirt;
  const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
  const vertices=[], waveSections=[], armSections=[];
  const palette={skin:female?[.95,.69,.49]:bearded?[.86,.59,.39]:[.93,.65,.44], cheek:female?[.93,.49,.36]:bearded?[.92,.47,.29]:[.96,.51,.32], shirt:teamColor, cuff:mix(teamColor,[1,.93,.79],.32), denim:[.27,.47,.66], seam:[.21,.37,.54], gold:[.95,.72,.29], straw:[.93,.76,.41], band:teamColor, boot:[.38,.23,.15], sole:[.22,.15,.11], hair:braided?[.77,.53,.22]:female?[.55,.27,.12]:bearded?[.32,.16,.085]:[.34,.19,.12], eye:[.19,.13,.10], cream:[.99,.93,.78]};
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
    const upper=[start,vertices.length/6];
    if(s>0)waveSections.push([start,vertices.length/6,'sleeve']);
    start=vertices.length/6;
    rounded(s*.257,-.005,.621,.057,.060,.074,skin);
    rounded(s*.275,.002,.535,.066,.072,.059,skin);
    oval(s*.234,.047,.553,.030,.034,.038,skin,8);
    if(s>0)waveSections.push([start,vertices.length/6,'hand']);
    // Optional pose metadata; the existing geometry and wave ranges stay intact.
    armSections.push({side:s,upper,lower:[start,vertices.length/6],
      shoulder:[s*.18,-.013,.812],elbow:[s*.246,-.010,.676]});
  }
  // Softer cheek and jaw profile without adding tiny decorative geometry.
  const headProfile=female?[
    [-.175,.071,.081],[-.158,.112,.113],[-.115,.153,.149],
    [-.044,.181,.170],[.044,.185,.174],[.110,.168,.154],[.156,.120,.117]
  ]:[
    [-.175,.091,.091],[-.158,.133,.126],[-.115,.173,.154],
    [-.044,.192,.173],[.044,.190,.174],[.110,.171,.154],[.156,.120,.117]
  ];
  ringShape(0,-.014,1.041,headProfile,skin,16,.78);
  // Fit the hair directly over the same head surface. Avoid intersecting
  // separate rounded volumes, which created a jagged hairline in profile.
  function hairPoint(angle,z){
    const h=z-1.041,i=Math.max(0,headProfile.findIndex((r,j)=>j>0&&h<=r[0])-1);
    const a=headProfile[i],b=headProfile[i+1],t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));
    const rx=a[1]+(b[1]-a[1])*t+.007,ry=a[2]+(b[2]-a[2])*t+.007;
    const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),.78);
    return [rx*shape(Math.cos(angle)),-.014+ry*shape(Math.sin(angle)),z];
  }
  const hairRows=Array.from({length:10},(_,k)=>{
    const angle=(7.5+k)*Math.PI/8;
    const side=k===0||k===9;
    return [side?(female?1.035:1.065):1.016+.024*Math.abs(Math.cos(angle)),1.085,1.151,1.197].map(z=>hairPoint(angle,z));
  });
  for(let i=0;i<hairRows.length-1;i++)for(let j=0;j<3;j++){
    const a=hairRows[i][j],b=hairRows[i+1][j],c=hairRows[i][j+1],d=hairRows[i+1][j+1];
    tri(a,b,c,hair);tri(b,d,c,hair);
  }
  for(const side of [-1,1]){
    oval(side*(female?.180:.190),-.009,1.018,female?.034:.037,female?.040:.041,female?.043:.045,skin,10);
    oval(side*(female?.192:.202),.020,1.020,female?.013:.014,female?.017:.019,female?.022:.024,cheek,8);
    // Relaxed dark brows, slightly larger eyes, and a restrained glint.
    oval(side*.075,.152,1.108,female?.038:bearded?.046:.043,.017,female?.009:bearded?.016:.012,hair,10);
    oval(side*.075,.154,1.066,.034,.021,female?.035:bearded?.027:.032,cream,12);
    oval(side*.074,.174,1.066,.019,.009,female?.024:bearded?.019:.023,eye,10);
    oval(side*.068,.183,1.075,.006,.004,.007,cream,6);
    oval(side*.128,.130,1.005,.022,.013,.016,mix(skin,cheek,.40),8);
  }
  oval(0,.166,1.026,female?.028:bearded?.043:.037,female?.032:.043,female?.025:.034,mix(skin,cheek,.53),12);
  if(bearded){
    // A sculpted full beard: low-poly front shell with tapered chin, rounded
    // cheeks and sides that meet the temple hair. Back of the neck stays clear.
    const beardColor=hair;
    const rings=Array.from({length:15},(_,i)=>{
      const angle=-.12+(Math.PI+.24)*i/14;
      const front=Math.max(0,Math.sin(angle)), side=Math.cos(angle);
      const shape=v=>Math.sign(v)*Math.abs(v)**.79;
      const px=shape(side),py=shape(Math.sin(angle));
      const top=1.045-.065*front**.55;
      const bottom=.898-.077*front;
      return [
        [px*.086,.018+py*.088,bottom],
        [px*.145,.018+py*.145,bottom+.032],
        [px*.183,.010+py*.183,top-.047],
        [px*.192,-.008+py*.182,top]
      ];
    });
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<3;j++){
      const a=rings[i][j],b=rings[i+1][j],c=rings[i][j+1],d=rings[i+1][j+1];
      tri(a,b,c,beardColor);tri(b,d,c,beardColor);
    }
    for(const side of [-1,1])rounded(side*.177,.017,1.037,.029,.043,.062,beardColor,8,.9);
    // The dark smile and upper lip are above the beard surface, not painted on.
    oval(0,.188,.963,.041,.012,.014,eye,10);
    oval(0,.199,.967,.027,.004,.005,cream,8);
    oval(-.034,.182,.991,.047,.022,.018,mix(hair,[.47,.28,.15],.14),10);
    oval(.034,.182,.991,.047,.022,.018,mix(hair,[.47,.28,.15],.14),10);
  }else if(female){
    // Hair swept under the hat with two temple locks and an unmistakable
    // rear ponytail. It is kept out of the shoulder and arm swing zones.
    for(const side of [-1,1]){
      oval(side*.158,.027,1.108,.033,.042,.063,hair,10);
    }
    oval(0,.135,.955,.043,.011,.012,[.59,.21,.19],12);
    oval(0,.145,.960,.027,.005,.005,cream,8);
    if(braided){
      // Twin braids with three interwoven, tapered strands each. The lower
      // ends stay inside the arm's animated x zone and clear the shirt.
      for(const side of [-1,1]){
        const sections=12, strands=3;
        for(let strand=0;strand<strands;strand++){
          const rows=Array.from({length:sections+1},(_,i)=>{
            const t=i/sections, theta=2*Math.PI*(strand/strands+2.0*t);
            const cx=side*(.160+.050*Math.sin(Math.PI*t*.85));
            const cy=.045+.075*t+.026*Math.sin(Math.PI*t);
            const cz=1.043-.246*t;
            const radius=.017*(1-.48*t);
            const offset=.019*(1-.45*t);
            return Array.from({length:6},(_,k)=>{
              const a=Math.PI*k/3;
              return [cx+Math.cos(theta)*offset+Math.cos(a)*radius,
                cy+Math.sin(theta)*offset+Math.sin(a)*radius,cz];
            });
          });
          const tint=mix(hair,[.48,.30,.12],strand*.09);
          for(let i=0;i<rows.length-1;i++)for(let j=0;j<6;j++){
            const k=(j+1)%6,a=rows[i][j],b=rows[i+1][j],c=rows[i][k],d=rows[i+1][k];
            tri(a,b,c,tint);tri(c,b,d,tint);
          }
        }
        const x=side*(.160+.050*Math.sin(Math.PI*.85)),y=.120;
        ringShape(x,y,.796,[[-.009,.025,.025],[.009,.025,.025]],teamColor,8,false);
        oval(x,y,.779,.021,.022,.025,hair,8);
      }
    }else{
    // Continuous low-poly ponytail with centers following a gentle bend.
    const tail=[
      [0,-.151,1.107,.041,.041],
      [0,-.201,1.089,.070,.053],
      [.015,-.231,1.025,.079,.055],
      [.026,-.241,.955,.068,.049],
      [.048,-.225,.879,.044,.035],
      [.068,-.204,.831,.012,.013]
    ];
    const rows=tail.map(([x,y,z,rx,ry])=>Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5;return [x+rx*Math.cos(a),y+ry*Math.sin(a),z];
    }));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<10;i++){
      const k=(i+1)%10,a=rows[j][i],b=rows[j+1][i],c=rows[j][k],d=rows[j+1][k];
      tri(a,b,c,hair);tri(c,b,d,hair);
    }
    for(let i=0;i<10;i++)tri(rows.at(-1)[i],rows.at(-1)[(i+1)%10],[.068,-.204,.831],hair);
    oval(0,-.166,1.100,.052,.043,.032,teamColor,10);
    }
  }else{
    // Smiling mouth and a modest, two-lobed farmer mustache.
    oval(0,.142,.958,.041,.012,.014,eye,10);
    oval(0,.151,.963,.027,.005,.005,cream,8);
    oval(-.034,.160,.989,.043,.022,.017,hair,10);
    oval(.034,.160,.989,.043,.022,.017,hair,10);
  }
  if(hat==='straw'){
    ringShape(0,-.012,0,[[1.180,.247,.218],[1.193,.286,.255],[1.215,.286,.255],[1.224,.247,.218]],straw,16,false);
    ringShape(0,-.020,0,[[1.208,.172,.154],[1.254,.166,.149],[1.330,.146,.130],[1.348,.112,.103]],straw,12,true);
    ringShape(0,-.020,0,[[1.224,.176,.158],[1.256,.171,.153]],band,12,true);
  }else{
    // Baseball cap: colored crown, curved broad visor and dark underside.
    ringShape(0,-.013,0,[[1.151,.189,.171],[1.194,.198,.181],[1.245,.183,.173],
      [1.291,.139,.128],[1.310,.060,.060]],teamColor,16,.88);
    ringShape(0,.148,0,[[1.155,.161,.112],[1.170,.178,.127],[1.183,.166,.115]],mix(teamColor,[.15,.14,.11],.20),14,.8);
    oval(0,-.013,1.313,.022,.022,.012,teamColor,8);
  }
  return {data:new Float32Array(vertices), waveSections, armSections, triangles:vertices.length/18};
}

