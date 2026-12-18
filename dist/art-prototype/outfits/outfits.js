// Original accessory meshes for the existing simplified farmer.
// Keeps the original face, proportions, shader coordinates, and wave ranges.
// Team identity stays on shirt and hat (and existing hair ties), no logos.
import {simplifiedFarmer,TEAM_COLORS,FARMER_STYLES} from '../farmer.js';
export const OUTFIT_SLOTS={
 hat:{straw:'Straw hat',cap:'Baseball cap',chef:'Chef toque',helmet:'Bike helmet',rain:'Rain hat',beanie:'Knit beanie',hardhat:'Work hardhat',fairhat:'Fair sun hat'},
 body:{none:'None',apron:'Kitchen apron',workApron:'Work apron',lifevest:'Fishing vest',poncho:'Rain cape',toolbelt:'Tool belt',scarf:'Winter scarf'},
 face:{none:'None',glasses:'Round glasses',goggles:'Safety goggles'},
 hands:{none:'None',gloves:'Work gloves',mittens:'Winter mittens'},
 feet:{none:'Original boots',rubber:'Rain boots',work:'Work boots'},
 back:{none:'None',pack:'Day pack',creel:'Fishing creel'}
};
export const OUTFIT_PRESETS={
 everyday:{label:'Everyday',hat:'straw',body:'none',face:'none',hands:'none',feet:'none',back:'none'},
 ballcap:{label:'Team uniform',hat:'cap',body:'none',face:'none',hands:'none',feet:'none',back:'none'},
 cook:{label:'Pie cook',hat:'chef',body:'apron',face:'none',hands:'none',feet:'none',back:'none'},
 repair:{label:'Workshop',hat:'hardhat',body:'workApron',face:'goggles',hands:'gloves',feet:'work',back:'none'},
 racing:{label:'Bicycle racer',hat:'helmet',body:'none',face:'goggles',hands:'none',feet:'none',back:'none'},
 fishing:{label:'Fishing',hat:'cap',body:'lifevest',face:'none',hands:'none',feet:'rubber',back:'creel'},
 rainy:{label:'Rainy day',hat:'rain',body:'poncho',face:'none',hands:'none',feet:'rubber',back:'none'},
 winter:{label:'Cold weather',hat:'beanie',body:'scarf',face:'none',hands:'mittens',feet:'work',back:'none'},
 fairVolunteer:{label:'Fair volunteer',hat:'fairhat',body:'none',face:'none',hands:'none',feet:'none',back:'none'},
 explorer:{label:'Farm explorer',hat:'straw',body:'toolbelt',face:'glasses',hands:'none',feet:'work',back:'pack'}
};
const light=[.83,.64,.39],ink=[.20,.22,.20],leather=[.40,.25,.13],canvas=[.87,.82,.65],cream=[.97,.93,.81],iron=[.43,.47,.45],gold=[.94,.70,.24],rain=[.91,.72,.24],olive=[.44,.52,.31],wool=[.78,.70,.55],denim=[.27,.47,.66];
const TAU=2*Math.PI;
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 function tri(a,b,c,col){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;const shade=.78+.22*Math.max(0,(-.43*n[0]+.52*n[1]+.74*n[2])/l);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function rod(a,b,r1,r2,col,n=8){if(Array.isArray(r2)){if(Number.isInteger(col))n=col;col=r2;r2=r1;}const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u),p=(q,r,i)=>q.map((x,k)=>x+r*(u[k]*Math.cos(i*TAU/n)+v[k]*Math.sin(i*TAU/n)));for(let i=0;i<n;i++){quad(p(a,r1,i),p(a,r1,i+1),p(b,r2,i+1),p(b,r2,i),col);tri(a,p(a,r1,i+1),p(a,r1,i),col);tri(b,p(b,r2,i),p(b,r2,i+1),col);}}
 function path(p,r,col,n=6){for(let i=1;i<p.length;i++)rod(p[i-1],p[i],r,r,col,n);}
 function lathe(rings,col,n=16,o=[0,0,0]){let p=(j,i)=>[o[0]+rings[j][0]*Math.cos(i*TAU/n),o[1]+rings[j][0]*Math.sin(i*TAU/n),o[2]+rings[j][1]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);}
 function append(data,pos=[0,0,0],angle=0,tilt=0,scale=1){const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt);for(let i=0;i<data.length;i+=6){const x=data[i],y=data[i+1]*u-data[i+2]*v,z=data[i+1]*v+data[i+2]*u;out.push((x*c-y*s)*scale+pos[0],(x*s+y*c)*scale+pos[1],z*scale+pos[2],data[i+3],data[i+4],data[i+5]);}}
 return {tri,quad,box,rod,path,lathe,append,finish:()=>new Float32Array(out)};
}
function shape(b,x,y,z,rings,col,n=12,rounded=1){const p=(j,i)=>{const a=(i+.5)*TAU/n,t=v=>Math.sign(v)*Math.abs(v)**rounded;return [x+rings[j][1]*t(Math.cos(a)),y+rings[j][2]*t(Math.sin(a)),z+rings[j][0]];};for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)b.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);for(let i=0;i<n;i++){b.tri([x,y,z+rings[0][0]],p(0,i+1),p(0,i),col);b.tri([x,y,z+rings.at(-1)[0]],p(rings.length-1,i),p(rings.length-1,i+1),col);}}
function oval(b,x,y,z,rx,ry,rz,col,n=10){shape(b,x,y,z,[[-rz,rx*.35,ry*.35],[-rz*.63,rx*.83,ry*.83],[0,rx,ry],[rz*.65,rx*.83,ry*.83],[rz,rx*.35,ry*.35]],col,n);}
function band(b,z0,z1,rx,ry,col){shape(b,0,-.014,0,[[z0,rx,ry],[z1,rx*.98,ry*.98]],col,16,.88);}
function pocket(b,x,y,z,w,h,col){b.box(x-w/2,x+w/2,y,y+.020,z-h/2,z+h/2,col);b.box(x-w/2,x+w/2,y+.02,y+.026,z+h/2-.013,z+h/2,leather);}
function straps(b,points,col,r=.018){for(let i=1;i<points.length;i++)b.rod(points[i-1],points[i],r,col,6);}
function goggles(b,type){for(const side of [-1,1]){const x=.076*side,y=.195,z=1.067,R=type==='glasses'?.049:.058,r=R-.012,n=14,p=(a,r,y)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r*.87];for(let i=0;i<n;i++){let a=i*TAU/n,c=(i+1)*TAU/n;b.quad(p(a,R,y),p(c,R,y),p(c,r,y+.012),p(a,r,y+.012),type==='glasses'?ink:iron);if(type==='goggles')b.quad(p(a,R,y),p(c,R,y),p(c,R,y-.025),p(a,R,y-.025),ink);}b.rod([x+side*R,.192,z],[side*.187,.015,z+.012],.009,ink,6);}b.rod([-.024,.220,1.080],[.024,.220,1.080],.009,ink,6);}
function accessory(slot,id,team){const b=builder(),col=TEAM_COLORS[team].shirt,{box,rod,quad,path}=b;
 if(slot==='hat'){
  if(id==='chef'){band(b,1.165,1.236,.190,.172,col);shape(b,0,-.014,0,[[1.232,.185,.17],[1.29,.218,.205],[1.39,.229,.207],[1.44,.165,.153],[1.455,.11,.11]],cream,12,.82);for(let i=0;i<6;i++){let a=i*TAU/6;oval(b,.156*Math.cos(a),-.014+.14*Math.sin(a),1.365,.077,.073,.073,cream,8);}}
  else if(id==='helmet'){shape(b,0,-.014,0,[[1.151,.195,.180],[1.185,.225,.198],[1.247,.216,.196],[1.303,.172,.16],[1.336,.10,.11]],col,14,.84);band(b,1.153,1.177,.224,.197,ink);for(const x of [-.09,0,.09])box(x-.018,x+.018,-.045,.038,1.305,1.338,ink);for(const s of [-1,1])straps(b,[[s*.19,.005,1.175],[s*.205,.025,1.06],[s*.16,.075,.99]],ink,.008);}
  else if(id==='rain'){shape(b,0,-.014,0,[[1.165,.25,.235],[1.178,.283,.258],[1.194,.25,.235],[1.211,.20,.184]],rain,16);shape(b,0,-.014,0,[[1.188,.184,.169],[1.25,.19,.177],[1.30,.16,.145],[1.315,.11,.105]],rain,12,.88);band(b,1.205,1.243,.196,.181,col);}
  else if(id==='beanie'){shape(b,0,-.014,0,[[1.16,.193,.175],[1.22,.202,.183],[1.29,.180,.162],[1.343,.122,.117],[1.365,.065,.065]],wool,14,.9);band(b,1.153,1.213,.209,.188,col);oval(b,0,-.014,1.39,.068,.063,.06,wool,10);}
  else if(id==='fairhat'){
   // Natural woven brim/crown, colored team band only. No brand on clothing.
   shape(b,0,-.014,0,[[1.180,.245,.224],[1.195,.306,.276],[1.215,.306,.276],[1.229,.25,.226]],canvas,16,.95);
   shape(b,0,-.014,0,[[1.210,.174,.159],[1.273,.173,.155],[1.325,.146,.127],[1.345,.115,.105]],light,12,.88);
   band(b,1.227,1.273,.181,.164,col);
  }
  else if(id==='hardhat'){shape(b,0,-.014,0,[[1.155,.221,.204],[1.17,.249,.228],[1.190,.219,.199]],col,14,.85);shape(b,0,-.014,0,[[1.18,.199,.184],[1.23,.209,.19],[1.30,.177,.163],[1.346,.096,.098]],gold,14,.85);box(-.031,.031,-.092,.085,1.328,1.357,gold);}
 }else if(slot==='body'){
  if(id==='apron'||id==='workApron'){
   const c=id==='apron'?cream:leather,trim=id==='apron'?canvas:ink;
   const ps=[[-.115,.161,.79],[.115,.161,.79],[.143,.176,.585],[.166,.183,.39],[-.166,.183,.39],[-.143,.176,.585]];
   b.quad(ps[0],ps[1],ps[2],ps[5],c);b.quad(ps[5],ps[2],ps[3],ps[4],c);
   for(const s of [-1,1])straps(b,[[s*.095,.165,.78],[s*.097,.075,.855],[s*.095,-.11,.80],[s*.085,-.155,.68]],trim,.015);
   // Tied waist at upper hip; not a second team-color accent.
   shape(b,0,-.018,0,[[.57,.216,.151],[.608,.213,.15]],trim,12,.65);
   if(id==='apron')pocket(b,0,.182,.53,.155,.10,canvas);else{for(const s of [-1,1])pocket(b,s*.077,.182,.53,.103,.11,ink);rod([-.09,.21,.51],[-.09,.21,.68],.019,iron,6);rod([.085,.21,.49],[.085,.21,.64],.016,gold,6);}
  }else if(id==='lifevest'){
   for(const s of [-1,1]){const x=s*.104;shape(b,x,.152,0,[[.565,.076,.044],[.63,.081,.046],[.75,.081,.043],[.81,.055,.020]],olive,8,.48);pocket(b,x,.199,.64,.107,.087,canvas);straps(b,[[s*.145,.11,.78],[s*.137,-.035,.842],[s*.136,-.15,.76],[s*.135,-.15,.62]],olive,.027);}
   box(-.07,.07,.193,.215,.73,.76,ink);box(-.07,.07,.193,.215,.60,.63,ink);
  }else if(id==='poncho'){
   // A short sleeveless rain cape leaves elbows exposed for the movement rig.
   const rings=[[.55,.235,.208],[.68,.233,.204],[.78,.203,.180],[.87,.115,.112]];
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<14;i++){const a=(i+.5)*TAU/14,c=(i+1.5)*TAU/14;if(Math.abs(Math.sin((a+c)/2))<.35&&j===1)continue;const sq=v=>Math.sign(v)*Math.abs(v)**.54,p=(r,t)=>[r[1]*sq(Math.cos(t)),-.015+r[2]*sq(Math.sin(t)),r[0]];b.quad(p(rings[j],a),p(rings[j],c),p(rings[j+1],c),p(rings[j+1],a),rain);}
   for(const [z,y] of [[.65,.192],[.72,.184],[.79,.166]])oval(b,0,y,z,.014,.012,.014,ink,8);
  }else if(id==='toolbelt'){shape(b,0,-.018,0,[[.535,.221,.153],[.596,.221,.153]],leather,12,.7);box(-.041,.041,.141,.167,.542,.59,iron);box(-.023,.023,.167,.175,.553,.578,leather);for(const s of [-1,1])pocket(b,s*.125,.12,.495,.11,.10,leather);}
  else if(id==='scarf'){shape(b,0,-.014,0,[[.826,.119,.113],[.855,.127,.119],[.880,.116,.107]],wool,12,.8);b.quad([-.10,.142,.856],[-.02,.157,.85],[-.027,.169,.692],[-.105,.164,.675],wool);for(let i=0;i<4;i++)box(-.102+i*.018,-.093+i*.018,.163,.171,.661,.684,leather);}
 }else if(slot==='face')goggles(b,id);
 else if(slot==='hands'){for(const s of [-1,1]){const c=id==='gloves'?leather:wool;shape(b,s*.275,.002,0,[[.468,.053,.064],[.49,.077,.085],[.54,.078,.086],[.58,.071,.078],[.610,.061,.066]],c,10,.43);oval(b,s*.235,.050,.553,.037,.041,.044,c,8);if(id==='gloves')shape(b,s*.267,-.003,0,[[.588,.070,.077],[.615,.070,.076]],ink,10,.48);}}
 else if(slot==='feet'){for(const s of [-1,1]){const c=id==='rubber'?olive:ink;shape(b,s*.115,.020,0,[[.001,.112,.157],[.064,.113,.160],[.117,.110,.150],[.166,.110,.136],[.225,.113,.138],[.255,.114,.139]],c,12,.45);shape(b,s*.115,.020,0,[[.000,.115,.162],[.049,.116,.163]],ink,12,.45);if(id==='rubber')shape(b,s*.115,.020,0,[[.228,.115,.140],[.253,.116,.141]],gold,12,.45);else for(let i=0;i<3;i++)box(s*.115-.038,s*.115+.038,.152,.165,.109+i*.026,.118+i*.026,iron);}}
 else if(slot==='back'){if(id==='pack'){shape(b,0,-.192,0,[[.45,.129,.074],[.49,.153,.112],[.70,.153,.112],[.79,.125,.080]],olive,10,.66);b.box(-.075,.075,-.325,-.302,.48,.58,canvas);b.box(-.075,.075,-.330,-.325,.565,.58,leather);for(const s of [-1,1])straps(b,[[s*.12,-.19,.76],[s*.125,-.04,.85],[s*.13,.128,.77],[s*.115,.147,.57],[s*.10,-.16,.49]],leather,.014);}
  else{shape(b,0,-.196,0,[[.41,.14,.085],[.45,.16,.102],[.65,.18,.115]],light,10,.65);shape(b,0,-.196,0,[[.64,.183,.118],[.68,.18,.115],[.70,.135,.09]],leather,10,.65);straps(b,[[-.14,-.18,.66],[-.13,-.04,.84],[-.08,.14,.76],[.10,.16,.57],[.16,-.13,.45]],leather,.013);}}
 return b.finish();
}
// Identify the exact common original body/face prefix by comparing the two
// existing hats. Both variants differ only after the original head is complete.
function baseWithoutHat(team,style){const a=simplifiedFarmer(team,'straw',style),c=simplifiedFarmer(team,'cap',style);let i=0;while(i<Math.min(a.data.length,c.data.length)&&a.data[i]===c.data[i])i++;const split=Math.floor(i/18)*18;if(split<18||split>=a.data.length||split>=c.data.length)throw Error('Could not locate original hat boundary');return {data:a.data.slice(0,split),waveSections:a.waveSections,triangles:split/18};}
export function outfitMesh({team='red',style='mustache',preset='everyday',overrides={}}={}){
 if(!TEAM_COLORS[team]||!FARMER_STYLES.includes(style)||!OUTFIT_PRESETS[preset])throw Error('Unknown outfit selection');
 const choices={...OUTFIT_PRESETS[preset],...overrides};delete choices.label;for(const [slot,val] of Object.entries(choices)){if(!OUTFIT_SLOTS[slot]||!Object.prototype.hasOwnProperty.call(OUTFIT_SLOTS[slot],val))throw Error('Invalid outfit slot');}
 const original=['straw','cap'].includes(choices.hat)?simplifiedFarmer(team,choices.hat,style):baseWithoutHat(team,style),pieces=[];
 for(const [slot,id] of Object.entries(choices)){if(id==='none'||(slot==='hat'&&['straw','cap'].includes(id)))continue;const data=accessory(slot,id,team);if(data.length)pieces.push({slot,id,data,attachment:slot==='hat'||slot==='face'?'head':slot==='hands'?'hands':slot==='feet'?'feet':'torso'});}
 const data=new Float32Array(original.data.length+pieces.reduce((n,p)=>n+p.data.length,0));data.set(original.data);let at=original.data.length;for(const p of pieces){p.vertexStart=at/6;data.set(p.data,at);at+=p.data.length;p.vertexEnd=at/6;}
 const waveSections=[...original.waveSections];for(const p of pieces)if(p.slot==='hands')waveSections.push([(p.vertexStart+p.vertexEnd)/2,p.vertexEnd,'hand']);
 return {team,style,preset,choices,data,baseData:original.data,parts:pieces,baseWaveSections:original.waveSections,waveSections,triangles:data.length/18};
}
export function standaloneAccessory({slot,id,team='red'}={}){if(!TEAM_COLORS[team]||!OUTFIT_SLOTS[slot]||!Object.prototype.hasOwnProperty.call(OUTFIT_SLOTS[slot],id)||id==='none'||(slot==='hat'&&['straw','cap'].includes(id)))throw Error('Invalid standalone accessory');return {data:accessory(slot,id,team),attachment:slot==='hat'||slot==='face'?'head':slot==='hands'?'hands':slot==='feet'?'feet':'torso'};}

