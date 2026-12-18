// Original modular terrain kit. Z up, 4 game units per tile. No textures or dependencies.
export const TILE_SIZE=4;
export const PORTS=Object.freeze({N:1,E:2,S:4,W:8});
export const TERRAIN_TYPES=['grass','path','field','yard','pond'];
export const TERRAIN_PALETTES={
 summer:{grass:[.62,.73,.43],dirt:[.77,.59,.38],soil:[.48,.31,.20],ridge:[.62,.43,.27],water:[.30,.59,.63],bank:[.69,.59,.38],tuft:[.47,.61,.33]},
 autumn:{grass:[.70,.73,.42],dirt:[.78,.59,.38],soil:[.47,.30,.19],ridge:[.63,.42,.26],water:[.34,.57,.60],bank:[.72,.61,.40],tuft:[.63,.55,.31]}
};
const dirs=[[0,2],[2,0],[0,-2],[-2,0]];
const hash=(x,y,s)=>{const a=Math.sin(x*127.1+y*311.7+s*53.93)*43758.5453;return a-Math.floor(a);};
const tone=(c,f)=>c.map(v=>Math.min(1,v*f));
function segmentDistance(x,y,[a,b]){const t=Math.max(0,Math.min(1,(x*a+y*b)/4));return Math.hypot(x-t*a,y-t*b);}
function fieldDist(x,y){return Math.max(Math.abs(x)-1.65,Math.abs(y)-1.65);}
function pondDist(x,y){return Math.hypot(x/1.45,y/1.12)-1;}
function yardDist(x,y){let a=Math.abs(x)-1.27,b=Math.abs(y)-1.27;return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))-.34;}
export function terrainPortMask(mask,quarterTurns=0){
 if(!Number.isInteger(mask)||mask<0||mask>15||!Number.isInteger(quarterTurns))throw Error('Invalid path mask or rotation');
 let m=mask;for(let i=0;i<((quarterTurns%4)+4)%4;i++)m=((m<<1)|(m>>3))&15;return m;
}
// Water is the only blocked surface; furrows, grass and paths use an identical flat gameplay plane.
export function terrainWalkable(type,x,y){return type!=='pond'||pondDist(x,y)>=0;}
export function terrainTileMesh({type='grass',ports=0,palette='summer',seed=1,detail=true}={}){
 if(!TERRAIN_TYPES.includes(type)||!TERRAIN_PALETTES[palette]||!Number.isInteger(ports)||ports<0||ports>15||!Number.isFinite(seed))throw Error('Invalid terrain options');
 if(type==='path'&&ports===0)throw Error('Path requires at least one port');
 const p=TERRAIN_PALETTES[palette],data=[];let rippleStart=0,rippleEnd=0;
 function tri(a,b,c,col){for(const v of [a,b,c])data.push(...v,...col);}
 function poly(v,c){for(let i=1;i<v.length-1;i++)tri(v[0],v[i],v[i+1],c);}
 // Clip a triangle to either side of a signed distance field. Neighbouring path ports meet at the same width.
 function clip(v,dist,inside){
  const out=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],da=dist(a[0],a[1]),db=dist(b[0],b[1]),ia=inside?da<=0:da>=0,ib=inside?db<=0:db>=0;
   if(ia)out.push(a);if(ia!==ib){const t=da/(da-db);out.push(a.map((q,k)=>q+(b[k]-q)*t));}}
  return out;
 }
 const active=dirs.filter((_,i)=>ports&(1<<i));
 // Absolute width = 1.36 at each edge. No raised curbs or gaps at joins.
 const pathDist=(x,y)=>Math.min(...active.map(d=>segmentDistance(x,y,d)))-.68;
 const dist=type==='path'?pathDist:type==='field'?fieldDist:type==='yard'?yardDist:type==='pond'?(x,y)=>pondDist(x,y)-.20:null;
 const n=12;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=-2+4*i/n,y=-2+4*j/n,s=4/n;
  const A=[x,y,0],B=[x+s,y,0],C=[x+s,y+s,0],D=[x,y+s,0];
  for(const [k,v] of [[0,[A,B,C]],[1,[A,C,D]]]){
   const jitter=.975+.05*hash(i,j,seed+k*9);
   if(!dist){poly(v,tone(p.grass,jitter));continue;}
   poly(clip(v,dist,false),tone(p.grass,jitter));
   const inner=clip(v,dist,true);
   if(type==='pond'){
    poly(clip(inner,pondDist,false),tone(p.bank,jitter));
    poly(clip(inner,pondDist,true),tone(p.water,.98+.04*hash(i,j,seed+12)));
   }else poly(inner,tone(type==='field'?p.soil:p.dirt,jitter));
  }
 }
 if(detail){
  // Flat visual furrows, no physical obstacles.
  if(type==='field')for(let j=0;j<8;j++){
   const y=-1.39+j*.397;for(let i=0;i<7;i++){
    const x=-1.50+i*.43,a=[x,y-.09,.004],b=[x+.41,y-.09,.004],c=[x+.41,y+.09,.004],d=[x,y+.09,.004];
    poly([a,b,c,d],tone(p.ridge,.91+.17*hash(i,j,seed)));
   }
  }
  rippleStart=data.length;
  if(type==='pond')for(let i=0;i<6;i++){
   const x=-.75+hash(i,9,seed)*1.13,y=-.55+hash(i,12,seed)*1.1,l=.18+.23*hash(i,14,seed);
   if(pondDist(x,y)<-.25&&pondDist(x+l,y)<-.15)poly([[x,y,.007],[x+l,y+.025,.007],[x+l*.72,y+.066,.007],[x-.06,y+.04,.007]],tone(p.water,1.27));
  }
  rippleEnd=data.length;
  // Sparse low-poly grass clumps, kept away from edges and play surfaces.
  for(let i=0;i<17;i++){
   const x=-1.77+hash(i,1,seed)*3.54,y=-1.77+hash(i,2,seed)*3.54;
   if(dist&&dist(x,y)<.20)continue;
   for(let j=0;j<3;j++){
    const t=j*2.094+hash(i,j,seed)*.5,dx=Math.cos(t),dy=Math.sin(t),h=.06+.09*hash(i,j+4,seed);
    tri([x-dy*.025,y+dx*.025,.006],[x+dy*.025,y-dx*.025,.006],[x+dx*.07,y+dy*.07,h],tone(p.tuft,.90+.18*hash(i,j+7,seed)));
   }
  }
 }
 return {data:new Float32Array(data),...(type==='pond'?{staticData:new Float32Array([...data.slice(0,rippleStart),...data.slice(rippleEnd)]),rippleData:new Float32Array(data.slice(rippleStart,rippleEnd))}:{}),triangles:data.length/18,ports:type==='path'?ports:0,tileSize:TILE_SIZE};
}
// Example connected loop with central shortcut and different gameplay surfaces.
export const TERRAIN_DEMO=[
 ['path',6,-1,1],['path',14,0,1],['path',12,1,1],['field',0,2,1],
 ['path',5,-1,0],['path',5,0,0],['path',5,1,0],['yard',0,2,0],
 ['path',3,-1,-1],['path',11,0,-1],['path',9,1,-1],['pond',0,2,-1],
 ['grass',0,-1,-2],['grass',0,0,-2],['grass',0,1,-2],['grass',0,2,-2]
];

