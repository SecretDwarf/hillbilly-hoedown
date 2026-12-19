import {bindInputInterruptions} from '../travel/input-interruptions.mjs';
import {createScene} from '../../movement/scene.js';
import {anchors,catchOffsets,venueMeshes} from './venue.mjs';
import {createGameAudio} from '../audio/audio.js';
import {dockCue} from './dock-cue.mjs';
import {produceMesh} from '../produce/produce.js';
import {farmerLook} from '../player-look/farmer-look.mjs';
import {landings,rocks} from '../../field-games/ferry.js';
import {openCreekPilot,creekGuide,installCreekPageExit} from './ferry-pilot.mjs';
import {acceptCreekUnload,takeCreekTrip} from '../homestead/progress.mjs';

const by=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const scene=createScene(canvas);
const audio=createGameAudio({volume:.38}),dockSound=by('dock-sound');
const scenery=venueMeshes({cargoDecor:false});
const raft=scene.mesh(scenery.find(p=>p.id==='raft').data);
const base=scenery.filter(p=>p.id!=='raft').map(p=>[scene.mesh(p.data),p.position,p.angle]);
const melon=scene.mesh(produceMesh({type:'watermelon',state:'whole'}).data);
const bankActor=farmerLook('blue','field');
const farmhand=scene.mesh(bankActor.data,bankActor.waveSections);
const bankSpot=[5.37,-.92,.24],passOrigin=[4.93,-.92,1.02];
const passButton=document.createElement('button');
passButton.type='button';passButton.id='bank-pass';passButton.textContent='Ask for a pass';
by('load').before(passButton);
const held=new Set(),touch=new Map();
let active=new URLSearchParams(location.search).get('trip')==='home'?takeCreekTrip():null;
let pilot=openCreekPilot(active),guide=false,last=null,receiptStatus='';
const world=(x,y)=>[4.25-(y-landings.start)/(landings.finish-landings.start)*8.52,x*1.4,0];
function stone(r){
 const data=[],n=6,radius=r.r*1.25;
 const rim=Array.from({length:n},(_,i)=>[radius*Math.cos(i*2*Math.PI/n),radius*Math.sin(i*2*Math.PI/n),.035]);
 for(let i=0;i<n;i++)for(const p of [rim[i],rim[(i+1)%n],[0,0,radius*.62]])data.push(...p,.37+i*.018,.40+i*.013,.37+i*.012);
 return scene.mesh(new Float32Array(data));
}
const stones=rocks.map(r=>[stone(r),world(r.x,r.y)]);
const show=(id,v)=>{if(by(id).hidden===v)by(id).hidden=!v;};
const say=(id,txt)=>{if(by(id).textContent!==txt)by(id).textContent=txt;};
function clear(){held.clear();touch.clear();}
installCreekPageExit(window,()=>pilot,()=>{active=null;guide=false;clear();});
passButton.onclick=()=>pilot.requestPass();
by('load').onclick=()=>pilot.load();
by('launch').onclick=()=>{
 pilot.launch();
 if(dockSound.checked&&pilot.view().phase==='crossing')audio.unlock().catch(()=>{});
};
dockSound.onchange=()=>{
 if(dockSound.checked)audio.unlock().catch(()=>{});
 else audio.stopAll();
};
by('net').onclick=()=>pilot.recover();
by('unload').onclick=()=>{
 const receipt=pilot.unload();
 if(receipt){receiptStatus=acceptCreekUnload(active,receipt);active=null;}
};
by('retry').onclick=()=>{active=null;receiptStatus='';pilot=openCreekPilot();guide=false;clear();};
by('assist').onclick=()=>{guide=!guide;};
window.addEventListener('keydown',e=>{
 if(document.hidden||e.repeat||!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)||pilot.view().phase!=='crossing')return;
 e.preventDefault();held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
bindInputInterruptions(window,()=>{clear();guide=false;last=null;});
for(const side of ['left','right']){
 const b=by(side);
 b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);touch.set(e.pointerId,side);};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>touch.delete(e.pointerId));
}
function frame(now){
 const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;
 const prior=pilot.view();
 const left=held.has('ArrowLeft')||held.has('KeyA')||[...touch.values()].includes('left');
 const right=held.has('ArrowRight')||held.has('KeyD')||[...touch.values()].includes('right');
 const raw=Number(right)-Number(left);
 if(raw)guide=false;
 if(!document.hidden)pilot.tick(raw||(guide?creekGuide(prior):0),dt);
 const v=pilot.view(),moving=v.phase==='crossing',loaded=v.phase==='loading',finished=v.phase==='result';
 const dock=dockCue(prior.phase,v.phase);
 if(dock.sound&&dockSound.checked)audio.play(dock.sound).catch(()=>{});
 by('cue').classList.toggle('is-docked',!!dock.text);
 const pass=v.bankPass,flying=pass&&pass.progress<1;
 for(const id of ['bank-pass','load','launch'])show(id,loaded);
 for(const id of ['left','right','assist'])show(id,moving);
 show('net',v.canRecover);show('unload',!!dock.text);show('retry',finished||v.phase==='cancelled');
 passButton.disabled=v.loaded===2||!!pass;
 by('load').disabled=v.loaded===2||!!flying;by('launch').disabled=v.loaded!==2;
 const pressed=String(guide);if(by('assist').getAttribute('aria-pressed')!==pressed)by('assist').setAttribute('aria-pressed',pressed);
 say('tally','On raft '+v.cargo+' / 2 · Delivered '+v.delivered+' / 2');
 say('cue',loaded?(flying?'Farmhand pass in flight.':pass?'Melon at the raft. Load it into the empty slot.':v.loaded===2?'Both melons are loaded. Cast off.':'Load two melons onto the raft.'):moving?(v.canRecover?'A melon fell out. Use the rescue net once if you need it.':'Steer around rocks or follow the channel.'):dock.text??(v.phase==='cancelled'?'Trip ended. Try again for practice or start a new saved trip from My Ranch.':v.delivered?({recorded:'Delivery complete. Saved to My Ranch.','already-recorded':'Delivery complete. No change to your best delivery.',unavailable:'Delivery complete. This browser could not save it to My Ranch.'}[receiptStatus]??'Delivery complete.'):'No melons delivered. Try the crossing again.'));
 const wide=canvas.clientWidth>=canvas.clientHeight;
 scene.begin([0,8,11],[0,0,0],wide?3.12:2.45,now/1000);
 for(const part of base)scene.paint(...part);
 for(const part of stones)scene.paint(...part);
 const at=world(v.x,v.y);scene.paint(raft,at);
 for(let i=0;i<v.cargo;i++)scene.paint(melon,at.map((p,k)=>p+(catchOffsets[i]?.[k]??0)));
 if(loaded)scene.paint(farmhand,bankSpot,-Math.PI*.5,[0,0,0],[0,0,flying?.6:0]);
 for(let i=0;i<(loaded?2-v.loaded-Number(!!pass):0);i++)scene.paint(melon,[5.48,-.36+i*.72,.24]);
 if(pass){
  const offset=catchOffsets[pass.slot],target=[at[0]+.43,at[1]+offset[1],offset[2]+.14];
  const t=pass.progress;
  const point=passOrigin.map((n,i)=>n+(target[i]-n)*t);
  point[2]+=.58*4*t*(1-t);
  scene.paint(melon,point);
 }
 for(let i=0;i<v.delivered;i++)scene.paint(melon,[anchors.delivery[0],anchors.delivery[1]-.23+i*.46,.69]);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
