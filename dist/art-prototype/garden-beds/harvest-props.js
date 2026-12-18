// Authored low-poly field props, in the same XYZ/RGB format as the beds.
import {BED_STATES} from './beds.js';
export const GARDEN_LOOKOUT=Object.freeze([-9.93,8.6]);
const anchors=Object.freeze({
 'watering-can':Object.freeze([-8.20,9.91]),
 'harvest-crate':Object.freeze([-10.15,9.95]),
 'garden-hoe':Object.freeze([-11.98,9.82]),
});
export const HARVEST_COLLIDERS=Object.freeze([
 {kind:'circle',x:anchors['harvest-crate'][0],y:anchors['harvest-crate'][1],r:.48},
 {kind:'circle',x:anchors['watering-can'][0],y:anchors['watering-can'][1],r:.36},
].map(Object.freeze));

const pine=[.58,.36,.20],cut=[.75,.51,.29],iron=[.33,.37,.36],rim=[.50,.56,.53],teal=[.24,.46,.43],gold=[.96,.68,.19],husk=[.43,.56,.21],straw=[.87,.67,.32];
function geometry(){
 const d=[];
 function tri(a,b,c,t){d.push(...a,...t,...b,...t,...c,...t);}
 const quad=(a,b,c,e,t)=>{tri(a,b,c,t);tri(a,c,e,t);};
 function box(x,y,z,w,l,h,t){
  const a=[x-w/2,y-l/2,z],b=[x+w/2,y-l/2,z],c=[x+w/2,y+l/2,z],e=[x-w/2,y+l/2,z],at=[a[0],a[1],z+h],bt=[b[0],b[1],z+h],ct=[c[0],c[1],z+h],et=[e[0],e[1],z+h];
  quad(a,b,bt,at,t);quad(b,c,ct,bt,t);quad(c,e,et,ct,t);quad(e,a,at,et,t);quad(at,bt,ct,et,t);quad(e,c,b,a,t);
 }
 function taper(a,b,r,s,t,n=8){
  const v=b.map((x,i)=>x-a[i]),mag=Math.hypot(...v),u=v.map(x=>x/mag);
  const cross=([x,y,z],[f,g,h])=>[y*h-z*g,z*f-x*h,x*g-y*f];
  const raw=cross(u,Math.abs(u[2])>.8?[0,1,0]:[0,0,1]),m=Math.hypot(...raw),p=raw.map(x=>x/m),q=cross(u,p);
  const point=(o,k,j)=>o.map((x,i)=>x+k*(Math.cos(j*2*Math.PI/n)*p[i]+Math.sin(j*2*Math.PI/n)*q[i]));
  for(let j=0;j<n;j++){const A=point(a,r,j),B=point(a,r,j+1),C=point(b,s,j+1),E=point(b,s,j);
   quad(A,B,C,E,t);if(r)tri(a,B,A,t);if(s)tri(b,E,C,t);}
 }
 return {box,taper,mesh:id=>({id,position:anchors[id],data:new Float32Array(d)})};
}
export function harvestProps(state='ripe'){
 if(!BED_STATES.includes(state))throw new RangeError('Unknown garden condition');
 const crate=geometry(),can=geometry(),hoe=geometry();
 // Slatted produce crate with visible gaps, corner blocks and exposed end grain.
 crate.box(0,0,.025,.72,.58,.08,pine);
 for(const x of [-.32,.32])for(const y of [-.245,.245])crate.box(x,y,.09,.085,.085,.31,cut);
 for(const z of [.122,.232]){
  for(const x of [-.32,.32])crate.box(x,0,z,.06,.54,.081,pine);
  for(const y of [-.245,.245])crate.box(0,y,z,.66,.06,.081,cut);
 }
 if(state==='sprouts'){
  // Seed envelopes in the same crate before harvest.
  for(const x of [-.19,0,.19]){
   crate.box(x,0,.105,.15,.19,.135,[.83,.72,.48]);
   crate.box(x,-.06,.241,.10,.04,.012,husk);
  }
 }else if(state==='harvested'){
  for(const [x,y,z] of [[-.18,-.12,.25],[.06,-.10,.25],[-.02,.07,.34],[.19,.07,.27]]){
   crate.taper([x,y-.13,z],[x+.04,y+.15,z+.04],.073,.038,gold);
   crate.taper([x-.012,y-.14,z-.01],[x+.045,y+.028,z+.023],.078,.060,husk);
  }
  for(const dx of [-.05,.01,.06])crate.taper([-.25+dx,-.09,.27],[-.18+dx,.22,.43],.019,.013,straw,6);
 }else if(state==='trampled'){
  // A few dropped ears beside an otherwise empty crate.
  for(const [x,y] of [[.43,-.21],[.15,.52],[-.5,.18]]){
   crate.taper([x,y,.083],[x+.035,y+.22,.063],.061,.036,gold);
   crate.taper([x,y,.083],[x+.01,y+.062,.073],.066,.061,husk);
  }
 }
 // Enamel watering can, spout, perforated rose and loop handle.
 can.taper([0,0,.032],[0,0,.12],.16,.205,iron,10);
 can.taper([0,0,.12],[0,0,.35],.205,.173,teal,10);
 can.taper([0,0,.35],[0,0,.375],.178,.171,rim,10);
 can.taper([0,0,.375],[0,0,.390],.112,.112,iron,10);
 can.taper([.135,-.055,.16],[.38,-.12,.34],.062,.034,teal);
 can.taper([.37,-.12,.33],[.405,-.132,.36],.034,.091,iron,10);
 can.taper([.405,-.132,.36],[.425,-.14,.38],.092,.086,rim,10);
 for(const [dy,dz] of [[-.043,0],[.043,0],[0,-.04],[0,.04],[0,0]])
  can.taper([.425,-.14+dy,.38+dz],[.433,-.14+dy,.388+dz],.012,.011,iron,5);
 const loop=[[-.15,0,.11],[-.31,0,.15],[-.37,0,.29],[-.30,0,.42],[-.14,0,.42],[-.03,0,.38]];
 loop.slice(1).forEach((p,i)=>can.taper(loop[i],p,.027,.027,teal,8));
 // A hoe laid on the ground so it never reads as another interaction point.
 hoe.taper([-.55,.18,.055],[.47,-.11,.1],.029,.025,cut);
 hoe.taper([.45,-.10,.090],[.54,-.135,.061],.04,.036,iron);
 hoe.box(.55,-.175,.026,.185,.18,.028,iron);
 hoe.box(.55,-.263,.020,.185,.023,.028,rim);
 return [crate.mesh('harvest-crate'),can.mesh('watering-can'),hoe.mesh('garden-hoe')];
}
