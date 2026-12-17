// Original low-poly freshwater fish: +Y forward, Z up, position + RGB vertices.
export const FISH_COLORS={
 olive:{back:[.30,.42,.24],body:[.54,.64,.31],belly:[.88,.85,.60],fin:[.48,.52,.24],stripe:[.32,.44,.25]},
 blue:{back:[.20,.40,.49],body:[.35,.64,.67],belly:[.85,.93,.84],fin:[.29,.50,.55],stripe:[.25,.48,.51]},
 silver:{back:[.35,.43,.49],body:[.65,.72,.73],belly:[.92,.94,.90],fin:[.52,.58,.62],stripe:[.47,.55,.57]}
};
export const FISH_ACTIONS=['idle','swim','dart','leap','flop'];
export function fishMesh(color='olive',action='idle',phase=0,golden=false){
 if(!FISH_COLORS[color]||!FISH_ACTIONS.includes(action))throw Error('Invalid fish variation');
 const p=FISH_COLORS[color],verts=[],eye=[.10,.12,.10],iris=[.96,.78,.34];
 const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
 function tri(a,b,c,col){
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);
  for(const q of [a,b,c])verts.push(...q,...col.map(v=>v*shade));
 }
 function oval(x,y,z,rx,ry,rz,col,n=10,rows=5){
  const rings=Array.from({length:rows+1},(_,i)=>{
    const a=Math.PI*i/rows;return Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n;return [x+rx*Math.sin(a)*Math.cos(t),y+ry*Math.sin(a)*Math.sin(t),z-rz*Math.cos(a)]});
  });
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];if(i>0)tri(a,b,c,col);if(i<rows-1)tri(b,d,c,col);
  }
 }
 // Curved hull sections. Continuous mesh gives a clean silhouette.
 const profile=[[-.35,.031,.040],[-.28,.050,.064],[-.18,.087,.105],[-.07,.115,.141],[.055,.119,.143],[.16,.099,.112],[.235,.064,.073],[.277,.039,.034],[.294,.005,.009]],n=12;
 function ring(i,j){
   const [y,rx,rz]=profile[i],t=j*2*Math.PI/n;
   return [rx*Math.cos(t),y,.22+rz*Math.sin(t)];
 }
 for(let i=0;i<profile.length-1;i++)for(let j=0;j<n;j++){
  const k=(j+1)%n,a=ring(i,j),b=ring(i,k),c=ring(i+1,j),d=ring(i+1,k);
  const z=(Math.sin(j*2*Math.PI/n)+Math.sin(k*2*Math.PI/n))*.5;
  let col=z>.48?mix(p.body,p.back,(z-.48)/.52):z<-.20?mix(p.body,p.belly,(-z-.20)/.80):p.body;
  if(Math.abs(z)<.65&&[1,3].includes(i))col=mix(col,p.stripe,.60);
  tri(a,b,c,col);tri(b,d,c,col);
 }
 // Thickened polygon fins. Faceted center crease makes them readable at a distance.
 function fin(points,center,col){
  for(const direction of [-1,1]){
   const c=[center[0]+direction*.009,center[1],center[2]];
   for(let i=0;i<points.length;i++){const j=(i+1)%points.length;const [a,b]=direction===1?[points[i],points[j]]:[points[j],points[i]];tri(a,b,c,mix(col,p.back,i%2?.15:0));}
  }
 }
 fin([[0,-.31,.22],[0,-.49,.34],[0,-.455,.22],[0,-.49,.10],[0,-.31,.21]],[0,-.39,.22],p.fin);
 fin([[0,.10,.33],[0,.05,.435],[0,-.08,.411],[0,-.19,.31],[0,-.09,.345]],[0,-.05,.359],p.fin);
 fin([[0,-.06,.091],[0,-.11,.027],[0,-.22,.095]],[0,-.13,.086],p.fin);
 for(const side of [-1,1]){
  fin([[side*.089,.11,.19],[side*.18,.006,.125],[side*.12,-.063,.185],[side*.094,.055,.21]],[side*.129,.036,.174],p.fin);
  oval(side*.084,.181,.257,.026,.036,.035,p.back,10,5);
  oval(side*.102,.193,.260,.015,.025,.025,iris,10,5);
  oval(side*.113,.202,.261,.010,.013,.017,eye,8,4);
  oval(side*.119,.205,.270,.004,.005,.006,[1,.98,.90],6,3);
  // Narrow gill stripe attached to the hull.
  fin([[side*.100,.155,.302],[side*.116,.107,.268],[side*.107,.121,.184],[side*.099,.149,.191]],[side*.109,.139,.250],p.back);
 }
 oval(0,.278,.209,.044,.023,.012,[.21,.26,.21],10,4);
 if(golden){
  // Removable prize band around the tail peduncle, following the fish's motion.
  const gold=[.99,.72,.20];const rows=[[-.341,.038,.048],[-.306,.052,.063]];
  for(let j=0;j<12;j++){
   const r=(i,k)=>{const [y,x,z]=rows[i],t=k*Math.PI/6;return [x*Math.cos(t),y,.22+z*Math.sin(t)]};
   const k=(j+1)%12;tri(r(0,j),r(0,k),r(1,j),gold);tri(r(0,k),r(1,k),r(1,j),gold);
  }
 }
 const wave=Math.sin(phase),flop=action==='flop',leap=action==='leap',dart=action==='dart';
 const amp=action==='idle'?.018:dart?.105:flop?.095:.060;
 const out=[],turn=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
 let minZ=Infinity;
 for(let i=0;i<verts.length;i+=6){
  let [x,y,z]=verts.slice(i,i+3);
  const f=Math.max(0,Math.min(1,(.18-y)/.67));
  x+=amp*f*f*Math.sin(phase-f*2.3);
  if(leap){[y,z]=turn(y,z-.22,.37*Math.sin(phase));z+=.22;z+=.21*Math.max(0,wave);}
  if(flop){[x,z]=turn(x,z-.22,Math.PI*.46+.30*wave);z+=.22;}
  minZ=Math.min(minZ,z);out.push(x,y,z,...verts.slice(i+3,i+6));
 }
 if(flop)for(let i=2;i<out.length;i+=6)out[i]+=.008-minZ+.032*Math.abs(wave);
 return {data:new Float32Array(out),triangles:out.length/18};
}
