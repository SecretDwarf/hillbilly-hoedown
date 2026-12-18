import {vegetationMesh} from '../vegetation/vegetation.js';
export const BED_STATES=Object.freeze(['sprouts','ripe','harvested','trampled']);
export const BED_CROPS=Object.freeze(['corn','wheat']);
const soil=[.34,.23,.14],edge=[.46,.33,.21],stake=[.56,.39,.23];
const palette={sprouts:[.52,.70,.28],ripe:[.90,.71,.26],harvested:[.78,.53,.27],trampled:[.53,.47,.36]};
const random=(a,b)=>{const n=Math.sin(a*39.02+b*17.13)*14598.7;return n-Math.floor(n);};
export function gardenBedMesh({crop='corn',state='ripe',seed=17,rows=5,columns=5}={}){
 if(!BED_CROPS.includes(crop)||!BED_STATES.includes(state)||!Number.isFinite(seed)||![rows,columns].every(v=>Number.isInteger(v)&&v>=2&&v<=6))throw RangeError('Invalid garden bed options');
 const d=[],plantRanges=[],spacing=.58;
 const tri=(a,b,c,t)=>d.push(...a,...t,...b,...t,...c,...t);
 const quad=(a,b,c,e,t)=>{tri(a,b,c,t);tri(a,c,e,t);};
 function box(x,y,z,w,l,h,t){
  const a=[x-w/2,y-l/2,z],b=[x+w/2,y-l/2,z],c=[x+w/2,y+l/2,z],e=[x-w/2,y+l/2,z],at=[a[0],a[1],z+h],bt=[b[0],b[1],z+h],ct=[c[0],c[1],z+h],et=[e[0],e[1],z+h];
  quad(a,b,bt,at,t);quad(b,c,ct,bt,t);quad(c,e,et,ct,t);quad(e,a,at,et,t);quad(at,bt,ct,et,t.map(v=>Math.min(1,v*1.12)));
 }
 function plant(x,y,i,j,style){
  const n=i*11+j,ripe=style==='ripe',sprout=style==='sprouts';
  const start=d.length,source=vegetationMesh({type:crop,seed:seed+n,growth:sprout?.34:style==='trampled'?.82:1,produce:ripe}).data;
  for(let k=0;k<source.length;k+=6){
   const [px,py,pz]=[source[k],source[k+1],source[k+2]],flat=style==='trampled';
   const sx=flat?pz*.39*(i%2?1:-1):0,sy=flat?pz*.19:0;
   d.push(x+px*.79+sx,y+py*.79+sy,.055+pz*(flat?.17:.79),source[k+3]*(flat?.70:1),source[k+4]*(flat?.75:1),source[k+5]);
  }
  if(style!=='trampled')plantRanges.push([start,d.length]);
 }
 for(let j=0;j<rows;j++){
  const y=(j-(rows-1)/2)*spacing;
  box(0,y,.014,columns*spacing-.08,.34,.035,soil.map(v=>v*(j%2?.93:1)));
  for(let i=0;i<columns;i++){
   const x=(i-(columns-1)/2)*spacing;
   if(state==='harvested'){
    box(x+.04,y-.01,.049,.047,.055,.065+random(i,seed)*.045,crop==='corn'?[.55,.48,.23]:[.71,.55,.27]);
    if((i+j)%3===0)box(x-.10,y+.06,.050,.19,.045,.026,[.71,.55,.28]);
   }else if(state==='trampled'){
    const crossing=Math.abs(i-j)<=1;
    if(!crossing||random(i+j*5,seed)>.39)plant(x,y,i,j,crossing?'trampled':'ripe');
    if(crossing)box(x+.13,y-.11,.051,.24,.13,.013,edge);
   }else if(state==='ripe'||(i+j)%5!==0)plant(x,y,i,j,state);
  }
 }
 const left=-columns*spacing*.5,right=-left,front=rows*spacing*.5;
 for(const x of [left,right])box(x,front,.02,.075,.075,.42,stake);
 box(left,front,.33,.25,.062,.11,palette[state]);
 // Crop markers identify the bed by shape as well as color.
 const bandCount=crop==='corn'?1:2;
 for(let i=0;i<bandCount;i++)box(left-.07+i*.13,front+.037,.358,.053,.013,.047,[.98,.88,.67]);
 if(state==='harvested'){
  box(right-.30,front-.10,.02,.38,.28,.14,edge);
  for(let i=0;i<3;i++)box(right-.40+i*.09,front-.10,.16,.067,.15,.039,palette.ripe);
 }
 const data=new Float32Array(d),fixed=[],plants=[];let cursor=0;
 for(const [start,end] of plantRanges){fixed.push(data.subarray(cursor,start));plants.push(data.subarray(start,end));cursor=end;}
 fixed.push(data.subarray(cursor));
 const merge=parts=>{const out=new Float32Array(parts.reduce((n,p)=>n+p.length,0));let i=0;for(const p of parts){out.set(p,i);i+=p.length;}return out;};
 return {data,crop,state,staticData:merge(fixed),plantData:merge(plants)};
}

