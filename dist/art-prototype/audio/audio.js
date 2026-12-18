// Hillbilly Hoedown original procedural prototype sound library.
// No samples, borrowed music, speech recordings, or external dependencies.
// Mono PCM, deterministic seeds, and distinct public/private event routing.
export const AUDIO_RATE=24000;
const C=(label,category,duration,volume,extra={})=>({label,category,duration,volume,loop:false,audience:'public',spoiler:false,...extra});
export const AUDIO_CUES={
 stepGrass:C('Grass footstep','Movement',.22,.42),stepDirt:C('Dirt footstep','Movement',.23,.44),stepWood:C('Wooden footstep','Movement',.24,.42),stepMud:C('Mud squelch','Movement',.38,.48),jump:C('Jump','Movement',.27,.45),land:C('Landing','Movement',.27,.49),slip:C('Slipping','Movement',.49,.48),bonk:C('Comic bonk','Movement',.47,.55),
 gooseHonk:C('Goose honk','Animals',.55,.48),henCluck:C('Hen cluck','Animals',.50,.43),rooster:C('Rooster call','Animals',1.20,.47),pigOink:C('Pig oink','Animals',.65,.49),cowMoo:C('Cow moo','Animals',1.17,.48),sheepBaa:C('Sheep bleat','Animals',.87,.46),dogBark:C('Dog bark','Animals',.47,.47),duckQuack:C('Duck quack','Animals',.45,.46),goatBleat:C('Goat bleat','Animals',.72,.45),
 harvest:C('Harvest pluck','Farm tasks',.25,.43),eggCrack:C('Egg crack','Farm tasks',.25,.43),waterSplash:C('Water splash','Farm tasks',.63,.49),milkSquirt:C('Milk squirt','Farm tasks',.45,.40),churn:C('Butter churn','Farm tasks',.66,.42),chop:C('Chopping board','Farm tasks',.27,.46),sizzle:C('Cooking sizzle','Farm tasks',1.50,.34,{loop:true}),pieReady:C('Oven ding','Farm tasks',.86,.47,{spoiler:true}),cast:C('Fishing cast','Farm tasks',.50,.42),reel:C('Fishing reel','Farm tasks',.58,.40),fishSplash:C('Fish splash','Farm tasks',.55,.46,{spoiler:true}),
 hammer:C('Hammer strike','Machinery',.37,.48),saw:C('Saw stroke','Machinery',.55,.40),crank:C('Crank ratchet','Machinery',.59,.39),lever:C('Lever clunk','Machinery',.34,.45),gear:C('Gear chatter','Machinery',.75,.35,{loop:true}),tractor:C('Tractor idle','Machinery',2.0,.32,{loop:true}),bikeBell:C('Bicycle bell','Machinery',.63,.45),woodBreak:C('Wood break','Machinery',.53,.49),metalCrash:C('Mailbox crash','Machinery',.76,.50),
 beanbag:C('Beanbag landing','Competition',.28,.42),golfTap:C('Golf tap','Competition',.36,.44),canHit:C('Can knockdown','Competition',.60,.48),horseshoe:C('Horseshoe clang','Competition',.72,.45),relay:C('Relay handoff','Competition',.33,.42),whistle:C('Referee whistle','Competition',.78,.47),countdown:C('Countdown tick','Competition',.30,.45),start:C('Race start','Competition',.49,.49),finish:C('Finish bell','Competition',1.0,.47,{spoiler:true}),score:C('Score point','Competition',.48,.44,{spoiler:true}),victory:C('Victory sting','Competition',1.45,.48,{spoiler:true}),
 tap:C('Menu tap','Interface',.10,.30,{audience:'private'}),select:C('Selection confirmed','Interface',.24,.36,{audience:'private'}),vote:C('Vote submitted','Interface',.29,.36,{audience:'private'}),denied:C('Unavailable action','Interface',.27,.34,{audience:'private'}),join:C('Player joined','Interface',.48,.40),ready:C('Player ready','Interface',.34,.39,{audience:'private'}),privateObjective:C('Private objective cue','Interface',.46,.35,{audience:'private',spoiler:true}),
 thought:C('Thought bubble pop','Reactions',.25,.36),surprise:C('Surprise','Reactions',.37,.43),dizzy:C('Dizzy wobble','Reactions',.60,.39),affection:C('Granny approval','Reactions',.53,.37),laugh:C('Wordless comic chuckle','Reactions',.63,.39),
 wind:C('Farm breeze','Ambience',4.0,.24,{loop:true}),birds:C('Farm birds','Ambience',3.7,.28),crowd:C('Fair crowd murmur (no words)','Ambience',3.0,.23,{loop:true})
};
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function rng(seed){let a=(seed>>>0)||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296*2-1;};}
function synth(rate,duration,seed){const n=Math.round(rate*duration),out=new Float32Array(n),random=rng(seed);
 const put=(i,v)=>{if(i>=0&&i<n)out[i]+=v;};
 function tone(start,dur,f0,f1,amp,{attack=.012,release=.08,shape='sine',vib=0,vr=9,mod=0,mf=2}={}){
  const length=Math.round(dur*rate),off=Math.round(start*rate);let phase=0,p2=0;
  for(let i=0;i<length;i++){const t=i/rate,u=i/Math.max(1,length-1),f=f0+(f1-f0)*u,freq=f*(1+vib*Math.sin(TAU*vr*t));phase+=TAU*freq/rate;p2+=TAU*freq*mf/rate;let w=Math.sin(phase+mod*Math.sin(p2));if(shape==='rounded')w=.75*w+.19*Math.sin(phase*2)+.10*Math.sin(phase*3);else if(shape==='reed')w=.71*w+.21*Math.sin(phase*3)+.09*Math.sin(phase*5);else if(shape==='buzz')w=.64*w+.23*Math.sin(phase*2)+.12*Math.sin(phase*4);const env=Math.min(1,t/attack,Math.max(0,(dur-t)/release));put(off+i,w*amp*env);}
 }
 function noise(start,dur,amp,{low=100,high=3500,attack=.008,release=.06,decay=1}={}){
  const length=Math.round(dur*rate),off=Math.round(start*rate);let lp=0,bp=0,lo=1-Math.exp(-TAU*low/rate),hi=1-Math.exp(-TAU*high/rate);
  for(let i=0;i<length;i++){const t=i/rate,w=random();lp+=hi*(w-lp);bp+=lo*(lp-bp);const env=Math.min(1,t/attack,Math.max(0,(dur-t)/release))*Math.exp(-decay*t/dur);put(off+i,(lp-bp)*amp*env);}
 }
 function hit(t,dur,frequency,amp=.7){tone(t,dur,frequency,frequency*.44,amp,{attack:.003,release:dur*.86});noise(t,dur*.65,amp*.55,{low:500,high:4500,attack:.002,release:dur*.55,decay:3});}
 function bell(t,dur,f,amp=.6){tone(t,dur,f,f,amp,{attack:.005,release:dur*.96});tone(t,dur*.78,f*2.01,f*2.01,amp*.38,{attack:.003,release:dur*.75});tone(t,dur*.47,f*2.72,f*2.72,amp*.20,{attack:.002,release:dur*.45});}
 function animal(t,dur,f0,f1,amp,shape='reed',vib=.025){tone(t,dur,f0,f1,amp,{shape,attack:.035,release:dur*.32,vib,vr:9,mod:.25,mf:3});noise(t,dur,.13*amp,{low:250,high:1500,attack:.025,release:dur*.3,decay:.4});}
 function notes(t,ns,dt=.11,amp=.5){ns.forEach((f,i)=>bell(t+i*dt,dt*2.4,f,amp*.9**i));}
 function periodic(components,amp){for(let i=0;i<n;i++){const u=i/n;let w=0;for(const [cycles,level,phase=0] of components)w+=level*Math.sin(TAU*cycles*u+phase);out[i]+=amp*w;}}
 // Crossfaded noise loop: overlap two offset noise segments; periodic modulation
 // uses integer cycles so the start/end have matching phase.
 function loopNoise(amp,low,high,cycles=3){const over=Math.max(1,Math.floor(n*.075)),raw=new Float32Array(n+over);let a=0,b=0;const lo=1-Math.exp(-TAU*low/rate),hi=1-Math.exp(-TAU*high/rate);for(let i=0;i<raw.length;i++){a+=hi*(random()-a);b+=lo*(a-b);raw[i]=a-b;}for(let i=0;i<n;i++){let w=raw[i];if(i<over){const k=.5-.5*Math.cos(Math.PI*i/over);w=raw[n+i]*(1-k)+raw[i]*k;}out[i]+=w*amp*(.77+.23*Math.cos(TAU*cycles*i/n));}}

 return {out,tone,noise,hit,bell,animal,notes,periodic,loopNoise};
}
export function renderCue(id,{seed=1,rate=AUDIO_RATE}={}){
 const meta=AUDIO_CUES[id];if(!meta||!Number.isInteger(seed)||!Number.isInteger(rate)||rate<16000||rate>48000)throw Error('Invalid audio cue options');
 const s=synth(rate,meta.duration,seed),{out,tone,noise,hit,bell,animal,notes,periodic,loopNoise}=s;
 const v=1+(rng(seed+41)())*.04;
 switch(id){
 case 'stepGrass':noise(0,.18,.48,{low:900,high:6200,release:.12,decay:2});hit(0,.10,125*v,.27);break;
 case 'stepDirt':noise(0,.20,.52,{low:180,high:3500,release:.12,decay:2});hit(.02,.14,105*v,.34);break;
 case 'stepWood':hit(0,.17,210*v,.65);tone(0,.09,395,310,.11,{release:.085});break;
 case 'stepMud':tone(0,.32,145,75,.52,{mod:1.4,mf:1.4,release:.15});noise(.04,.24,.36,{low:200,high:1500,release:.17});break;
 case 'jump':tone(0,.24,210,540,.52,{shape:'rounded',release:.1});noise(0,.15,.18,{low:1100,high:4800});break;
 case 'land':hit(0,.24,105,.64);noise(0,.21,.40,{low:150,high:1900,decay:3});break;
 case 'slip':tone(0,.46,690,210,.44,{vib:.07,vr:15,shape:'rounded',release:.15});noise(.02,.40,.28,{low:700,high:4200,release:.18});break;
 case 'bonk':hit(0,.13,170,.55);tone(.04,.39,750,290,.45,{mod:1.3,vib:.11,vr:16,release:.26});break;
 case 'gooseHonk':animal(0,.46,410*v,300,.78,'reed',.045);tone(.04,.28,760,620,.18,{shape:'buzz',release:.17});break;
 case 'henCluck':animal(0,.13,740*v,390,.72,'rounded');animal(.18,.16,680*v,430,.63,'rounded');animal(.35,.12,560,400,.48,'rounded');break;
 case 'rooster':animal(0,.22,560,780,.62,'reed');animal(.23,.19,770,670,.65,'reed');animal(.45,.25,820,650,.70,'reed');animal(.71,.43,710,480,.62,'reed',.07);break;
 case 'pigOink':animal(0,.24,190,310,.75,'buzz',.07);animal(.31,.27,250,145,.68,'buzz',.10);break;
 case 'cowMoo':animal(0,1.10,130*v,98,.72,'rounded',.018);tone(.06,.92,260,196,.18,{release:.32,shape:'rounded'});break;
 case 'sheepBaa':animal(0,.79,295*v,210,.68,'reed',.12);break;
 case 'dogBark':animal(0,.19,185*v,115,.8,'buzz',.04);animal(.25,.18,200,125,.66,'buzz',.04);break;
 case 'duckQuack':animal(0,.35,420*v,215,.78,'buzz',.03);break;
 case 'goatBleat':animal(0,.65,370*v,235,.68,'reed',.15);break;
 case 'harvest':noise(0,.16,.36,{low:1000,high:6000,decay:3});tone(.04,.18,290,580,.47,{release:.13});break;
 case 'eggCrack':noise(0,.07,.7,{low:1000,high:7000,attack:.001,release:.05,decay:3});hit(.08,.10,175,.30);break;
 case 'waterSplash':for(let i=0;i<7;i++){noise(i*.062,.21,.23,{low:350+i*110,high:4000,release:.12,decay:2});tone(i*.062,.16,500+i*110,230+i*110,.09,{release:.12});}break;
 case 'milkSquirt':for(let i=0;i<3;i++){noise(i*.12,.13,.30,{low:700,high:4000,release:.07});tone(i*.12,.12,330,180,.14,{release:.08});}break;
 case 'churn':hit(.02,.19,120,.44);noise(.02,.25,.2,{low:100,high:900,release:.18});hit(.33,.20,135,.48);noise(.34,.26,.24,{low:100,high:900,release:.18});break;
 case 'chop':hit(0,.19,215,.73);noise(0,.10,.35,{low:1500,high:6500,decay:4});break;
 case 'sizzle':loopNoise(.61,900,7600,4);periodic([[75,.06],[201,.035]],.4);break;
 case 'pieReady':bell(0,.8,830,.78);bell(.13,.65,1245,.25);break;
 case 'cast':noise(0,.37,.46,{low:800,high:4500,attack:.08,release:.20});tone(0,.34,270,1000,.27,{attack:.045,release:.19});hit(.37,.11,190,.22);break;
 case 'reel':for(let i=0;i<8;i++){hit(i*.068,.055,930,.24);noise(i*.068,.046,.17,{low:1800,high:5200,decay:3});}break;
 case 'fishSplash':hit(0,.12,130,.35);for(let i=0;i<5;i++)noise(i*.08,.20,.33,{low:500,high:4700,release:.14,decay:2});break;
 case 'hammer':hit(0,.18,190,.64);bell(0,.35,1080,.38);break;
 case 'saw':noise(0,.30,.63,{low:800,high:4500,attack:.035,release:.09});noise(.27,.27,.44,{low:800,high:3500,attack:.035,release:.09});tone(0,.53,135,180,.09,{shape:'buzz',release:.16});break;
 case 'crank':for(let i=0;i<6;i++)hit(i*.09,.085,520+(i%2)*170,.40);break;
 case 'lever':tone(0,.19,200,130,.27,{shape:'buzz',release:.10});hit(.16,.17,150,.71);break;
 case 'gear':loopNoise(.25,700,4000,12);periodic([[24,.55],[48,.20],[72,.10],[120,.08]],.48);break;
 case 'tractor':periodic([[140,.50],[280,.28],[420,.10],[560,.12],[36,.10],[72,.09]],.6);loopNoise(.22,45,1500,4);break;
 case 'bikeBell':bell(0,.60,1400,.72);bell(.10,.45,1940,.20);break;
 case 'woodBreak':for(let i=0;i<5;i++){noise(i*.065,.10,.43,{low:700,high:6500,attack:.001,release:.06,decay:4});hit(i*.075,.10,125+i*40,.32);}hit(.34,.18,110,.38);break;
 case 'metalCrash':hit(0,.21,130,.48);bell(.015,.62,650,.48);bell(.08,.54,1030,.40);for(let i=0;i<3;i++)noise(.10+i*.11,.17,.28,{low:900,high:5300,decay:2});break;
 case 'beanbag':noise(0,.18,.55,{low:100,high:1700,release:.12,decay:3});hit(0,.15,90,.31);break;
 case 'golfTap':hit(0,.13,710,.55);bell(.01,.31,1150,.32);break;
 case 'canHit':for(let i=0;i<4;i++){bell(i*.13,.24,950+i*160,.41/(1+i*.2));hit(i*.13,.11,250,.24);}break;
 case 'horseshoe':bell(0,.68,740,.67);bell(.015,.49,1190,.29);break;
 case 'relay':notes(0,[523,698],.10,.63);break;
 case 'whistle':tone(0,.32,1830,1880,.60,{vib:.025,vr:16,release:.05});tone(.40,.34,2030,1900,.64,{vib:.028,vr:18,release:.095});break;
 case 'countdown':bell(0,.28,587,.58);break;
 case 'start':notes(0,[523,784,1047],.11,.63);break;
 case 'finish':bell(0,.95,880,.66);bell(.19,.75,1320,.30);break;
 case 'score':notes(0,[659,880],.12,.60);break;
 case 'victory':notes(0,[392,523,659,784,659,1047],.19,.57);break;
 case 'tap':tone(0,.09,780,580,.47,{attack:.004,release:.065});break;
 case 'select':notes(0,[622,830],.065,.50);break;
 case 'vote':notes(0,[440,660],.08,.46);break;
 case 'denied':tone(0,.25,250,170,.55,{shape:'rounded',release:.14});break;
 case 'join':notes(0,[440,554,740],.10,.54);break;
 case 'ready':notes(0,[587,784],.09,.50);break;
 case 'privateObjective':notes(0,[466,622,554],.10,.38);break;
 case 'thought':tone(0,.21,260,670,.56,{shape:'rounded',release:.13});break;
 case 'surprise':tone(0,.33,420,1020,.53,{shape:'rounded',vib:.025,release:.12});break;
 case 'dizzy':tone(0,.55,570,430,.44,{vib:.19,vr:8,release:.18});break;
 case 'affection':notes(0,[523,659,784],.12,.38);break;
 case 'laugh':for(let i=0;i<4;i++)animal(i*.13,.13,270+i*25,190+i*18,.38,'rounded',.04);break;
 case 'wind':loopNoise(.67,90,1350,2);periodic([[8,.05],[19,.04]],.25);break;
 case 'birds':for(const [t,f] of [[.12,1800],[.42,2400],[.76,1900],[1.90,2100],[2.20,2450],[2.65,1800]])tone(t,.15,f,f*1.35,.31,{vib:.04,vr:22,release:.08});break;
 case 'crowd':loopNoise(.48,130,950,3);periodic([[57,.13],[109,.08],[163,.065],[219,.05]],.25);break;
 default:throw Error('Missing synthesis for '+id);
 }
 let peak=0;for(let i=0;i<out.length;i++)peak=Math.max(peak,Math.abs(out[i]));
 if(!peak||!Number.isFinite(peak))throw Error('Invalid generated cue '+id);const gain=Math.min(1.8,meta.volume/peak),fade=Math.round(rate*.009);
 for(let i=0;i<out.length;i++){let edge=meta.loop?1:Math.min(1,i/fade,(out.length-1-i)/fade);out[i]*=gain*edge;}
 return {id,rate,pcm:out,meta};
}
export function wavBytes(pcm,rate=AUDIO_RATE){const buf=new ArrayBuffer(44+pcm.length*2),v=new DataView(buf),txt=(i,s)=>{for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j));};txt(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);txt(8,'WAVE');txt(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);txt(36,'data');v.setUint32(40,pcm.length*2,true);for(let i=0;i<pcm.length;i++)v.setInt16(44+i*2,Math.round(clamp(pcm[i],-1,1)*32767),true);return new Uint8Array(buf);}
export function cueAllowed(id,{role='player',own=true,gooseCam=false}={}){const m=AUDIO_CUES[id];if(!m||!['player','tv','spectator'].includes(role))return false;if(m.audience==='private'&&(role!=='player'||!own))return false;if((gooseCam||role==='spectator')&&m.spoiler)return false;return true;}
// Actual Web Audio playback adapter. Call unlock() from user interaction.
// Network layer must still keep private event payloads out of TV clients.
export function createGameAudio({context=null,volume=.65,maxVoices=16}={}){
 if(!Number.isInteger(maxVoices)||maxVoices<1||maxVoices>128||!Number.isFinite(volume))throw Error('Invalid audio mixer configuration');let ctx=context,master=null,active=new Set(),cache=new Map(),level=clamp(volume);
 async function unlock(){if(!ctx){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)throw Error('Web Audio unavailable');ctx=new C();}if(!master){master=ctx.createGain();master.gain.value=level;master.connect(ctx.destination);}if(ctx.state==='suspended')await ctx.resume();return ctx;}
 function stopAll(){for(const n of active){try{n.stop();}catch{}}active.clear();}
 function setVolume(v){if(!Number.isFinite(v))throw Error('Invalid audio volume');level=clamp(v);if(master)master.gain.value=level;}
 async function play(id,{seed=1,role='player',own=true,gooseCam=false,loop=AUDIO_CUES[id]?.loop??false,pan=0}={}){
  if(!cueAllowed(id,{role,own,gooseCam}))return null;await unlock();const key=id+':'+seed;if(!cache.has(key)){const q=renderCue(id,{seed}),b=ctx.createBuffer(1,q.pcm.length,q.rate);b.getChannelData(0).set(q.pcm);if(cache.size>=96)cache.delete(cache.keys().next().value);cache.set(key,b);}
  if(active.size>=maxVoices){const old=active.values().next().value;try{old.stop();}catch{}active.delete(old);}
  const n=ctx.createBufferSource();n.buffer=cache.get(key);n.loop=!!loop;let node=n;if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);n.connect(p);node=p;}node.connect(master);active.add(n);n.onended=()=>active.delete(n);n.start();return n;
 }
 return {unlock,play,stopAll,setVolume,get activeCount(){return active.size;}};
}
