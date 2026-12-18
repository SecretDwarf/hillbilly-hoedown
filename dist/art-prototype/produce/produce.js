// Original low-poly farm ingredients, all dimensions local, Z up.
// Each state is a replaceable mesh (not a simulation of cutting or cooking).
export const PRODUCE_CATALOG={
 egg:{label:'Egg',states:['whole','cracked'],use:'Hen house, baking'},
 carrot:{label:'Carrot',states:['whole','sliced'],use:'Harvest, carrot heist, cooking'},
 potato:{label:'Potato',states:['whole','diced'],use:'Harvest and stew'},
 corn:{label:'Corn',states:['husk','shucked'],use:'Harvest, feed and cooking'},
 pumpkin:{label:'Pumpkin',states:['whole','wedge'],use:'Harvest and baking'},
 apple:{label:'Apple',states:['whole','halves'],use:'Orchard, pie filling'},
 watermelon:{label:'Watermelon',states:['whole','slice'],use:'Watermelon Ferry and food games'},
 milk:{label:'Milk jug',states:['sealed','open'],use:'Milking, butter and baking'}
};
const tau=2*Math.PI,leaf=[.25,.48,.20],leafLight=[.43,.65,.24],stem=[.42,.28,.14],cream=[.97,.91,.73];
function builder(){
 const out=[],sub=(a,b)=>a.map((x,i)=>x-b[i]);
 function tri(a,b,c,col){const u=sub(b,a),v=sub(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],mag=Math.hypot(...n)||1,shade=.78+.22*Math.max(0,(-.42*n[0]+.53*n[1]+.75*n[2])/mag);for(const p of [a,b,c])out.push(...p,...col.map(x=>x*shade));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function ellipsoid(center,r,n=12,rows=7,col,warp=()=>1,color=()=>col){
  const p=(j,i)=>{const a=Math.PI*j/rows,b=tau*i/n,w=warp(a,b);return [center[0]+r[0]*Math.sin(a)*Math.cos(b)*w,center[1]+r[1]*Math.sin(a)*Math.sin(b)*w,center[2]-r[2]*Math.cos(a)]};
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=p(j,i),b=p(j,i+1),c=p(j+1,i+1),d=p(j+1,i),k=color(j,i);if(j>0)tri(a,b,d,k);if(j<rows-1)tri(b,c,d,k);}
 }
 function lathe(rings,col,n=12,origin=[0,0,0]){
  const p=(j,i)=>{const a=tau*i/n;return [origin[0]+rings[j][0]*Math.cos(a),origin[1]+rings[j][0]*Math.sin(a),origin[2]+rings[j][1]]};
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col);
 }
 function leafShape(a,b,w,col){const mid=a.map((x,i)=>(x+b[i])/2),d=sub(b,a),l=Math.hypot(d[0],d[1])||1,u=[-d[1]/l*w,d[0]/l*w,0],p=mid.map((x,i)=>x+u[i]),q=mid.map((x,i)=>x-u[i]),ridge=[mid[0],mid[1],mid[2]+w*.25];tri(a,p,ridge,col);tri(p,b,ridge,col);tri(b,q,ridge,leafLight);tri(q,a,ridge,leafLight);tri(a,q,p,col);tri(q,b,p,col);}
 function box(x,y,z,r,c){let p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(q=>[x+q[0]*r[0],y+q[1]*r[1],z+q[2]*r[2]]);for(const f of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(...f.map(i=>p[i]),c);}
 return {tri,quad,ellipsoid,lathe,leafShape,box,data:()=>new Float32Array(out)};
}
export function produceMesh({type='egg',state}={}){
 const spec=PRODUCE_CATALOG[type];if(!spec)throw Error('Unknown ingredient');state??=spec.states[0];if(!spec.states.includes(state))throw Error('Unknown ingredient state');
 const b=builder(),{tri,quad,ellipsoid,lathe,leafShape,box}=b;
 const whole=state===spec.states[0],orange=[.95,.42,.105],gold=[.94,.72,.16],red=[.78,.18,.12],green=[.23,.52,.23],flesh=[.91,.24,.28],rind=[.72,.85,.43];
 if(type==='egg'){
  if(whole)ellipsoid([0,0,.15],[.105,.105,.15],12,8,[.91,.84,.71],a=>1+.10*Math.cos(a));
  else{
   // Two open, jagged shell halves with a pale inner surface and separate yolk.
   for(const x of [-.14,.14]){
    const o=[x,0,.02],r=.103,p=(i,h,k)=>[o[0]+r*k*Math.cos(i*tau/12),o[1]+r*k*Math.sin(i*tau/12),o[2]+h];
    for(let i=0;i<12;i++){let j=i+1,z=.093+(i%2)*.035,w=.093+(j%2)*.035;quad(p(i,0,.28),p(j,0,.28),p(j,w,1),p(i,z,1),[.91,.84,.71]);quad(p(i,z,1),p(j,w,1),p(j,w-.006,.92),p(i,z-.006,.92),cream);quad(p(i,z-.006,.92),p(j,w-.006,.92),p(j,.012,.24),p(i,.012,.24),cream);tri([x,0,.02],p(i,0,.28),p(j,0,.28),cream);}
   }
   ellipsoid([0,-.17,.018],[.13,.091,.018],12,4,[.94,.91,.78]);ellipsoid([0,-.17,.037],[.055,.052,.03],12,5,[1,.71,.12]);
  }
 }else if(type==='carrot'){
  if(whole){lathe([[0,0],[.025,.04],[.045,.16],[.07,.31],[.076,.44],[.055,.51],[0,.52]],orange,10);
   for(let i=0;i<5;i++){let a=i*tau/5;leafShape([0,0,.50],[.13*Math.cos(a),.13*Math.sin(a),.72+(i%2)*.06],.032,leaf);}
   for(let i=0;i<3;i++){const z=.19+i*.09;box(0,-(.050+i*.007),z,[.028,.003,.004],[.75,.30,.07]);}
  }else for(let i=0;i<5;i++){let x=(i%3-1)*.13,y=(i<3?-.07:.07);lathe([[0,.006],[.061,.006],[.061,.045],[0,.045]],orange,10,[x,y,0]);lathe([[0,.046],[.037,.046]],[1,.56,.19],10,[x,y,0]);}
 }else if(type==='potato'){
  if(whole){ellipsoid([0,0,.115],[.18,.13,.115],12,7,[.66,.47,.27],(a,t)=>1+.055*Math.sin(3*t+2*a));for(const [x,y,z] of [[.05,.10,.17],[-.08,.08,.20],[.13,-.05,.17],[-.09,-.08,.17]])ellipsoid([x,y,z],[.013,.012,.009],6,3,[.47,.31,.19]);}
  else for(let i=0;i<6;i++){let x=(i%3-1)*.11,y=(Math.floor(i/3)-.5)*.10;box(x,y,.05,[.044,.042,.05],[.91,.81,.59]);}
 }else if(type==='corn'){
  ellipsoid([0,0,.25],[.085,.085,.25],12,9,[.91,.65,.12],a=>.8+.2*Math.sin(a));
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){let a=i*tau/8+(j%2)*.13,z=.072+j*.064,r=.077*Math.sqrt(Math.max(.3,1-((z-.24)/.25)**2));ellipsoid([r*Math.cos(a),r*Math.sin(a),z],[.029,.029,.037],4,3,(i+j)%5===0?[1,.81,.25]:gold);}
  if(whole){for(let i=0;i<5;i++){const a=i*tau/5;const p=(z,r,t)=>[r*Math.cos(a+t),r*Math.sin(a+t),z];const layers=[[.02,.04,.30],[.14,.107,.69],[.28,.117,.61],[.39,.101,.39],[.48+(i%2)*.03,.09,.02]];for(let j=0;j<layers.length-1;j++){const [z,r,w]=layers[j],[Z,R,W]=layers[j+1];for(const sign of [-1,1])quad(p(z,r,0),p(z,r,sign*w),p(Z,R,sign*W),p(Z,R,0),i%2?leaf:leafLight);}}}
 }else if(type==='pumpkin'){
  if(whole){ellipsoid([0,0,.20],[.29,.29,.20],24,8,orange,(a,t)=>1+.075*Math.cos(t*8));lathe([[.054,.38],[.045,.45],[.035,.48],[0,.48]],stem,8);leafShape([.02,0,.43],[.18,.06,.42],.065,leaf);}
  else{
   // Wedge bounded by two flat exposed cut faces and the curved outer skin.
   const N=8,p=(i,r)=>{let a=-.8+i*1.6/N;return [r*Math.sin(a),0,.03+r*Math.cos(a)]};
   for(let i=0;i<N;i++){const a=p(i,.28),c=p(i+1,.28),d=p(i,.25),e=p(i+1,.25);const y=(q,t)=>[q[0],t,q[2]];quad(y(a,-.08),y(c,-.08),y(c,.08),y(a,.08),orange);for(const t of [-.08,.08]){quad(y(a,t),y(c,t),y(e,t),y(d,t),[.97,.59,.19]);quad(y(d,t),y(e,t),[0,t,.03],[0,t,.03],gold);}}
   for(const i of [0,N]){let a=p(i,.28);quad([0,-.08,.03],[0,.08,.03],[a[0],.08,a[2]],[a[0],-.08,a[2]],gold);}for(let i=0;i<3;i++)ellipsoid([(i-1)*.04,-.088,.15],[.012,.006,.023],8,4,cream);
  }
 }else if(type==='apple'){
  if(whole){ellipsoid([0,0,.16],[.16,.16,.16],18,8,red,(a,t)=>1+.04*Math.cos(5*t));lathe([[.018,.305],[.015,.366],[0,.367]],stem,7);leafShape([0,0,.35],[.12,.03,.36],.04,leaf);}
  else{ // two cut-faced halves.
   for(const x of [-.17,.17]){const n=12,p=(a,r,y)=>[x+r*Math.cos(a),y,.14+r*Math.sin(a)];for(let i=0;i<n;i++){let a=tau*i/n,c=tau*(i+1)/n;tri([x,-.001,.14],p(a,.125,-.001),p(c,.125,-.001),cream);quad(p(a,.125,-.001),p(c,.125,-.001),p(c,.14,0),p(a,.14,0),red);quad(p(a,.14,0),p(c,.14,0),p(c,.10,.08),p(a,.10,.08),red);tri([x,.14,.14],p(a,.10,.08),p(c,.10,.08),red);}for(const z of [.115,.17])ellipsoid([x+.012,-.005,z],[.009,.008,.018],6,3,stem);}
  }
 }else if(type==='watermelon'){
  if(whole)ellipsoid([0,0,.24],[.38,.27,.24],24,10,green,()=>1,(j,i)=>i%6<2?[.12,.34,.15]:[.31,.57,.25]);
  else{
   const p=(i,r,y)=>{let a= -Math.PI/2+i*Math.PI/16;return [r*Math.sin(a),y,r*Math.cos(a)+.025]};
   for(let i=0;i<16;i++){const a=p(i,.32,-.063),c=p(i+1,.32,-.063),d=p(i,.32,.063),e=p(i+1,.32,.063);quad(a,c,e,d,green);for(const y of [-.063,.063]){quad(p(i,.32,y),p(i+1,.32,y),p(i+1,.29,y),p(i,.29,y),rind);tri([0,y,.025],p(i,.29,y),p(i+1,.29,y),flesh);}}quad([-.32,-.063,.025],[.32,-.063,.025],[.32,.063,.025],[-.32,.063,.025],flesh);
   for(const y of [-.067,.067])for(const [x,z] of [[-.17,.12],[-.085,.20],[0,.13],[.09,.20],[.18,.115]])ellipsoid([x,y,z],[.009,.004,.014],6,3,[.20,.15,.12]);
  }
 }else if(type==='milk'){
  // Chunky reusable farmhouse glass bottle, neck and colored paper band.
  const glass=[.91,.92,.82],blue=[.27,.48,.65];lathe([[0,.02],[.125,.02],[.145,.045],[.145,.285],[.11,.34],[.065,.37],[.063,.46],[.08,.465],[.08,.49],[.058,.49],[.057,.46],[.055,.40],[.09,.35],[.13,.28],[.13,.05],[0,.05]],glass);
  lathe([[.145,.13],[.149,.137],[.149,.24],[.145,.247]],blue);
  box(0,-.147,.19,[.075,.004,.037],[.98,.94,.75]);box(0,.147,.19,[.075,.004,.037],[.98,.94,.75]);
  if(whole)lathe([[.08,.465],[.085,.475],[.085,.505],[0,.505]],blue);else lathe([[0,.45],[.056,.45]],[.99,.97,.89]);
 }
 // Drop coincident/zero-area cap triangles before export.
 const raw=b.data(),clean=[];for(let i=0;i<raw.length;i+=18){const u=[0,1,2].map(j=>raw[i+6+j]-raw[i+j]),v=[0,1,2].map(j=>raw[i+12+j]-raw[i+j]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10)for(let j=0;j<18;j++)clean.push(raw[i+j]);}
 const data=new Float32Array(clean),low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){low[j]=Math.min(low[j],data[i+j]);high[j]=Math.max(high[j],data[i+j]);}
 // Ground all meshes, including prepared variants.
 for(let i=2;i<data.length;i+=6)data[i]-=low[2];high[2]-=low[2];low[2]=0;
 return {type,state,data,triangles:data.length/18,bounds:{min:low,max:high},grip:[(low[0]+high[0])/2,(low[1]+high[1])/2,high[2]*.5],carry:type==='watermelon'&&whole?'two-hand':'one-hand'};
}
