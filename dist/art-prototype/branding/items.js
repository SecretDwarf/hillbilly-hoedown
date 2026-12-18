// Selected team-owned items; ordinary scenery remains unbranded.
import {brandStampMesh,curvedBrandSurface,mergeBrandMesh} from './branding.js';
import {crateMesh} from '../crate/crate.js';
import {barrelMesh} from '../barrel/barrel.js';
export const TEAM_ITEM_TYPES=['crate','barrel','flag'];
function identityColor(identity){if(!identity||!/^#[0-9a-f]{6}$/i.test(identity.color))throw Error('Invalid team identity');return [1,3,5].map(i=>parseInt(identity.color.slice(i,i+2),16)/255);}
function flatBox(data,x0,x1,y0,y1,z0,z1,col){const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];for(const q of [[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h],[e,f,g,h]])for(const p of [q[0],q[1],q[2],q[0],q[2],q[3]])data.push(...p,...col);}
export function teamItemMesh({type='crate',identity}={}){
 const color=identityColor(identity),brand=identity.brand;
 if(type==='crate'){
  // Removable front identification plate, clear of the existing diagonal brace.
  const base=crateMesh(),plate=[];flatBox(plate,-.25,.25,.417,.435,.21,.46,[.82,.65,.39]);flatBox(plate,-.25,.25,.435,.441,.21,.235,color);
  const stamp=brandStampMesh({brand,surface:(u,v)=>[(50-u)*.0028,.442,.345+(50-v)*.0025],ink:[.28,.17,.08],width:7});
  return mergeBrandMesh(mergeBrandMesh(base,{data:new Float32Array(plate)},identity),stamp,identity);
 }
 if(type==='barrel'){
  const base=barrelMesh(),rings=[[.02,.304]].map(([z,r])=>[r,z]).concat([[.329,.11],[.377,.29],[.398,.47],[.377,.65],[.329,.83],[.304,.93]]);
  const stamp=brandStampMesh({brand,surface:curvedBrandSurface({rings,zCenter:.485,zScale:.0028,angleScale:.0088,offset:.006}),ink:[.29,.17,.09],bevel:[.80,.61,.37],width:7});
  // Use a narrow colored top band, not a solid recolor that hides the wood.
  const strip=[];for(let i=0;i<20;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10,r=.333;const p=[a,b].map(t=>[[r*Math.cos(t),r*Math.sin(t),.817],[r*Math.cos(t),r*Math.sin(t),.845]]);for(const q of [p[0][0],p[1][0],p[1][1],p[0][0],p[1][1],p[0][1]])strip.push(...q,...color);}
  return mergeBrandMesh(mergeBrandMesh(base,{data:new Float32Array(strip)},identity),stamp,identity);
 }
 if(type==='flag'){
  const data=[];flatBox(data,-.36,-.29,-.045,.045,0,1.6,[.48,.33,.19]);flatBox(data,-.39,-.26,-.08,.08,1.6,1.66,[.76,.58,.29]);
  // Double-sided rigid low-poly pennant with a V notch.
  const q=[[-.29,.015,1.53],[.57,.015,1.53],[.41,.015,1.24],[.57,.015,.95],[-.29,.015,.95]];
  for(const [a,b,c] of [[0,1,2],[0,2,4],[4,2,3]])for(const i of [a,b,c])data.push(...q[i],...color);
  const ink=identity.ink==='#382c1b'?[.22,.17,.11]:[.99,.95,.82],stamp=brandStampMesh({brand,surface:(u,v)=>[(50-u)*.0050+.09,.020,1.245+(50-v)*.0050],ink,width:7.5});
  return mergeBrandMesh({data:new Float32Array(data)},stamp,identity);
 }
 throw Error('Unknown team item');
}
