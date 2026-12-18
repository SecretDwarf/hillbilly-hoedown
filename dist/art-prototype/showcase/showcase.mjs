import {createScene} from '../../movement/scene.js';
import {createLobbyScene} from '../lobby/layout.js';
import {createLobby,stepLobby} from '../lobby/lobby.js';
import {RANCH_STATION_ROUTE} from '../lobby/ranch-station-route.mjs';
import {ranchDayPath} from '../lobby/ranch-day.mjs';
import {roundupBoundaryMesh} from '../lobby/roundup.js';
import {chickenMesh} from '../chicken/chicken.js';
import {henCue} from '../ambient/hen-cues.mjs';
import {roundLighting,shadeLightingMesh,prepareLightingMesh} from '../lighting/lighting.js';
import {farmerLook} from '../player-look/farmer-look.mjs';
import {createShowcaseSession} from './session.mjs';

const $=id=>document.getElementById(id),canvas=$('scene');
const session=createShowcaseSession();
const media=matchMedia('(prefers-reduced-motion: reduce)');
let farm=createLobby(),guide=[],flyTime=0,last=null,walked=false,gl,scene;
const held=new Set(),arrows=new Map(),hens=new Map(),farmers=new Map();
const henStop=RANCH_STATION_ROUTE.find(s=>s.id==='coop'),point=henStop.arrival.slice(0,2);
const precise=()=>Math.hypot(farm.position[0]-point[0],farm.position[1]-point[1])<=1.3;
const clear=()=>{held.clear();arrows.clear();};
try{
 gl=canvas.getContext('webgl',{alpha:false});if(!gl)throw Error('WebGL unavailable');
 scene=createScene(canvas);
}catch{
 $('status').textContent='This browser could not open the 3D ranch. Use a browser with WebGL available.';
 $('watch').disabled=true;$('solo').disabled=true;throw Error('WebGL rendering unavailable');
}
const layout=createLobbyScene(),light=roundLighting(1,3);
const world=layout.meshes.map(m=>scene.mesh(shadeLightingMesh(m.prepared,light,layout)));
const arena=scene.mesh(roundupBoundaryMesh());
const meshFor=(team,look)=>{
 const key=team+':'+look;
 if(!farmers.has(key)){
  const entry=farmerLook(team,look);
  farmers.set(key,scene.mesh(shadeLightingMesh(prepareLightingMesh(entry.data),light),entry.waveSections));
 }
 return farmers.get(key);
};
const motionKeys=new Set(['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s']);
function movement(){
 const all=new Set([...held,...arrows.values()]);
 const x=Number(all.has('arrowright')||all.has('d'))-Number(all.has('arrowleft')||all.has('a'));
 const y=Number(all.has('arrowdown')||all.has('s'))-Number(all.has('arrowup')||all.has('w'));
 // Fixed walking camera follows the same axes as the original ranch lobby.
 return [-Math.cos(.43)*x+Math.sin(.43)*y,Math.sin(.43)*x+Math.cos(.43)*y];
}
function activate(){
 const {phase,mode}=session.view();
 if(phase==='ranch'&&precise()){guide=[];clear();session.ready();}
 else if(phase==='playing'&&mode==='solo')session.action();
}
function back(){
 const {mode}=session.view();
 session.back();clear();
 if(mode==='watch')flyTime=-3; // Scenic view until the user selects Watch Hen Roundup.
}
function enter(mode){
 clear();guide=[];farm=createLobby();flyTime=0;session.enter(mode);
}
$('watch').onclick=()=>enter('watch');
$('solo').onclick=()=>enter('solo');
$('main-menu').onclick=()=>{session.menu();clear();guide=[];};
$('action').onclick=activate;
$('guide').onclick=()=>{
 if(guide.length){guide=[];return;}
 if(!precise())guide=ranchDayPath(farm.position,2);
};
$('flyover').onclick=()=>{flyTime=0;};
for(const id of ['start','replay'])$(id).onclick=()=>{clear();session.start();};
for(const id of ['ready-back','result-back','leave'])$(id).onclick=back;
for(const id of ['pause','resume'])$(id).onclick=()=>{clear();session.pause();};
$('calm').checked=media.matches;
try{$('outfit').value=localStorage.getItem('hillbilly:showcase:look')||'field';if(!$('outfit').value)$('outfit').value='field';}catch{}
$('outfit').onchange=()=>{try{localStorage.setItem('hillbilly:showcase:look',$('outfit').value);}catch{}};
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase(),p=session.view().phase;
 if(e.target?.matches('input,select,summary'))return;
 if(['ranch','playing'].includes(p)&&motionKeys.has(k)){e.preventDefault();held.add(k);}
 if(k==='e'&&!e.repeat){e.preventDefault();activate();}
 if(k==='escape'&&!e.repeat&&p==='playing'){clear();session.pause();}
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);arrows.set(e.pointerId,b.dataset.key);};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>arrows.delete(e.pointerId));
}

