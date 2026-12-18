// Original Hillbilly Hoedown sky/weather layers. Purely visual; no score or movement modifiers.
export const WEATHER_TYPES=['clear','cloudy','rain','fog','snow'];
export const WEATHER_PRESETS={
 clear:{cloud:3,cover:.10,wind:.8,sun:1,ambient:1,particles:0,label:'Clear'},
 cloudy:{cloud:8,cover:.58,wind:1.4,sun:.48,ambient:.96,particles:0,label:'Cloudy'},
 rain:{cloud:10,cover:.82,wind:2.2,sun:.30,ambient:.87,particles:85,label:'Rain'},
 fog:{cloud:4,cover:.47,wind:.45,sun:.45,ambient:1.04,particles:0,label:'Fog'},
 snow:{cloud:7,cover:.65,wind:.95,sun:.48,ambient:1.03,particles:60,label:'Snow'}
};
const wclamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const wrand=(i,seed)=>{const a=Math.sin((i+1)*127.13+(seed+9)*73.617)*43758.5453;return a-Math.floor(a);};
const wmix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const wcss=(a,alpha=1)=>'rgba('+a.map(v=>Math.round(wclamp(v)*255)).join(',')+','+alpha+')';
const wmod=(x,m)=>((x%m)+m)%m;
function weatherConfig(type){const w=WEATHER_PRESETS[type];if(!w)throw Error('Unknown weather');return w;}
// Fixed seed for a match/round, so the lobby Easter egg never rerolls per frame.
export function cloudCowEvent({matchSeed=1,completedRounds=0,lobby=false}={}){
 if(!Number.isFinite(matchSeed)||!Number.isInteger(completedRounds)||completedRounds<0)throw Error('Invalid cloud-cow event');
 if(!lobby||completedRounds===0||wrand(completedRounds,matchSeed)>=.12)return null;
 return {id:'cloud-cow-'+matchSeed+'-'+completedRounds,duration:7.5};
}
export function weatherLighting(profile,type='clear'){
 const w=weatherConfig(type),cool=type==='snow'?[.83,.91,1]:type==='rain'?[.79,.87,.97]:[.94,.95,.98];
 return {...profile,ambient:profile.ambient.map((v,i)=>wclamp(v*w.ambient*(1-w.cover*.16+w.cover*.16*cool[i]))),sun:profile.sun.map((v,i)=>v*w.sun),sky:wmix(profile.sky,wmix([.57,.64,.69],[.21,.27,.38],profile.lamp),w.cover*.55),shadow:profile.shadow*w.sun};
}
function polygon(ctx,points,fill){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function wOval(ctx,x,y,rx,ry,col,seed,n=10){const points=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n,r=.92+.08*wrand(i,seed);points.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]);}polygon(ctx,points,col);}
function cloud(ctx,x,y,scale,col,shadow,seed){
 // Low-poly cloud silhouette, broad base and soft angular lobes.
 const lobes=[[-.72,.02,.52,.24],[-.37,-.17,.56,.38],[.08,-.28,.66,.47],[.53,-.05,.58,.29],[.85,.08,.43,.20]];
 for(let i=0;i<lobes.length;i++){const [a,b,rx,ry]=lobes[i];wOval(ctx,x+a*scale,y+b*scale,rx*scale,ry*scale,col,seed+i*7,12);}
 polygon(ctx,[[x-scale,y+scale*.12],[x-scale*.4,y+scale*.25],[x+scale*.63,y+scale*.25],[x+scale*1.16,y+scale*.1],[x+scale*.42,y+scale*.13],[x-scale*.23,y+scale*.08]],shadow);
}
// Cow shape assembled from the same faceted cloud lobes. No borrowed art or branding.
function ghostCow(ctx,x,y,s,alpha,moon){
 ctx.save();ctx.globalAlpha=alpha;const main=wcss(wmix([.97,.97,.91],[.76,.87,.98],moon)),shade=wcss(wmix([.74,.80,.82],[.53,.69,.87],moon));
 // Four wispy legs; far legs slightly darker.
 for(const [a,b] of [[-.45,.19],[.37,.18],[-.20,.24],[.57,.20]]){
  polygon(ctx,[[x+a*s,y+b*s],[x+(a+.19)*s,y+b*s],[x+(a+.14)*s,y+.53*s],[x+(a+.02)*s,y+.67*s],[x+(a-.04)*s,y+.57*s]],a<0?shade:main);
 }
 // Cloudlike tail, torso, shoulders, neck, muzzle and little horns.
 polygon(ctx,[[x-.73*s,y-.02*s],[x-.98*s,y-.29*s],[x-1.05*s,y-.5*s],[x-.97*s,y-.55*s],[x-.86*s,y-.29*s],[x-.64*s,y-.10*s]],main);
 wOval(ctx,x-.18*s,y-.02*s,.83*s,.34*s,main,44,14);wOval(ctx,x-.48*s,y-.09*s,.44*s,.38*s,main,42,12);wOval(ctx,x+.35*s,y-.08*s,.45*s,.36*s,main,43,12);
 wOval(ctx,x+.63*s,y-.15*s,.32*s,.31*s,main,41,12);wOval(ctx,x+.91*s,y-.03*s,.33*s,.23*s,main,77,12);
 polygon(ctx,[[x+.52*s,y-.31*s],[x+.36*s,y-.55*s],[x+.42*s,y-.62*s],[x+.65*s,y-.36*s]],main);
 polygon(ctx,[[x+.81*s,y-.31*s],[x+.96*s,y-.56*s],[x+1.03*s,y-.56*s],[x+.97*s,y-.33*s]],main);
 polygon(ctx,[[x+.46*s,y-.2*s],[x+.25*s,y-.31*s],[x+.28*s,y-.15*s],[x+.46*s,y-.08*s]],shade);
 wOval(ctx,x+.80*s,y-.16*s,.035*s,.033*s,shade,23,8);
 // Tapering mist beneath its hooves.
 cloud(ctx,x-.43*s,y+.63*s,s*.48,wcss([.80,.88,.95],.46),wcss([.65,.77,.90],.25),55);
 ctx.restore();
}
export function drawSky(ctx,width,height,{profile,type='clear',time=0,seed=1,cowAge=null}={}){
 if(!profile||width<=0||height<=0)return;const w=weatherConfig(type),night=wclamp(profile.lamp),sky=weatherLighting(profile,type).sky;
 const top=wmix(sky,[.10,.20,.38],night*.36),bottom=wmix(sky,[.95,.88,.74],(1-night)*.27);
 let gradient=ctx.createLinearGradient(0,0,0,height);gradient.addColorStop(0,wcss(top));gradient.addColorStop(1,wcss(bottom));ctx.clearRect(0,0,width,height);ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
 const span=Math.min(width,height),starAlpha=night*(1-w.cover*.8);
 if(starAlpha>.10)for(let i=0;i<35;i++){const x=wrand(i,seed)*width,y=wrand(i+42,seed)*height*.45,sz=span*(.0013+.0016*wrand(i+87,seed));ctx.fillStyle=wcss([.95,.96,.90],starAlpha*(.4+.6*wrand(i+12,seed)));ctx.fillRect(x,y,sz,sz);}
 // Sun/moon stays in the background rather than covering gameplay.
 const sx=width*(night>.72?.82:profile.direction[0]<0?.17:.84),sy=height*.12,sr=span*.056,alpha=(1-w.cover)*.88;
 if(alpha>.07){wOval(ctx,sx,sy,sr,sr,wcss(night>.72?[.89,.94,1]:[1,.91,.63],alpha),15,16);}
 const col=wmix(wmix([.97,.97,.92],[.54,.62,.75],night),[.60,.65,.69],w.cover*.58),shadow=wmix(col,[.39,.48,.59],.21+.16*night);
 for(let i=0;i<w.cloud;i++){
  const size=span*(.061+.052*wrand(i+30,seed))*(1+w.cover*.42),x=wmod(wrand(i+8,seed)*(width+size*4)+time*(3+w.wind*4)*(i%2?.8:1),width+size*4)-size*2;
  const y=height*(.08+.20*wrand(i+13,seed));cloud(ctx,x,y,size,wcss(col,.85),wcss(shadow,.48),seed+i*13);
 }
 if(cowAge!==null&&cowAge>=0&&cowAge<7.5){const a=Math.min(1,cowAge/.9,(7.5-cowAge)/1.25),x=width*(.22+.58*cowAge/7.5),y=height*.15+Math.sin(cowAge*.8)*span*.018;
  ghostCow(ctx,x,y,span*.102,a*.94,night);
 }
}
// Foreground overlay; capped particles and no rapid lightning flashes.
export function drawWeather(ctx,width,height,{type='clear',profile,time=0,seed=1,intensity=1}={}){
 ctx.clearRect(0,0,width,height);const w=weatherConfig(type),strength=wclamp(intensity),night=profile?.lamp??0,span=Math.min(width,height);
 if(type==='fog'){const g=ctx.createLinearGradient(0,height*.25,0,height);g.addColorStop(0,'rgba(190,205,212,0)');g.addColorStop(.70,wcss([.74,.81,.83],.17*strength));g.addColorStop(1,wcss([.75,.83,.85],.33*strength));ctx.fillStyle=g;ctx.fillRect(0,0,width,height);}
 if(type==='rain'||type==='snow'){
  const count=Math.min(100,Math.round(w.particles*strength));
  for(let i=0;i<count;i++){
   const salt=seed+51,velocity=type==='rain'?(.62+wrand(i+99,salt)*.55):(.08+wrand(i+99,salt)*.12);
   const y=wmod(wrand(i,salt)*height+time*height*velocity,height+30)-15,x=wmod(wrand(i+180,salt)*width+time*span*(type==='rain'?.055:.025)*w.wind+(type==='snow'?Math.sin(time+i)*span*.013:0),width);
   if(type==='rain'){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-span*.012,y-span*.039);ctx.strokeStyle=wcss([.79,.89,.96],(.27+.22*night)*strength);ctx.lineWidth=Math.max(1,span*.0022);ctx.stroke();}
   else{const r=span*(.002+.003*wrand(i+30,salt));wOval(ctx,x,y,r,r,wcss([.98,.99,1],.73*strength),i,6);}
  }
 }
}
