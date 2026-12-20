import {bindInputInterruptions} from '../travel/input-interruptions.mjs';
import {createGameAudio} from '../audio/audio.js';
import {createCatchCue} from './catch-cue.mjs';
import {createHayRoleCue} from './hay-role-cue.mjs';
import {createScene} from '../../movement/scene.js';
import {createLobbyScene} from '../lobby/layout.js';
import {createLobby,stepLobby} from '../lobby/lobby.js';
import {RANCH_STATION_ROUTE,resolveShowcaseArrival,resolveShowcaseReturn} from '../lobby/ranch-station-route.mjs';
import {homeReturnHref,planVenueTrip} from '../travel/home-venue-routes.mjs';
import {cancelledHomeReturnHref,completedHomeReturnHref,homeTripRoundSource} from '../travel/home-departure.mjs';
import {ranchDirectory,ranchGuide,ranchVenuePreview,ranchVenueLaunch} from '../lobby/ranch-directory.mjs';
import {createGoosePresence} from '../goose/presence.mjs';
import {gooseMesh} from '../goose/goose.js';
import {readLook,saveLook,wardrobe,cosmeticSeatLook} from '../player-look/wardrobe.mjs';
import {HAY_ACTORS} from './action-framing.mjs';
import {showcaseShot,WATCH_LEAD_IN_SECONDS} from './showcase-shot.mjs';
import {createCapturedDirections} from './captured-directions.mjs';
import {roundHud} from '../hud/round-timing.mjs';
import {WAGON_POSITION} from '../hay/wagon-loading.js';
import {rectangularBaleMesh,RECT_BALE_SIZE} from '../hay/hay.js';
import {roundupBoundaryMesh} from '../lobby/roundup.js';
import {chickenMesh} from '../chicken/chicken.js';
import {henCue} from '../ambient/hen-cues.mjs';
import {roundLighting,shadeLightingMesh,prepareLightingMesh} from '../lighting/lighting.js';
import {farmerLook} from '../player-look/farmer-look.mjs';
import {bindStillCamera} from './access-preferences.mjs';
import {previewCatalog} from './catalog-preview.mjs';
import {createShowcaseSession} from './session.mjs';
import {beginWatchRound} from './watch-intro.mjs';
import {ACTION_KEY,actionPrompt,hayActionId} from '../../action-labels.js';
import {henApproach} from './hen-approach.mjs';
import {acceptHomeTrip} from '../homestead/progress.mjs';
import {acceptHenMastery} from '../ranch-mastery/hen-completion.mjs';
import {acceptHayMastery} from '../ranch-mastery/hay-completion.mjs';

