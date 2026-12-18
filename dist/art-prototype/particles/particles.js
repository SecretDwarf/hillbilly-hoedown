// Original lightweight world-space particle effects. Visual only; no scoring, collision, or damage.
export const EFFECT_TYPES=['dust','soil','straw','splash','steam','sparkle','confetti','impact','heart','wood','leaf'];
export const EFFECTS={
 dust:{label:'Footstep dust',count:12,life:[.48,.78],speed:[.30,.85],rise:[.20,.55],gravity:-.65,size:[.055,.115],spread:.19,shape:'puff',colors:[[.76,.65,.46],[.83,.73,.55],[.68,.59,.45]]},
 soil:{label:'Dirt burst',count:17,life:[.40,.76],speed:[.45,1.15],rise:[.65,1.15],gravity:-2.7,size:[.035,.085],spread:.09,shape:'chunk',colors:[[.46,.30,.18],[.57,.38,.22],[.66,.46,.29]]},
 straw:{label:'Straw & chaff',count:18,life:[.60,1.0],speed:[.40,1.0],rise:[.48,1.05],gravity:-1.3,size:[.045,.12],spread:.14,shape:'strip',colors:[[.9,.69,.27],[.77,.53,.17],[.98,.78,.36]]},
 splash:{label:'Water splash',count:21,life:[.42,.78],speed:[.45,1.3],rise:[.75,1.45],gravity:-3.2,size:[.045,.10],spread:.10,shape:'drop',colors:[[.38,.76,.87],[.67,.90,.96],[.29,.64,.79]]},
 steam:{label:'Cooking steam',count:9,life:[1.15,1.8],speed:[.02,.13],rise:[.38,.70],gravity:.03,size:[.032,.075],spread:.065,shape:'puff',colors:[[.88,.88,.82],[.96,.94,.88],[.81,.85,.83]]},
 sparkle:{label:'Reward sparkles',count:14,life:[.55,1.0],speed:[.35,.85],rise:[.30,.95],gravity:-.55,size:[.055,.12],spread:.12,shape:'spark',colors:[[1,.83,.24],[1,.95,.66],[.95,.70,.19]]},
 confetti:{label:'Victory confetti',count:48,life:[1.2,2.0],speed:[.45,1.55],rise:[.85,1.75],gravity:-1.1,size:[.055,.11],spread:.2,shape:'strip',colors:[[.77,.24,.19],[.20,.61,.82],[.27,.58,.24],[.96,.65,.16],[.95,.87,.62]]},
 impact:{label:'Comic bonk',count:8,life:[.38,.65],speed:[.58,1.1],rise:[.2,.55],gravity:-.50,size:[.07,.15],spread:.03,shape:'star',colors:[[1,.82,.28],[1,.93,.60],[.91,.62,.19]]},
 wood:{label:'Wood splinters',count:12,life:[.44,.82],speed:[.55,1.20],rise:[.55,1.1],gravity:-2.3,size:[.075,.14],spread:.09,shape:'splinter',colors:[[.56,.34,.15],[.73,.51,.25],[.86,.65,.38]]},
 leaf:{label:'Harvest leaves',count:12,life:[.60,.95],speed:[.32,.75],rise:[.38,.88],gravity:-1.15,size:[.075,.13],spread:.15,shape:'leaf',colors:[[.37,.54,.20],[.55,.69,.24],[.76,.69,.29]]},
 heart:{label:'Granny gift hearts',count:7,life:[.85,1.25],speed:[.10,.34],rise:[.40,.78],gravity:.03,size:[.07,.13],spread:.09,shape:'heart',colors:[[.88,.28,.36],[.95,.48,.49],[.98,.66,.63]]}
};
const PTAU=Math.PI*2,prand=(i,s)=>{const x=Math.sin((i+1)*127.1+(s+13)*73.97)*43758.5453;return x-Math.floor(x);},pmix=(r,t)=>r[0]+(r[1]-r[0])*t;
const pclamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function createParticleSystem({maxParticles=220,reducedMotion=false}={}){
 if(!Number.isInteger(maxParticles)||maxParticles<1||maxParticles>2048)throw Error('Invalid particle budget');
 let particles=[],nextSeed=1;
 function emit(type,{origin=[0,0,0],seed=nextSeed++,strength=1,direction=[0,0],teamColor=null,floor=0}={}){
  const p=EFFECTS[type];if(!p||!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||!Array.isArray(direction)||direction.length!==2||!direction.every(Number.isFinite)||!Number.isFinite(seed)||!Number.isFinite(strength)||strength<0||!Number.isFinite(floor))throw Error('Invalid particle emission');
  if(teamColor&&(!Array.isArray(teamColor)||teamColor.length!==3||!teamColor.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Invalid team color');
  const count=Math.min(maxParticles,Math.round(p.count*pclamp(strength,0,2)*(reducedMotion?.35:1)));
  const motion=reducedMotion?.62:1;
  for(let i=0;i<count;i++){
   const a=prand(i*11,seed)*PTAU,rad=p.spread*Math.sqrt(prand(i*11+1,seed)),speed=pmix(p.speed,prand(i*11+2,seed))*motion,up=pmix(p.rise,prand(i*11+3,seed))*motion;
   const color=teamColor&&type==='confetti'&&i%3!==0?teamColor:p.colors[Math.floor(prand(i*11+4,seed)*p.colors.length)];
   particles.push({type,age:0,life:pmix(p.life,prand(i*11+5,seed)),origin:[origin[0]+Math.cos(a)*rad,origin[1]+Math.sin(a)*rad,origin[2]],velocity:[Math.cos(a)*speed+direction[0]*.5,Math.sin(a)*speed+direction[1]*.5,up],gravity:p.gravity,size:pmix(p.size,prand(i*11+6,seed)),rotation:prand(i*11+7,seed)*PTAU,spin:(prand(i*11+8,seed)*2-1)*7*motion,color:[...color],shape:p.shape,floor});
  }
  if(particles.length>maxParticles)particles=particles.slice(-maxParticles);
  return count;
 }
 function step(dt){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid time step');for(const p of particles)p.age+=dt;particles=particles.filter(p=>p.age<p.life&&(p.origin[2]+p.velocity[2]*p.age+.5*p.gravity*p.age*p.age)>p.floor-.035);}
 function snapshot(){
  return particles.map(p=>{
   const t=p.age,a=t/p.life,fade=Math.min(1,(1-a)*3+.0),grow=p.type==='steam'?.7+a*1.25:p.type==='dust'?(.70+a*.75):1;
   const pos=[p.origin[0]+p.velocity[0]*t,p.origin[1]+p.velocity[1]*t,Math.max(p.floor+.008,p.origin[2]+p.velocity[2]*t+.5*p.gravity*t*t)];
   return {type:p.type,position:pos,size:p.size*grow*Math.max(0,fade),rotation:p.rotation+p.spin*t,color:p.color,shape:p.shape};
  });
 }
 return {emit,step,snapshot,clear(){particles=[];},get count(){return particles.length;},maxParticles};
}
// Mesh adapter for the existing RGB triangle renderer. Billboard shapes face the gameplay camera;
// geometric puffs/chunks are fully 3D. Shrink on expiry so alpha blending isn't required.
export function particleMesh(particles,{yaw=.45,pitch=.70}={}){
 const data=[],right=[-Math.cos(yaw),Math.sin(yaw),0],up=[-Math.sin(yaw)*Math.sin(pitch),-Math.cos(yaw)*Math.sin(pitch),Math.cos(pitch)];
 const tri=(a,b,c,col)=>{for(const p of [a,b,c])data.push(...p,...col);};
 function tint(c,f){return c.map(v=>Math.min(1,v*f));}
 for(const p of particles){
  const [x,y,z]=p.position,s=p.size,cl=p.color;if(s<=0)continue;
  const c=Math.cos(p.rotation),k=Math.sin(p.rotation);
  const face=(u,v)=>{const a=(u*c-v*k)*s,b=(u*k+v*c)*s;return [x+right[0]*a+up[0]*b,y+right[1]*a+up[1]*b,z+up[2]*b];};
  const poly=points=>{for(let i=1;i<points.length-1;i++)tri(face(...points[0]),face(...points[i]),face(...points[i+1]),cl);};
  if(p.shape==='puff'||p.shape==='chunk'){
   const top=[x,y,z+s*.83],bottom=[x,y,z-s*.60];const n=p.shape==='puff'?6:5;
   const points=Array.from({length:n},(_,i)=>{const a=i*PTAU/n+p.rotation;return [x+s*Math.cos(a),y+s*Math.sin(a),z+s*.13*Math.sin(i*2.7)];});
   for(let i=0;i<n;i++){const a=points[i],b=points[(i+1)%n];tri(top,a,b,tint(cl,.95+.05*Math.sin(i)));tri(bottom,b,a,tint(cl,.84+.08*Math.cos(i)));}
  }else if(p.shape==='strip'){
   const w=p.type==='confetti'?.44:.18;const q=[face(-1,-w),face(1,-w),face(1,w),face(-1,w)];tri(q[0],q[1],q[2],cl);tri(q[0],q[2],q[3],tint(cl,.84));
  }else if(p.shape==='splinter'){
   // Broad angular fragments, visually distinct from thin straw.
   const q=[face(-1,-.24),face(.45,-.42),face(1,.28),face(-.55,.45)];tri(q[0],q[1],q[2],cl);tri(q[0],q[2],q[3],tint(cl,.76));
  }else if(p.shape==='leaf'){
   const q=[face(-1,0),face(-.15,-.60),face(1,0),face(.15,.60)],mid=face(0,0);tri(q[0],q[1],mid,cl);tri(mid,q[1],q[2],cl);tri(q[0],mid,q[3],tint(cl,.76));tri(mid,q[2],q[3],tint(cl,.76));
  }else if(p.shape==='drop'){
   const t=[x,y,z+s*1.35],b=[x,y,z-s*.66],pts=Array.from({length:5},(_,i)=>{let a=i*PTAU/5+p.rotation;return [x+s*.56*Math.cos(a),y+s*.56*Math.sin(a),z];});
   for(let i=0;i<5;i++){tri(t,pts[i],pts[(i+1)%5],tint(cl,.88+.10*Math.sin(i)));tri(b,pts[(i+1)%5],pts[i],cl);}
  }else if(p.shape==='spark'||p.shape==='star'){
   const n=p.shape==='star'?5:4;const q=Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,r=i%2===0?1.25:.35;return face(Math.cos(a)*r,Math.sin(a)*r);});const mid=face(0,0);for(let i=0;i<q.length;i++)tri(mid,q[i],q[(i+1)%q.length],cl);
  }else if(p.shape==='heart'){
   // Heart stays upright despite other particle spin, with a small flutter.
   const rr=.15*Math.sin(p.rotation),heartFace=(a,b)=>{const u=(a*Math.cos(rr)-b*Math.sin(rr))*s,v=(a*Math.sin(rr)+b*Math.cos(rr))*s;return [x+right[0]*u+up[0]*v,y+right[1]*u+up[1]*v,z+up[2]*v];};
   const q=[[0,.56],[-.42,.9],[-.86,.77],[-1,.36],[-.76,-.08],[0,-.89],[.76,-.08],[1,.36],[.86,.77],[.42,.9]].map(v=>heartFace(...v));const mid=heartFace(0,.1);for(let i=0;i<q.length;i++)tri(mid,q[i],q[(i+1)%q.length],cl);
  }
 }
 return {data:new Float32Array(data),triangles:data.length/18};
}

