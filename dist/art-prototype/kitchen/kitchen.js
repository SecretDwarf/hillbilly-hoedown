// Original low-poly equipment for the shared Hillbilly Hoedown kitchen.
// +Z up; local coordinates, flat vertex colors, ground plane z=0.
export const KITCHEN_TEAMS={neutral:[.43,.37,.29],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const KITCHEN_CATALOG={
 bowl:{label:'Mixing bowl',states:['empty','batter'],use:'Mixing bread, pastry and pie filling',carry:'two-hand',grip:[.24,0,.16],support:[-.24,0,.16]},
 rollingPin:{label:'Rolling pin',states:['ready'],use:'Flattening dough',carry:'two-hand',grip:[.32,0,.085],support:[-.32,0,.085]},
 cuttingBoard:{label:'Cutting board',states:['empty','ingredients'],use:'Chopping and assembly',carry:'two-hand',grip:[.30,0,.04],support:[-.30,0,.04]},
 churn:{label:'Butter churn',states:['rest','raised'],use:'Churning cream into butter',carry:'station',grip:[0,0,.78],support:null},
 fryingPan:{label:'Frying pan',states:['empty','eggs'],use:'Frying and breakfast orders',carry:'one-hand',grip:[.44,0,.09],support:null},
 cookingPot:{label:'Cooking pot',states:['covered','open'],use:'Chili and stew cook-off',carry:'two-hand',grip:[.32,0,.27],support:[-.32,0,.27]},
 bakingTray:{label:'Baking tray',states:['empty','cookies'],use:'Bread baking and cookie recipes',carry:'two-hand',grip:[.39,0,.05],support:[-.39,0,.05]},
 whisk:{label:'Whisk',states:['ready'],use:'Whisking batter and sauces',carry:'one-hand',grip:[0,0,.13],support:null}
};
const wood=[.66,.44,.23],woodLight=[.77,.56,.32],woodDark=[.44,.29,.15],steel=[.54,.57,.55],iron=[.26,.29,.28],cream=[.94,.86,.66],gold=[.90,.65,.27];
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
 function tri(a,b,c,col){let n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-10)return;n=n.map(x=>x/l);const shade=.78+.22*Math.max(0,-.43*n[0]+.52*n[1]+.74*n[2]);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function lathe(rings,col,n=16,o=[0,0,0],axis='z'){
  const p=(j,i)=>{const a=i*Math.PI*2/n,r=rings[j][0],z=rings[j][1],q=[r*Math.cos(a),r*Math.sin(a),z];return (axis==='x'?[q[2],q[0],q[1]]:q).map((x,i)=>x+o[i])};
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);
 }
 function rod(a,b,r1,r2,col,n=8){const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u);function q(p,r,i){let t=i*2*Math.PI/n;return p.map((x,k)=>x+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)))}for(let i=0;i<n;i++){let j=i+1;quad(q(a,r1,i),q(a,r1,j),q(b,r2,j),q(b,r2,i),col);tri(a,q(a,r1,j),q(a,r1,i),col);tri(b,q(b,r2,i),q(b,r2,j),col);}}
 function path(points,r,col,n=6){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,r,col,n)}
 function box(x0,x1,y0,y1,z0,z1,col){const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),col);}
 function slab(poly,z0,z1,col){let a=poly.map(p=>[...p,z0]),b=poly.map(p=>[...p,z1]);for(let i=1;i<a.length-1;i++){tri(a[0],a[i+1],a[i],col);tri(b[0],b[i],b[i+1],col)}for(let i=0;i<a.length;i++)quad(a[i],a[(i+1)%a.length],b[(i+1)%a.length],b[i],col);}
 function octRect(x,y,k){return [[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]];}
 return {tri,quad,lathe,rod,path,box,slab,octRect,data:()=>new Float32Array(out)};
}
export function kitchenMesh({type='bowl',state,team='neutral',phase}={}){
 const spec=KITCHEN_CATALOG[type],accent=KITCHEN_TEAMS[team];if(!spec||!accent)throw Error('Unknown kitchen item or team');state??=spec.states[0];if(!spec.states.includes(state))throw Error('Unknown kitchen item state');
 if(phase!==undefined&&!Number.isFinite(phase))throw Error('Invalid phase');
 const b=builder(),{tri,quad,lathe,rod,path,box,slab,octRect}=b;let grip=[...spec.grip];
 if(type==='bowl'){
  lathe([[0,.025],[.12,.025],[.14,.043],[.18,.075],[.225,.15],[.258,.255],[.275,.28],[.258,.29],[.24,.268],[.208,.16],[.16,.09],[.095,.06],[0,.06]],cream);
  lathe([[.252,.246],[.271,.26],[.278,.28],[.268,.292],[.25,.282]],accent);
  lathe([[.143,.049],[.176,.075],[.182,.089],[.157,.082]],accent);
  if(state==='batter'){lathe([[0,.174],[.201,.174],[.215,.169]],[.88,.68,.37]);lathe([[0,.177],[.11,.177],[.14,.174]],[.94,.77,.45]);}
 }else if(type==='rollingPin'){
  // Barrel on X axis with inset end caps and independent handles.
  lathe([[0,-.23],[.062,-.23],[.08,-.21],[.085,-.17],[.085,.17],[.08,.21],[.062,.23],[0,.23]],woodLight,16,[0,0,.085],'x');
  for(const s of [-1,1]){lathe([[.03,s*.23],[.026,s*.25],[.044,s*.275],[.044,s*.335],[.026,s*.37],[0,s*.37]],wood,10,[0,0,.085],'x');lathe([[.044,s*.285],[.046,s*.29],[.046,s*.315],[.044,s*.32]],accent,10,[0,0,.085],'x');}
  // Thin longitudinal grain marks on the rolling surface.
  for(const a of [.35,1.8,3.5])rod([-.16,.0855*Math.cos(a),.085+.0855*Math.sin(a)],[.16,.0855*Math.cos(a),.085+.0855*Math.sin(a)],.003,.003,wood,5);
 }else if(type==='cuttingBoard'){
  slab(octRect(.33,.22,.034),.015,.064,woodLight);slab(octRect(.32,.21,.03),.005,.024,woodDark);
  for(let j=0;j<5;j++)box(-.29,.29,-.16+j*.075,-.157+j*.075,.064,.066,wood);
  for(const s of [-1,1])box(s*.28-.025,s*.28+.025,-.12,.12,.067,.072,accent);
  if(state==='ingredients'){for(let i=0;i<4;i++)box(-.09+i*.057,-.045+i*.057,-.065,-.016,.066,.112,[.92,.76,.43]);for(let i=0;i<3;i++)lathe([[0,.066],[.036,.066],[.036,.093],[0,.093]],[.93,.42,.12],10,[.02+i*.065,.075,0]);}
 }else if(type==='churn'){
  const N=14;
  // Barrel staves: gently tapered wooden vessel and metal rings.
  for(let i=0;i<N;i++){let a=i*2*Math.PI/N,c=(i+1)*2*Math.PI/N;const p=(t,r,z)=>[r*Math.cos(t),r*Math.sin(t),z];quad(p(a,.176,.025),p(c,.176,.025),p(c,.218,.46),p(a,.218,.46),i%2?wood:woodLight);}
  lathe([[0,.025],[.176,.025],[.177,.05],[0,.05]],woodDark,N);
  for(const [z,r] of [[.075,.184],[.39,.213]])lathe([[r-.004,z],[r+.011,z],[r+.011,z+.037],[r-.004,z+.037]],iron,N);
  lathe([[.20,.456],[.232,.465],[.232,.488],[.052,.488],[.047,.48]],woodLight,N);
  lathe([[.045,.482],[.055,.482],[.055,.518],[.042,.518]],accent,12);
  const lift=phase===undefined?(state==='raised'?.15:0):.15*(1-Math.cos(phase))/2;
  rod([0,0,.20+lift],[0,0,.78+lift],.027,.025,wood,10);
  lathe([[0,.74+lift],[.043,.74+lift],[.049,.765+lift],[.046,.8+lift],[0,.8+lift]],woodLight,12);
  grip=[0,0,.775+lift];
 }else if(type==='fryingPan'){
  lathe([[0,.025],[.205,.025],[.231,.04],[.255,.10],[.256,.13],[.242,.136],[.226,.092],[.202,.052],[0,.052]],iron,20);
  lathe([[.247,.116],[.262,.126],[.262,.14],[.245,.14]],steel,20);
  box(.245,.34,-.035,.035,.068,.105,iron);rod([.32,0,.085],[.57,0,.105],.045,.035,accent,10);
  if(state==='eggs')for(const x of [-.088,.088]){lathe([[0,.058],[.073,.058],[.078,.063],[.063,.071],[0,.071]],[.97,.94,.80],12,[x,.02,0]);lathe([[0,.072],[.031,.072],[.033,.081],[.023,.105],[0,.109]],[.98,.67,.12],12,[x,.02,0]);}
 }else if(type==='cookingPot'){
  lathe([[0,.018],[.22,.018],[.247,.055],[.247,.30],[.26,.32],[.26,.337],[.239,.337],[.23,.30],[.224,.064],[0,.064]],steel,20);
  lathe([[.245,.13],[.253,.134],[.253,.174],[.245,.178]],accent,20);
  for(const s of [-1,1])path([[s*.235,-.07,.25],[s*.31,-.07,.27],[s*.35,-.035,.27],[s*.35,.035,.27],[s*.31,.07,.27],[s*.235,.07,.25]],.022,iron,8);
  if(state==='covered'){lathe([[0,.343],[.23,.343],[.259,.335],[.26,.348],[.22,.368],[.09,.402],[0,.408]],steel,20);lathe([[.045,.40],[.055,.412],[.055,.45],[.035,.46],[0,.46]],accent,12);}
  else{lathe([[0,.233],[.226,.233]],[.64,.30,.13],20);for(let i=0;i<6;i++){let a=i*Math.PI/3,x=.13*Math.cos(a),y=.13*Math.sin(a);box(x-.025,x+.025,y-.019,y+.019,.233,.255,i%2?gold:[.42,.48,.20]);}}
 }else if(type==='bakingTray'){
  const outer=octRect(.42,.27,.035),inside=octRect(.38,.23,.03),base=octRect(.36,.21,.025);
  slab(base,.012,.034,steel);for(let i=0;i<8;i++){let j=(i+1)%8,p=(q,k,z)=>[...q[k],z];quad(p(base,i,.025),p(base,j,.025),p(outer,j,.09),p(outer,i,.09),iron);quad(p(outer,i,.09),p(outer,j,.09),p(inside,j,.091),p(inside,i,.091),steel);quad(p(inside,i,.091),p(inside,j,.091),p(base,j,.035),p(base,i,.035),steel);}
  for(const s of [-1,1])box(s*.395-.022,s*.395+.022,-.11,.11,.09,.108,accent);
  if(state==='cookies')for(let i=0;i<3;i++)for(let j=0;j<2;j++){let x=(i-1)*.22,y=(j-.5)*.22;lathe([[0,.036],[.078,.036],[.083,.046],[.074,.062],[0,.066]],gold,12,[x,y,0]);for(const [dx,dy] of [[-.024,.023],[.03,.016],[0,-.03]])box(x+dx-.009,x+dx+.009,y+dy-.009,y+dy+.009,.064,.073,woodDark);}
 }else if(type==='whisk'){
  rod([0,0,.022],[0,0,.26],.036,.032,wood,10);rod([0,0,.065],[0,0,.18],.041,.041,accent,10);rod([0,0,.236],[0,0,.285],.036,.028,steel,10);
  for(let i=0;i<4;i++){let a=i*Math.PI/4,v=[Math.cos(a),Math.sin(a)],p=(r,z)=>[v[0]*r,v[1]*r,z];path([p(0,.27),p(.06,.32),p(.092,.42),p(.075,.51),p(0,.55),p(-.075,.51),p(-.092,.42),p(-.06,.32),p(0,.27)],.008,steel,5);}
 }
 const data=b.data(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
 return {data,triangles:data.length/18,type,state,team,carry:spec.carry,grip,support:spec.support?[...spec.support]:null,bounds:{min,max}};
}