function show(id,visible){if($(id).hidden===visible)$(id).hidden=!visible;}
function label(id,text){if($(id).textContent!==text)$(id).textContent=text;}
function update(s){
 const {phase,round,mode,paused,terminal}=s;
 const canCatch=phase==='playing'&&round.owner==='human'&&!paused;
 document.body.dataset.phase=phase;
 for(const p of ['menu','ready','result'])show(p,phase===p);
 show('paused',paused);show('main-menu',phase!=='menu');
 show('pause',phase==='playing'&&!paused);show('walk',canCatch||phase==='ranch');
 show('guide',phase==='ranch'&&!precise());
 show('flyover',phase==='flyover'&&flyTime<0);
 show('round-hud',phase==='playing');
 label('guide',guide.length?'Stop walking':'Walk to Hen House');
 label('flyover','Watch Hen Roundup');label('action',canCatch?'Catch':'Enter station');
 $('action').disabled=!canCatch&&!precise();
 if(phase==='menu')label('status','This pilot runs on one device. No room code needed.');
 if(phase==='flyover')label('status',flyTime<0?'Back over the ranch. Watch Hen Roundup again when you’re ready.':'Crossroads → Hen House · The farmhands are getting ready.');
 if(phase==='ranch')label('status',precise()?'At the Hen House. Press E or Enter station.':walked?'Back on the ranch. Walk to the Hen House to play again.':'Ranch lobby · Hen Roundup is ready. Hay Wagon and Pond are preview landmarks.');
 if(phase==='ready')label('status','Ready screen · Hen House');
 if(phase==='playing'){
  const name=round.team==='red'?'Red':'Blue';
  label('round-hud',name+' · '+Math.ceil(round.remaining)+'s · '+round.caught+'/6 hens');
  label('status',paused?'Paused':round.owner==='human'?'Your turn. Get close to a hen and catch.':mode==='watch'?'Watch mode · The farmhand follows the same rules.':'Farmhand’s turn.');
 }
 if(phase==='result'){
  const {scores,result}=terminal;
  label('tally','Red: '+scores.red+' · Blue: '+scores.blue);
  label('outcome',result.tie?'Tie round.':result.winners[0].label+' wins.');
  label('result-back',mode==='watch'?'Back to flyover':'Back to ranch');
  label('status',mode==='watch'?'Showcase round · No party score recorded.':'Solo result recorded once.');
 }
}
function paintHen(r,h,quiet){
 const cue=henCue(r,h,r.actor.position,{reducedMotion:quiet});
 if(!cue.meshArgs)return;
 const key=cue.meshArgs.join(':');
 if(!hens.has(key)){
  const g=chickenMesh(...cue.meshArgs);
  hens.set(key,scene.mesh(shadeLightingMesh(prepareLightingMesh(g.data.map((v,i)=>i%6<3?v*1.25:v)),light)));
 }
 scene.paint(hens.get(key),[h.x,h.y,.03],h.angle);
}
function smooth(v){return v*v*(3-2*v);}
function frame(t){
 const dt=last===null?0:Math.min(.08,(t-last)/1000);last=t;
 let s=session.view();
 const reduced=media.matches||$('calm').checked;
 if(s.phase==='flyover'&&flyTime>=0&&!document.hidden){
  flyTime+=dt;
  if(flyTime>=(reduced?.75:2.8)){session.ready();session.start();s=session.view();}
 }
 let move=movement();
 if(s.phase==='ranch'&&!document.hidden){
  if(Math.hypot(...move)>.06||precise())guide=[];
  if(guide.length&&dt>0){
   const delta=guide[0].map((p,i)=>p-farm.position[i]);
   if(Math.hypot(...delta)<.045)guide.shift();
   else move=delta.map(x=>x/Math.max(3*dt,Math.hypot(...delta)));
  }
  farm=stepLobby(farm,{dt,move});
 }
 if(s.phase==='playing'&&!document.hidden){
  session.tick(dt,move);s=session.view();
  if(s.mode==='solo')walked=true;
 }
 update(s);
 const live=s.phase==='playing'||s.phase==='result',actor=live?s.round.actor:farm;
 const wide=s.phase==='menu'||s.phase==='flyover';
 const f=s.phase==='flyover'&&flyTime>=0?smooth(Math.min(1,flyTime/(reduced?.75:2.8))):0;
 const target=wide?[point[0]*f,point[1]*f,.55]:[actor.position[0],actor.position[1],.5];
 const zoom=wide?1.8:2.4,dist=wide?27-f*11:live&&s.mode==='watch'?8.6:9.5;
 const eye=[target[0]+Math.sin(.43)*dist,target[1]+Math.cos(.43)*dist,dist*(wide?1.28:1.03)];
 scene.begin(eye,target,zoom,t/1000);
 for(const m of world)scene.paint(m);
 if(live){
  scene.paint(arena);
  for(const h of s.round.hens)paintHen(s.round,h,reduced);
 }
 if(!wide)scene.paint(meshFor(live?s.round.team:farm.team,$('outfit').value),[...actor.position,0],actor.angle,[2,!reduced&&!s.paused&&(Math.hypot(...move)>.08||(s.phase==='playing'&&s.round.owner==='bot'))?1:0,t/110]);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