const $=id=>document.getElementById(id),canvas=$('scene');
const tripParams=new URLSearchParams(location.search);
const requestedTrip=tripParams.get('trip');
const departureId=tripParams.get('departure');
const tripVenue=requestedTrip==='hen'?'hen-house':requestedTrip==='hay'?'hay-yard':null;
const venueTrip=tripVenue?planVenueTrip(tripVenue,'noticeboard',['hen-house','hay-yard']):null;
const tripArrival=venueTrip?resolveShowcaseArrival(venueTrip.activity,venueTrip.entryTarget):null;
const tripActivity=tripArrival?venueTrip.activity:null;
const tripHomeHref=tripActivity?homeReturnHref(venueTrip.returnTarget):null;
const stationReturn=tripActivity?resolveShowcaseReturn(tripActivity,{scene:tripVenue,anchor:'return'}):null;
if(tripHomeHref)$('trip-return').href=tripHomeHref;
let tripResult=null,approachHen=false,homeLeaving=false;
const session=createShowcaseSession({onSoloComplete:proof=>{
 if(tripActivity&&proof.activity===tripActivity){
  tripResult=proof.source==='official'?acceptHomeTrip(proof):'practice';
  if(proof.activity==='coop')acceptHenMastery(proof);
  if(proof.activity==='hay')acceptHayMastery(proof);
  $('trip-return').href=completedHomeReturnHref(venueTrip.returnTarget,departureId,tripVenue)??tripHomeHref;
 }
}});
const media=matchMedia('(prefers-reduced-motion: reduce)');
let farm=createLobby(),guide=[],flyTime=0,last=null,gl,scene,selected='coop',watchTarget='coop',routeError='';
const sampleGoose=createGoosePresence();
const readiness={coop:{play:true,watch:true},hay:{play:true,watch:true}};
const stops=ranchDirectory(readiness),gooseMeshes=new Map();
const held=new Set(),arrows=createCapturedDirections(),hens=new Map(),farmers=new Map();
const stop=id=>stops.find(s=>s.id===id);
const precise=id=>{const [x,y]=stop(id).arrival;return Math.hypot(farm.position[0]-x,farm.position[1]-y)<=1.25;};
const nearby=()=>stops.find(s=>s.play&&precise(s.id));
const gameNames={coop:'Hen Roundup',hay:'Buck the Hay'};
for(const s of stops){
 const group=document.createElement('div');group.className='station-controls';
 const b=document.createElement('button');b.type='button';b.dataset.stop=s.id;b.append(s.label+' ');
 if(!s.play&&!s.watch){const badge=document.createElement('small');badge.textContent=s.badge;b.append(badge);}
 b.onclick=()=>{selected=s.id;guide=[];routeError='';};
 group.append(b);
 if(s.play){
  const play=document.createElement('button');play.type='button';play.dataset.play=s.id;play.className='primary';
  play.textContent='Play';play.setAttribute('aria-label','Play '+(gameNames[s.id]??s.label));
  play.onclick=()=>{
   if(!readySolo(s.id))return;
   update(session.view());
   $('start').focus();
  };
  group.append(play);
 }
 if(s.watch){
  const watch=document.createElement('button');watch.type='button';watch.dataset.watch=s.id;
  watch.textContent='Watch';watch.setAttribute('aria-label','Watch '+(gameNames[s.id]??s.label));
  watch.onclick=()=>enter('watch',s.id);
  group.append(watch);
 }
 $('stops').append(group);
}
for(const {id,title,badge} of previewCatalog()){
 const row=document.createElement('li');row.dataset.game=id;
 const name=document.createElement('span');name.textContent=title;row.append(name);
 const venue=ranchVenuePreview(id);
 if(venue){
  row.dataset.venue=venue.stationId;
  const note=document.createElement('span');note.className='catalog-venue-note';
  note.textContent=venue.note;
  name.append(note);
  const modes=document.createElement('span');modes.className='catalog-mode-links';
  if(venue.previewHref){
   const a=document.createElement('a');a.href=venue.previewHref;a.textContent='View venue';
   a.setAttribute('aria-label','View '+title+' preview');
   modes.append(a);
  }
  for(const [mode,label] of [['watch','Watch'],['solo','Play solo']]){
   const href=ranchVenueLaunch(id,mode);
   if(!href)continue;
   const a=document.createElement('a');a.href=href;a.dataset.mode=mode;a.textContent=label;
   a.setAttribute('aria-label',label+' '+title);
   modes.append(a);
  }
  if(modes.childElementCount)row.append(modes);
 }
 if(!ranchVenueLaunch(id,'solo')){const tag=document.createElement('small');tag.textContent=venue?.badge??badge;row.append(tag);}
 $('catalog-rows').append(row);
}
const roundAudio=createGameAudio({volume:.38,maxVoices:2});
const showCatchCue=createCatchCue(()=>roundAudio.play('select').catch(()=>{}));
const showRoleCue=createHayRoleCue(()=>roundAudio.play('relay').catch(()=>{}));
const clear=()=>{held.clear();arrows.clear();approachHen=false;session.clearInput();};
try{
 gl=canvas.getContext('webgl',{alpha:false});if(!gl)throw Error('WebGL unavailable');
 scene=createScene(canvas);
}catch{
 $('status').textContent='This browser could not open the 3D ranch. Use a browser with WebGL available.';
 $('watch').disabled=true;$('solo').disabled=true;throw Error('WebGL rendering unavailable');
}
const layout=createLobbyScene({wagonCondition:'empty',porchGoose:false}),light=roundLighting(1,3);
const world=layout.meshes.map(m=>scene.mesh(shadeLightingMesh(m.prepared,light,layout)));
const arena=scene.mesh(roundupBoundaryMesh());
const bale=scene.mesh(shadeLightingMesh(prepareLightingMesh(rectangularBaleMesh().data),light));
const [wx,wy]=WAGON_POSITION,hayActors=HAY_ACTORS;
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
function readySolo(id){
 const {phase,mode}=session.view();
 if(phase!=='ranch'||mode!=='solo'||!stop(id)?.play||!session.ready(id))return false;
 guide=[];selected=id;routeError='';clear();return true;
}
function activate(){
 if(document.hidden)return;
 const {phase,mode}=session.view();
 const at=nearby();
 if(phase==='ranch'&&at)readySolo(at.id);
 else if(phase==='playing'&&mode==='solo')session.action();
}
function back(){
 const {mode,activity}=session.view();
 session.back();clear();
 if(mode==='solo'&&activity===tripActivity&&stationReturn){
  farm={...farm,position:stationReturn.slice(0,2)};selected=activity;guide=[];routeError='';
 }
 if(mode==='watch')flyTime=-3; // Scenic view until the user selects Watch Hen Roundup.
}
function enter(mode,target='coop'){
 if(mode==='watch'&&!stop(target)?.watch)return;
 if(!session.enter(mode))return;
 clear();guide=[];farm=createLobby();flyTime=0;selected='coop';watchTarget=target;routeError='';
}
$('watch').onclick=()=>enter('watch');
$('solo').onclick=()=>enter('solo');
$('main-menu').onclick=()=>{session.menu();clear();guide=[];};
function leaveForHome(){
 if(!tripHomeHref)return false;
 if(homeLeaving)return true;
 homeLeaving=true;
 const {mode,phase,activity}=session.view();
 let href;
 if(mode==='solo'&&phase==='result'&&activity===tripActivity){
  href=$('trip-return').href;
 }else{
  session.menu();clear();guide=[];
  href=cancelledHomeReturnHref(venueTrip.returnTarget,departureId,tripVenue)??tripHomeHref;
 }
 location.assign(href);
 return true;
}
$('my-ranch').addEventListener('click',event=>{
 if(!tripHomeHref||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
 event.preventDefault();leaveForHome();
});
window.addEventListener('pageshow',()=>{homeLeaving=false;});
$('action').onclick=activate;
$('approach-hen').onclick=()=>{approachHen=!approachHen;};
$('guide').onclick=()=>{
 if(guide.length){guide=[];return;}
 const path=ranchGuide(farm.position,selected);routeError=path?'':'Move onto the path, then try the walking guide again.';guide=path||[];
};
$('flyover').onclick=()=>{flyTime=0;};
function finishWatchIntro(){
 if(document.hidden||!beginWatchRound(session,watchTarget,flyTime))return false;
 last=null;
 return true;
}
$('skip-intro').onclick=()=>{
 const focusWasOnSkip=document.activeElement===$('skip-intro');
 if(!finishWatchIntro())return;
 update(session.view());
 if(focusWasOnSkip)$('pause').focus({preventScroll:true});
};
$('next-watch').onclick=()=>{watchTarget=session.view().activity==='hay'?'coop':'hay';session.back();flyTime=0;};
for(const id of ['start','replay'])$(id).onclick=()=>{tripResult=null;clear();if($('catch-sound').checked)roundAudio.unlock().catch(()=>{});session.start();};
for(const id of ['ready-back','result-back'])$(id).onclick=back;
$('leave').onclick=()=>{if(!leaveForHome())back();};
// The first frame after either toggle must not charge a wall-clock gap to the round.
function togglePause(){clear();last=null;session.pause();}
for(const id of ['pause','resume'])$(id).onclick=togglePause;
const stillCamera=bindStillCamera({control:$('calm'),media,notice:$('motion-note')});
window.addEventListener('pageshow',event=>{if(event.persisted)stillCamera.restore();});
const restoreOutfit=()=>{$('outfit').value=readLook();};
restoreOutfit();
window.addEventListener('pageshow',event=>{if(event.persisted)restoreOutfit();});
for(const option of $('outfit').options)option.textContent=wardrobe[option.value]+' outfit';
$('outfit').onchange=()=>saveLook($('outfit').value);
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase(),p=session.view().phase;
 if(document.hidden||e.target?.matches('input,select,summary'))return;
 if(['ranch','playing'].includes(p)&&motionKeys.has(k)){e.preventDefault();if(!e.repeat)held.add(k);}
 if(k===ACTION_KEY.toLowerCase()&&!e.repeat){e.preventDefault();activate();}
 if(k==='escape'&&!e.repeat&&p==='playing')togglePause();
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',clear);
const interruptInput=()=>{clear();guide=[];last=null;};
document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptInput();});
bindInputInterruptions(window,interruptInput);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{if(document.hidden||e.button!==0)return;arrows.hold(e.pointerId,b,b.dataset.key);};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>arrows.release(e.pointerId,b));
}
function show(id,visible){if($(id).hidden===visible)$(id).hidden=!visible;}
function label(id,text){if($(id).textContent!==text)$(id).textContent=text;}
function update(s){
 const {phase,round,mode,paused,terminal,activity,actionFeedback}=s;
 const hay=activity==='hay',name=hay?'Buck the Hay':'Hen Roundup';
 const canAct=phase==='playing'&&round.owner==='human'&&!paused;
 const at=nearby();
 document.body.dataset.phase=phase;
 document.body.dataset.activity=activity;
 for(const p of ['menu','ready','result'])show(p,phase===p);
 show('paused',paused);show('main-menu',phase!=='menu');
 show('pause',phase==='playing'&&!paused);show('walk',canAct||phase==='ranch');
 show('directory',phase==='ranch');show('guide',phase==='ranch'&&!precise(selected));
 show('flyover',phase==='flyover'&&flyTime<0);show('skip-intro',phase==='flyover'&&mode==='watch'&&flyTime>=0);show('next-watch',phase==='result'&&mode==='watch');
 show('round-strip',phase==='playing'&&!paused);
 const feedback=$('catch-feedback');
 feedback.dataset.outcome=actionFeedback?.state??'';
 label('catch-feedback',actionFeedback?.message??'');
 show('approach-hen',canAct&&!hay);label('approach-hen',approachHen?'Stop approaching':'Approach a hen');
 show('trip-return',!!tripHomeHref&&mode==='solo'&&tripActivity===activity&&phase==='result');show('trip-note',tripActivity===activity&&phase==='result');
 if(phase==='ranch'){
  for(const b of $('stops').querySelectorAll('[data-stop]')){const on=String(b.dataset.stop===selected);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on);}
  label('route-hint',stop(selected).hint);
 }
 label('guide',guide.length?'Stop walking':'Walk to '+stop(selected).label);
 label('flyover','Watch '+stop(watchTarget).label);
 const cueOptions={sound:$('catch-sound').checked&&!document.hidden};
 const roleCue=showRoleCue(s,cueOptions);
 label('hay-role-cue',roleCue);
 show('hay-role-cue',!!roleCue);
 const readyToCatch=showCatchCue(s,cueOptions);
 show('catch-window',readyToCatch);
 const actionId=canAct?(hay?hayActionId(round.phase,readyToCatch):readyToCatch?'catchNow':'catch'):'enter';
 const prompt=actionPrompt(actionId)??actionPrompt('enter');
 const keyboardAvailable=canAct||(phase==='ranch'&&Boolean(at));
 label('action',prompt.label);
 label('action-keyboard',keyboardAvailable?prompt.keyboard:'');
 show('action-keyboard',keyboardAvailable);
 $('action').disabled=!canAct&&!at;
 if(phase==='menu')label('status','This pilot runs on one device. No room code needed.');
 if(phase==='flyover')label('status',flyTime<0?'Back over the ranch. Pick a round when you’re ready.':'Crossroads → '+stop(watchTarget).label+' · Watch the farmhands.');
 if(phase==='ranch')label('status',routeError||(at?'At '+at.label+'. '+actionPrompt('enter').keyboard+'.':'Ranch lobby. Pick a stop or walk there yourself.'));
 if(phase==='ready'){
  label('ready-title',name);
  label('ready-notes',hay?'You toss first. After the first wagon, switch roles: catch on the cue and stack the bale. Use E or the action button.':'You take the first turn. Get close to a hen and press E or Catch. The farmhand takes the next turn. Most hens wins.');
  label('status','Ready · '+stop(activity).label);
 }
 if(phase==='playing'){
  const hud=roundHud({activity,phase:hay?'running':round.phase,remaining:round.remaining,owner:round.owner,team:round.team,caught:round.caught,stacked:round.stacked,relay:round},{paused,humanSeat:mode==='solo'?0:null,showHandoffClock:true});
  const time=hud?.clock??'--:--';
  if(paused)label('paused-clock','Time remaining: '+time);
  label('round-objective',hay?'Fill both wagons':'Catch the most hens');
  label('round-hud',hay?'Wagon '+round.wagon+'/2 · '+time+' · '+round.stacked+'/12 bales':(round.team==='red'?'Red':'Blue')+' · '+time+' · '+round.caught+'/6 hens');
  label('status',paused?'Paused':hay?(hud?.roles??'')+' · '+round.note:round.owner==='human'?'Your turn. Get close to a hen and catch.':mode==='watch'?'Watch mode · The farmhand follows the same rules.':'Farmhand’s turn.');
 }
 if(phase==='result'){
  label('result-title',name+' results');
  if(tripActivity===activity){
   const messages=hay?{earned:'Both wagons are in. See your hay at home and claim another neighboring square.',partial:'The barn will show the bales you actually stacked. Finish both wagons across the role swap to earn a square.','no-change':'Your barn already shows a result this good. Finish both wagons to earn the square.','already-earned':'The hay and its land reward are already recorded.'}:{earned:'One egg is waiting at home. Claim your first neighboring square there.','already-earned':'Your first egg and land reward are already recorded.'};
   label('trip-note',tripResult==='practice'?'Practice rounds do not earn home rewards.':tripResult==='unavailable'?'This browser could not save the home reward.':messages[tripResult]??(hay?'Take a turn yourself and stack bales to leave a hay trace at home.':'Catch at least one hen yourself to earn the home reward.'));
  }
  label('tally',hay?terminal.stacked+' of 12 bales stacked':'Red: '+terminal.scores.red+' · Blue: '+terminal.scores.blue);
  label('outcome',hay?(terminal.status==='timeout'?'Time’s up. Only stacked bales count.':'Both wagons loaded!'):terminal.result.tie?'Tie round.':terminal.result.winners[0].label+' wins.');
  label('result-back',mode==='watch'?'Back to flyover':'Back to ranch');
  label('next-watch',activity==='hay'?'Watch Hen Roundup':'Watch Buck the Hay');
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

function paintGoose(dt,position,quiet,visible){
 const cue=sampleGoose(visible?dt:0,visible?position:[0,0],{reducedMotion:quiet});
 const key=cue.meshArgs.join(':');
 if(!gooseMeshes.has(key))gooseMeshes.set(key,scene.mesh(shadeLightingMesh(prepareLightingMesh(gooseMesh(...cue.meshArgs).data),light)));
 scene.paint(gooseMeshes.get(key),cue.origin,cue.angle);
 const nearby=Math.hypot(cue.origin[0]-position[0],cue.origin[1]-position[1])<3.7;
 show('goose-note',visible&&nearby&&!!cue.caption);
 if(visible&&nearby)label('goose-note',cue.caption?'Goose: '+cue.caption:'');
}
function paintHay(r,look,humanSeat){
 const actor=(seat,position,angle)=>scene.paint(meshFor(seat===1?'red':'blue',cosmeticSeatLook(look,humanSeat,seat)),[...position,0],angle,[0,0,0],[0,0,r.activeSeat===seat&&['flight','carrying'].includes(r.phase)?.55:0]);
 actor(1,hayActors[0],-Math.PI*.5);actor(2,hayActors[1],Math.PI*.5);
 for(let i=0;i<r.loaded.length;i++){
  const side=r.stackSides[i]??0;
  scene.paint(bale,[wx+side*.31,wy+Math.floor(i/2)*.56-.56,.48],0);
 }
 const [a,b]=hayActors[r.thrower-1], [c,d]=hayActors[r.catcher-1];
 if(r.phase==='flight'){
  const t=Math.min(1,r.flight/.72);
  scene.paint(bale,[a+(c-a)*t,b+(d-b)*t,.72+1.1*Math.sin(Math.PI*t)],0);
 }else if(r.phase==='carrying')scene.paint(bale,[c,d+.1,.7],0);
 else if(r.phase==='dropped')scene.paint(bale,[c,d+.15,.08],0);
}
function frame(t){
 const dt=last===null?0:Math.min(.08,(t-last)/1000);last=t;
 let s=session.view();
 const reduced=stillCamera.active();
 let justStartedWatch=false;
 if(s.phase==='flyover'&&flyTime>=0&&!document.hidden){
  flyTime+=dt;
  if(flyTime>=WATCH_LEAD_IN_SECONDS&&finishWatchIntro()){justStartedWatch=true;s=session.view();}
 }
 let move=movement();
 if(s.phase==='ranch'&&!document.hidden){
  if(Math.hypot(...move)>.06||precise(selected))guide=[];
  if(guide.length&&dt>0){
   const delta=guide[0].map((p,i)=>p-farm.position[i]);
   if(Math.hypot(...delta)<.045)guide.shift();
   else move=delta.map(x=>x/Math.max(3*dt,Math.hypot(...delta)));
  }
  farm=stepLobby(farm,{dt,move});
 }
 if(s.phase==='playing'&&!s.paused&&!document.hidden&&!justStartedWatch){
  const steer=henApproach(approachHen,s,move);
  approachHen=steer.active;
  move=steer.move;
  const caughtBefore=s.round.caught;session.tick(dt,move);s=session.view();
  if(s.activity==='coop'&&s.round?.caught>caughtBefore)approachHen=false;
 }
 update(s);
 const live=s.phase==='playing'||s.phase==='result',hay=live&&s.activity==='hay';
 const actor=live&&!hay?s.round.actor:farm;
 const wide=s.phase==='menu'||s.phase==='flyover';
 const {eye,target,zoom}=showcaseShot(s,{
  farmPosition:farm.position,watchTarget,flyTime,still:reduced,
  aspect:canvas.clientWidth/Math.max(1,canvas.clientHeight)
 });
 scene.begin(eye,target,zoom,t/1000);
 for(const m of world)scene.paint(m);
 const look=$('outfit').value;
 if(hay)paintHay(s.round,look,s.humanSeat);
 else{
  if(live){scene.paint(arena);for(const h of s.round.hens)paintHen(s.round,h,reduced);}
  if(!wide)scene.paint(meshFor(live?s.round.team:farm.team,live?cosmeticSeatLook(look,s.humanSeat,s.round.turn):look),[...actor.position,0],actor.angle,[2,!reduced&&!s.paused&&(Math.hypot(...move)>.08||(s.phase==='playing'&&s.round.owner==='bot'))?1:0,t/110]);
 }
 paintGoose(document.hidden?0:dt,farm.position,reduced,s.phase==='ranch');
 requestAnimationFrame(frame);
}
if(tripActivity){enter('solo');selected=tripActivity;farm={...farm,position:tripArrival.slice(0,2)};session.ready(tripActivity,{source:homeTripRoundSource(departureId,tripVenue)});}
requestAnimationFrame(frame);
