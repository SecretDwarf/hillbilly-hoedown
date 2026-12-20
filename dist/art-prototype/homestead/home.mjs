import {bindInputInterruptions} from '../travel/input-interruptions.mjs';
import {createScene} from '../../movement/scene.js';
import {readLook,saveLook,wardrobe} from '../player-look/wardrobe.mjs';
import {readStillCamera,saveStillCamera} from '../showcase/access-preferences.mjs';
import {ACTION_KEY,actionPrompt} from '../../action-labels.js';
import {interactionAvailability,starterInteraction} from './interaction-readiness.mjs';
import {STARTER_HOME,resolveHomeReturn} from './starter-anchors.mjs';
import {HOME_TILE_SIZE,STARTER_PATH,homeTileEdges,homeWalkBounds} from './walkway.mjs';
import {resolvePlotPreview} from './plot-preview.mjs';
import {supperLandShot} from './supper-land-shot.mjs';
import {supperRewardBeats,supperRewardShot} from './supper-reward-shots.mjs';
import {stepLobby} from '../lobby/lobby.js';
import {farmhouseMesh} from '../farmhouse/farmhouse.js';
import {barnMesh} from '../barn/barn.js';
import {coopMesh} from '../coop/coop.js';
import {grannySceneMesh} from '../granny/granny-scene.js';
import {crateMesh} from '../crate/crate.js';
import {homePorchGoose} from './porch-goose.mjs';
import {createHomeFarmerAppearance} from './farmer-appearance.mjs';
import {FARMHOUSE_ORIGIN,rewardPlacement} from './reward-anchors.mjs';
import {rewardProps} from '../homestead-effects/reward-props.mjs';
import {planVenueTrip} from '../travel/home-venue-routes.mjs';
import {recordHomeDeparture,takeHomeReturnDeparture} from '../travel/home-departure.mjs';
import {armCreekTrip,claimHomeSquare,homeClaimChoices,homeEggCount,homeProgress,hayHomeTrace,pendingHomeSquares} from './progress.mjs';

import {loadMastery,nextMasteryGoal,canOpenRanchBuilder} from '../ranch-mastery/mastery.mjs';

import {armGreasedPigRanchTrial} from '../greased-pig/home-result.mjs';
import {armRabbitHuntRanchTrial} from '../rabbit-hunt/home-result.mjs';
import {armRanchSlalom,plainRanchResults} from './plain-results.mjs';
import {createHomeBuilder,openHomeBuilderEditor} from '../ranch-builder/layout.mjs';
import {readRanchLayoutView} from '../ranch-builder/layout-view.mjs';
import {makeFootprintPreview} from '../ranch-builder/preview.mjs';
import {workshopAccess} from '../course-workshop/access.mjs';
import {openWorkshop,sample} from '../course-workshop/model.mjs';
import {renderGateMove} from '../course-workshop/gate-move.mjs';
import {stageWorkshopDrive} from '../course-workshop/test-drive.mjs';

const byId = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const editorNote = 'Editor access is not available in this prototype yet.';
function homeStorage(){
 try{return globalThis.localStorage;}catch{return undefined;}
}
function readHomeMastery(){return loadMastery(homeStorage(),'home');}
function homeWorkshopAccess(){return workshopAccess(readHomeMastery(),homeStorage());}
function currentMasteryGoal(){return nextMasteryGoal(readHomeMastery());}
const cards = {
  granny: ["Granny's porch", ""],
  barn: ['Barn chests', 'Choose a chest to look inside.',
    ['blueprints','materials','decorations','wardrobe','settings'].map(id =>
      `<button data-card="${id}">${id[0].toUpperCase()+id.slice(1)}</button>`).join(' ')],
  blueprints: ['Blueprints', 'Empty. Building plans will go here.'],
  materials: ['Materials chest', 'Empty. This chest holds supplies for construction.'],
  decorations: ['Decorations', 'Empty. This chest is for ornaments to place around the yard.'],
  wardrobe: ['Wardrobe', 'Pick a cosmetic outfit for your farmer. Opening the wardrobe does not change it.'],
  settings: ['Settings & access', 'Use Tab and Enter to open signs without walking. Escape closes this panel. Your camera preference applies in the ranch showcase. Device reduced-motion settings are always respected.',
    '<label><input id="still-camera" type="checkbox"> Use still camera cuts</label><p id="camera-status" role="status" hidden></p>'],
  builder: ['Ranch Builder · Locked', editorNote],
  course: ['Course Workshop · Locked', '']
};
function wardrobeControls(){
 const selected=readLook();
 const buttons=Object.entries(wardrobe).map(([id,label])=>
  `<button type="button" data-look="${id}" aria-pressed="${id===selected}">Wear ${label}</button>`).join(' ');
 return `<div role="group" aria-label="Choose an outfit">${buttons}</div><p id="wardrobe-status" role="status">Current outfit: ${wardrobe[selected]}.</p>`;
}
function show(id) {
  if(id==='builder' && byId('builder').disabled)return;
  const [title, description, options = ''] = cards[id];
  const builder=id==='builder'?openHomeBuilderEditor({profileId:'home',storage:homeStorage(),claims:progress.claims}):null;
  const courseAccess=id==='course'?homeWorkshopAccess():null;
  dialog.querySelector('h2').textContent = builder?'Ranch Builder':courseAccess?.sampleCompleted?'Course Workshop':title;
  byId('details').innerHTML = `${description&&id!=='builder' ? '<p>'+description+'</p>' : ''}${id==='wardrobe' ? wardrobeControls() : options}` +
    (['blueprints','materials','decorations','wardrobe','settings'].includes(id)
      ? ' <button data-card="barn">Barn chests</button>' : '');
  if(builder){
    const view=document.createElement('p');
    view.id='personal-layout-status';
    view.setAttribute('role','status');
    const error=builder.reload(),coop=builder.layout.coop;
    view.textContent=error || (coop?'Saved hen house: '+coop.x+', '+coop.y+' ('+coop.degrees+' degrees).':
      builder.hasPersonalCopy?'Your personal copy is saved. Default is unchanged.':'No personal ranch copy saved yet.');
    const info=document.createElement('p');
    const describe=coop=>info.textContent=coop?'Choose a new spot to move your hen house, or rotate it where it stands.':'Mastery complete. You can place one hen house in your personal copy of Default.';
    describe(coop);
    const apply=problem=>{
      if(problem)return problem;
      const piece=builder.layout.coop;
      view.textContent=piece?'Saved hen house: '+piece.x+', '+piece.y+' ('+piece.degrees+' degrees).':'Personal copy saved without a hen house.';
      describe(piece);
      byId('builder-preview').replaceWith(preview());
      refreshHomeLayout(piece);showProgress();draw();
      return null;
    };
    const preview=()=>{
      const section=makeFootprintPreview(builder,{onPlace:(x,y)=>apply(builder.saveNewCoop(x,y)),
      onMove:(x,y)=>apply(builder.saveMovedCoop(x,y)),onRotate:()=>apply(builder.saveRotatedCoop())});
      const undo=document.createElement('button');
      undo.type='button';undo.id='undo-ranch-edit';undo.textContent='Undo';
      undo.disabled=!builder.canUndoSavedEdit;
      undo.onclick=()=>{
        const problem=apply(builder.saveUndo());
        if(problem)view.textContent=problem;
      };
      const cancel=document.createElement("button");
      cancel.type="button";cancel.id="cancel-ranch-preview";cancel.textContent="Cancel";
      cancel.onclick=()=>dialog.close();
      section.append(undo,cancel);
      return section;
    };
    byId('details').append(info,view);
    if(!error&&builder.hasPersonalCopy)byId('details').append(preview());
    if(!error&&!builder.hasPersonalCopy){
      const copy=document.createElement('button');
      copy.id='create-personal-layout';
      copy.type='button';
      copy.textContent='Create personal copy';
      copy.onclick=()=>{
        const problem=builder.createPersonalCopy();
        view.textContent=problem||'Your personal copy is saved. Default is unchanged.';
        if(!problem){
          copy.disabled=true;
          byId('details').append(preview());
          selectLayout('personal');
        }
      };
      byId('details').append(copy);
    }
  }else if(courseAccess){
    const line=document.createElement('p');
    let route;
    if(!courseAccess.mastered)line.textContent=currentMasteryGoal().text+' Course Workshop also requires the official Shopping Cart Slalom sample.';
    else if(!courseAccess.sampleCompleted)line.textContent='Finish the official Shopping Cart Slalom sample to unlock Course Workshop.';
    else{
      const workshop=openWorkshop({access:homeWorkshopAccess,storage:homeStorage()});
      try{
        const course=workshop.load()??sample;
        line.textContent=course.name+' route preview. Choose one gate to move or reorder.';
        route=renderGateMove(workshop,document,draft=>{
          try{
            if(!stageWorkshopDrive(draft,homeWorkshopAccess(),sessionStorage))return false;
            location.href='../../index.html?workshop-drive=1';
            return true;
          }catch{return false;}
        });
      }
      catch{line.textContent='Course Workshop is unlocked, but this browser could not read your saved course.';}
    }
    byId('details').append(line);
    if(route)byId('details').append(route);
  }else if(id==='granny'||id==='builder'){
    const line=document.createElement('p');
    line.textContent=currentMasteryGoal().text;
    byId('details').prepend(line);
  }
  if (id==='settings') {
    const control=byId('still-camera');
    control.checked=readStillCamera(matchMedia('(prefers-reduced-motion: reduce)').matches);
    control.onchange=()=>{
      const status=byId('camera-status');
      status.hidden=saveStillCamera(control.checked);
      status.textContent=status.hidden ? '' : 'This browser could not save your camera preference.';
    };
  }
  byId('interaction-status').textContent='';
  byId('panel-interaction-status').textContent='';
  if (!dialog.open) dialog.showModal();
  draw();
  dialog.querySelector('button').focus();
  reset();
}
for (const id of Object.keys(cards)) {
  if (byId(id)) byId(id).onclick = () => show(id);
}
byId('barn-settings').onclick = () => show('settings');

dialog.onclick = event => {
  const choice=event.target.dataset.look;
  if(choice && Object.hasOwn(wardrobe,choice)){
   const saved=saveLook(choice);
   if(saved)for(const button of dialog.querySelectorAll('[data-look]')){
    button.setAttribute('aria-pressed',String(button.dataset.look===choice));
   }
   byId('wardrobe-status').textContent=saved ? wardrobe[choice]+' outfit saved.' : 'This browser could not save your outfit.';
   if(saved&&homeFarmer.refresh())draw();
   return;
  }
  if (event.target.dataset.card) show(event.target.dataset.card);
};

const canvas = document.querySelector('canvas');
const scene = createScene(canvas);
const props = [];
function place(model, x, y, z = 0) {
  props.push([scene.mesh(model.data), [x,y,z]]);
}
function patch(x,y,w,h,z,color) {
  const vertices = [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
  place({data:new Float32Array(vertices.flatMap(([a,b]) => [a*w,b*h,0,...color]))},x,y,z);
}
patch(-60,-60,120,120,0,[.48,.68,.32]);
patch(STARTER_PATH.x,STARTER_PATH.y,STARTER_PATH.w,STARTER_PATH.h,.012,[.87,.71,.45]);
place(farmhouseMesh(),...FARMHOUSE_ORIGIN);
place(grannySceneMesh({goose:false}),...STARTER_HOME.porch.position);
const porchGoose=homePorchGoose();
const porchGooseMesh=scene.mesh(porchGoose.mesh.data);
place(barnMesh(),...STARTER_HOME.barn.position);
['red','pine','weathered'].forEach((finish,i) => place(crateMesh({finish}),-5.2+i*1.2,-.78));
const homeFarmer=createHomeFarmerAppearance(scene);
const tileMesh=scene.mesh(new Float32Array([[0,0],[13,0],[13,13],[0,0],[13,13],[0,13]].flatMap(([x,y])=>[x,y,0,.61,.73,.35])));
const borderMesh=scene.mesh(new Float32Array([[0,0],[13,0],[13,.11],[0,0],[13,.11],[0,.11]].flatMap(([x,y])=>[x,y,0,.94,.81,.47])));
const previewFill=scene.mesh(new Float32Array([[0,0],[13,0],[13,13],[0,0],[13,13],[0,13]].flatMap(([x,y])=>[x,y,0,.77,.81,.45])));
const makeHomeReward=(kind,count,anchor)=>anchor?rewardProps(kind,count).map(part=>[
 scene.mesh(part.mesh.data.map((v,i)=>i%6<3?v*part.scale:v)),
 part.position.map((p,i)=>p+anchor.origin[i])
]):[];
const connected=['hen-house','hay-yard'];
if(planVenueTrip('hen-house','noticeboard',connected)){
 const henTrip='../showcase/?trip=hen';
 byId('travel-hen').href=henTrip;
 const firstJob=byId('granny-job');
 firstJob.href=henTrip;
}
if(planVenueTrip('hay-yard','noticeboard',connected)){
 byId('travel-hay').href=byId('granny-hay-job').href='../showcase/?trip=hay';
}
let progress=homeProgress(),saveIssue='';
byId('travel-slalom').onclick=()=>{
 const id=globalThis.crypto?.randomUUID?.()??('slalom-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(armRanchSlalom(id))location.href='../../index.html?home-slalom='+encodeURIComponent(id);
 else{saveIssue='This browser could not start a recorded Slalom trial.';showProgress();}
};
byId('travel-creek').onclick=()=>{
 const roundId=globalThis.crypto?.randomUUID?.()??('creek-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(armCreekTrip(roundId))location.href='../creek-venue/play.html?trip=home';
 else{saveIssue='This browser could not start a saved Creek trip. Creek practice is still available.';showProgress();}
};
const westCount=()=>progress.claims.filter(side=>side==='west').length;
const eastCount=()=>progress.claims.length-westCount();
const savedLayout=createHomeBuilder({profileId:'home',storage:homeStorage(),claims:progress.claims,canEdit:()=>false});
const placedCoopMesh=scene.mesh(coopMesh().data);
const hayTrace=hayHomeTrace(progress);
let coop,placement,porchReward,hayReward,melonReward;
function refreshHomeLayout(piece){
 coop=piece;
 placement=Object.fromEntries(['egg','hay','melon'].map(kind=>[kind,rewardPlacement(kind,{coop})]));
 porchReward=makeHomeReward('egg',homeEggCount(progress),placement.egg.anchor);
 hayReward=makeHomeReward('hay',hayTrace.visibleBales,placement.hay.anchor);
 melonReward=makeHomeReward('melon',progress.creekMelons,placement.melon.anchor);
}
let layoutView='personal';
function selectLayout(requested){
 const view=readRanchLayoutView(savedLayout,requested);
 layoutView=view.mode;
 byId('layout-switch').hidden=!view.hasPersonalCopy;
 byId('layout-default').setAttribute('aria-pressed',String(layoutView==='default'));
 byId('layout-personal').setAttribute('aria-pressed',String(layoutView==='personal'));
 byId('layout-status').textContent=layoutView==='default'?'Showing the original layout. Your personal ranch is saved.':'Showing your personal ranch.';
 byId('builder').disabled=view.hasPersonalCopy&&layoutView==='default';
 refreshHomeLayout(view.layout.coop);
}
for(const mode of ['default','personal'])byId('layout-'+mode).onclick=()=>{
 selectLayout(mode);showProgress();draw();
};
selectLayout('personal');
const claimSides=['west','east'];
let claimChoices=[],hoveredClaim=null,focusedClaim=null,plotPreview=null,landReview=false,rewardBeat=null;
function updatePlotPreview(){
 plotPreview=landReview?null:resolvePlotPreview(claimChoices,{hovered:hoveredClaim,focused:focusedClaim});
 const note=byId('claim-preview');
 note.textContent=plotPreview?'Preview: '+(plotPreview.side==='west'?'barn-side':'porch-side')+' square. Nothing is claimed yet.':'';
 canvas.dataset.previewColumn=plotPreview?String(plotPreview.column):'';
}
function showMasteryGoal(){
 const mastery=readHomeMastery();
 const goal=nextMasteryGoal(mastery);
 const builder=byId('builder');
 builder.textContent=canOpenRanchBuilder(mastery)?'Ranch Builder':cards.builder[0];
 byId('course').textContent=workshopAccess(mastery,homeStorage()).sampleCompleted?'Course Workshop':cards.course[0];
 byId('mastery-heading').textContent=goal.activity==='coop'?"Granny's first job:":goal.activity==='hay'?"Granny's next job:":'Ranch mastery:';
 byId('mastery-goal').textContent=goal.text;
 const hen=byId('granny-job'),hay=byId('granny-hay-job');
 hen.hidden=goal.activity!=='coop'||!hen.hasAttribute('href');
 hay.hidden=goal.activity!=='hay'||!hay.hasAttribute('href');
 byId('granny-first-job').hidden=false;
}
function showProgress(){
 showMasteryGoal();
 const tiles=1+progress.claims.length, pending=pendingHomeSquares(progress);
 const terms=[tiles===1?'1 starter square':tiles+' land squares'];
 const plain=byId('plain-results');
 plain.replaceChildren(...plainRanchResults().map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
 plain.hidden=!plain.childElementCount;
 const hayNote=byId('hay-trace');
 hayNote.hidden=hayTrace.status==='none';
 hayNote.textContent=hayTrace.message;
 const eggs=homeEggCount(progress);
 if(eggs)terms.push(eggs+(eggs===1?' egg':' eggs')+(placement.egg.anchor?' at the porch':' earned'));
 if(progress.hayBales)terms.push(progress.hayBales+' hay '+(progress.hayBales===1?'bale':'bales')+(placement.hay.anchor?' by the barn':' earned'));
 if(progress.creekMelons)terms.push(progress.creekMelons+' '+(progress.creekMelons===1?'melon':'melons')+' delivered at Creek Dock');
 if(pending)terms.push(pending+' unclaimed '+(pending===1?'square':'squares')+' · Choose the next boundary.');
 const blocked=[
  ['egg','Egg basket',progress.henRound],['hay','Hay display',progress.hayBales],['melon','Melon display',progress.creekMelons]
 ].filter(([kind,,earned])=>earned&&!placement[kind].anchor);
 const suggestion=byId('reward-placement');
 suggestion.hidden=blocked.length===0;
 suggestion.textContent=blocked.map(([kind,name])=>{
  const spot=placement[kind].suggestion;
  return name+': the usual spot is occupied. '+(spot?'Suggested spot: '+spot.label+'.':'No nearby spot is clear.')+' Your reward and layout are unchanged.';
 }).join(' ');
 byId('home-progress').textContent=saveIssue||terms.join(' · ');
 claimChoices=homeClaimChoices(progress);
 byId('land-claims').hidden=claimChoices.length===0;
 for(const side of claimSides){
  const button=byId('claim-'+side),choice=claimChoices.find(plot=>plot.side===side);
  button.hidden=!choice;
  if(choice){button.dataset.column=String(choice.column);button.dataset.row=String(choice.row);}
  else{delete button.dataset.column;delete button.dataset.row;}
 }
 updatePlotPreview();
}
for(const side of claimSides){
 const button=byId('claim-'+side);
 const refresh=()=>{updatePlotPreview();draw();};
 button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'){hoveredClaim=side;refresh();}});
 button.addEventListener('pointerleave',()=>{if(hoveredClaim===side){hoveredClaim=null;refresh();}});
 button.addEventListener('focus',()=>{focusedClaim=side;refresh();});
 button.addEventListener('blur',()=>{if(focusedClaim===side){focusedClaim=null;refresh();}});
 button.onclick=event=>{
  const {column,row}=event.currentTarget.dataset;
  if(column===undefined||row===undefined)return;
  const result=claimHomeSquare({column:Number(column),row:Number(row)});saveIssue=result==='unavailable'?'This browser could not save the land claim.':'';
  hoveredClaim=null;focusedClaim=null;
  progress=homeProgress();showProgress();draw();
 };
}
showProgress();
const homeParams = new URLSearchParams(location.search);
const returnAnchor = homeParams.get('arrival');
const homeArrival = resolveHomeReturn({scene:'home',anchor:returnAnchor});
const returned = homeArrival ? takeHomeReturnDeparture(homeParams.get('returnTrip'),homeParams.get('venue')) : null;
const arrivalBounds=homeWalkBounds(progress.claims);
const captured = returned && returned.x >= arrivalBounds.minX && returned.x <= arrivalBounds.maxX && returned.y >= arrivalBounds.minY && returned.y <= arrivalBounds.maxY ? returned : null;
if (homeArrival) canvas.dataset.arrival = captured ? 'captured' : returnAnchor;
let [x,y] = captured ? [captured.x,captured.y] : homeArrival ?? [4,.55], angle = captured?.angle ?? 0;
let departing=false;
window.addEventListener('pageshow',()=>{departing=false;showMasteryGoal();if(homeFarmer.refresh())draw();});
const departures=[['travel-hen','hen-house'],['granny-job','hen-house'],['travel-hay','hay-yard'],['granny-hay-job','hay-yard']];
const recordedPigTest=homeParams.get('ranch-qa')==='greased-pig';
if(recordedPigTest||homeParams.get('playtest')==='greased-pig'){
 const practice=document.createElement('a');
 practice.id='travel-pig-practice';
 practice.textContent=recordedPigTest?'Start recorded Greased Pig trial':'Greased Pig local practice';
 practice.href='../greased-pig/playtest.html';
 byId('travel-hay').after(' ',practice);
 departures.push([practice.id,'greased-pig']);
}
const recordedRabbitTest=homeParams.get('ranch-qa')==='rabbit-hunt';
if(recordedRabbitTest){
 const trial=document.createElement('a');
 trial.id='travel-rabbit-trial';
 trial.textContent='Start recorded Rabbit Hunt trial';
 trial.href='../rabbit-hunt/playtest.html?mode=solo';
 byId('travel-hay').after(' ',trial);
 departures.push([trial.id,'rabbit-hunt']);
}
for(const [linkId,venue] of departures){
 const link=byId(linkId);
 if(!link.hasAttribute('href'))continue;
 link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  event.preventDefault();
  if(departing)return;
  departing=true;
  const id=globalThis.crypto?.randomUUID?.()??('home-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  const url=new URL(link.href);
  const trial=venue==='greased-pig'&&recordedPigTest?
    {arm:armGreasedPigRanchTrial,name:'Greased Pig'}:
    venue==='rabbit-hunt'&&recordedRabbitTest?{arm:armRabbitHuntRanchTrial,name:'Rabbit Hunt'}:null;
  if(recordHomeDeparture(id,venue,{x,y,angle})){
   url.searchParams.set('departure',id);
   if(trial&&!trial.arm(id)){
    saveIssue='This browser could not arm a recorded '+trial.name+' trial.';
    showProgress();
    departing=false;
    return;
   }
  }else if(trial){
   saveIssue='This browser could not save the departure for a recorded '+trial.name+' trial.';
   showProgress();
   departing=false;
   return;
  }
  location.assign(url.href);
 });
}
const use = byId('use'), barnTargets = byId('barn-targets');
dialog.addEventListener('close',()=>{byId('panel-interaction-status').textContent='';draw();});
function nearbyAvailability(){
 return interactionAvailability({target:starterInteraction({x,y}),busy:dialog.open?'panel':departing?'travel':null});
}
function draw() {
  const aspect = canvas.clientWidth / canvas.clientHeight;
  // Fit both roofs and the front walking strip. Project labels with the same camera.
  const savedFrame=supperLandShot(progress.claims,aspect);
  const framing=1+(progress.claims.length+Number(Boolean(plotPreview)))*.5;
  const zoom=landReview?savedFrame.zoom:Math.min(2.58/framing,2.38*aspect/framing);
  const center=landReview?savedFrame.center:(eastCount()-westCount()+(plotPreview?(plotPreview.side==='east'?1:-1):0))*6.5;
  canvas.dataset.ownedFrame=landReview?`${savedFrame.left},${savedFrame.right}`:'';
  const beats=landReview?supperRewardBeats(progress,placement):[];
  const selectedBeat=beats.find(beat=>beat.id===rewardBeat);
  canvas.dataset.rewardFrame=selectedBeat?.id??'';
  byId('supper-reward-beats').hidden=!beats.length;
  for(const id of ['egg','hay']){
    const button=byId('supper-beat-'+id);
    button.hidden=!beats.some(beat=>beat.id===id);
    button.setAttribute('aria-pressed',String(selectedBeat?.id===id));
  }
  if(landReview){
    const count=savedFrame.ownedCount;
    byId('supper-land-note').textContent=selectedBeat?.caption??(count===1?'Only the starter square is owned. No expansion has been claimed.':`${count} owned squares, including the starter square.`);
  }
  if(selectedBeat){
    const camera=supperRewardShot(selectedBeat,aspect);
    scene.begin(camera.eye,camera.target,camera.zoom);
  }else scene.begin([center,16,14],[center,-1,0],zoom/Math.min(1,aspect));
  const {left,right}=homeTileEdges(progress.claims);
  for(let x0=left;x0<right;x0+=HOME_TILE_SIZE)if(x0!==-HOME_TILE_SIZE/2)scene.paint(tileMesh,[x0,-7,.005]);
  for(let x0=left;x0<right;x0+=HOME_TILE_SIZE){scene.paint(borderMesh,[x0,6,.017]);scene.paint(borderMesh,[x0,-7,.017]);}
  scene.paint(borderMesh,[left,-7,.017],Math.PI/2);scene.paint(borderMesh,[right,-7,.017],Math.PI/2);
  if(plotPreview){
    const {left,bottom,size}=plotPreview;
    scene.paint(previewFill,[left,bottom,.01]);
    scene.paint(borderMesh,[left,bottom,.020]);
    scene.paint(borderMesh,[left,bottom+size,.020]);
    scene.paint(borderMesh,[left,bottom,.020],Math.PI/2);
    scene.paint(borderMesh,[left+size,bottom,.020],Math.PI/2);
  }
  for (const prop of props) scene.paint(...prop);
  if(coop)scene.paint(placedCoopMesh,[coop.x,coop.y,0],coop.degrees*Math.PI/180);
  scene.paint(porchGooseMesh,porchGoose.origin,porchGoose.angle);
  for(const part of porchReward)scene.paint(...part);
  for(const part of hayReward)scene.paint(...part);
  for(const part of melonReward)scene.paint(...part);
  homeFarmer.paint(x,y,angle);
  const distance = Math.hypot(17,14);
  const nearby=nearbyAvailability();
  const readyTarget=nearby.state==='ready'?nearby.target:null;
  if(readyTarget)byId('interaction-status').textContent='';
  for (const {id,position:[worldX]} of Object.values(STARTER_HOME)) {
    const label = byId(id);
    label.hidden=Boolean(selectedBeat);
    label.toggleAttribute('data-in-range',id===readyTarget);
    const depth = distance - 17*5.6/distance;
    label.style.left = (50-50*(worldX-center)*zoom/aspect/depth)+'%';
    label.style.top = (50+50*14*5.6/distance*zoom/depth)+'%';
  }
  use.hidden=Boolean(selectedBeat)||readyTarget===null;
  barnTargets.hidden=Boolean(selectedBeat)||readyTarget!=='barn';
  const prompt=actionPrompt(readyTarget==='granny'?'talk':'barn');
  use.textContent=prompt.keyboard;
  use.setAttribute('aria-label',prompt.label);
  use.setAttribute('aria-keyshortcuts',prompt.key);
}
function tryNearbyInteraction(){
 const {state,target,reason}=nearbyAvailability();
 if(state==='ready')show(target);
 else byId(dialog.open?'panel-interaction-status':'interaction-status').textContent=reason;
}
use.onclick=tryNearbyInteraction;
const keys = new Set();
const stick = byId('stick');
let joy = [0,0], stickPointer = null;
function centerStick() {
  joy = [0,0];
  stickPointer = null;
  stick.firstElementChild.style.transform = '';
}
function reset() { keys.clear(); centerStick(); }
const landButton=byId('supper-land');
function setLandReview(open){
 landReview=open;rewardBeat=null;
 reset();last=null;hoveredClaim=null;focusedClaim=null;
 updatePlotPreview();
 landButton.setAttribute('aria-pressed',String(open));
 byId('supper-land-note').hidden=!open;
 draw();
}
landButton.onclick=()=>setLandReview(!landReview);
for(const id of ['egg','hay'])byId('supper-beat-'+id).onclick=()=>{
 if(!landReview||!supperRewardBeats(progress,placement).some(beat=>beat.id===id))return;
 rewardBeat=rewardBeat===id?null:id;
 draw();
};
window.onblur = reset;
bindInputInterruptions(window,()=>{reset();last=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();last=null;}});
window.onkeydown = e => {
  if(document.hidden||e.repeat)return;
  const key=e.key.toLowerCase();
  if(landReview&&!dialog.open){if(key==='escape')setLandReview(false);return;}
  if(key===ACTION_KEY.toLowerCase()){
    if(!e.repeat)tryNearbyInteraction();
    return;
  }
  if(dialog.open)return;
  if(key.startsWith('arrow'))e.preventDefault();
  keys.add(key);
};
window.onkeyup = e => keys.delete(e.key.toLowerCase());
stick.onpointerdown = e => {
  if(document.hidden||dialog.open||landReview||stickPointer!==null||e.button!==0)return;
  stick.setPointerCapture(e.pointerId);
  stickPointer=e.pointerId;
  stick.onpointermove(e);
};
stick.onpointermove = e => {
  if (document.hidden || stickPointer!==e.pointerId || !stick.hasPointerCapture(e.pointerId) || dialog.open) return;
  const r = stick.getBoundingClientRect();
  joy = [(e.clientX-r.left-r.width/2)/22,(e.clientY-r.top-r.height/2)/22];
  const n = Math.max(1, Math.hypot(...joy));
  joy = joy.map(v=>v/n);
  stick.firstElementChild.style.transform = `translate(${joy[0]*18}px,${joy[1]*18}px)`;
};
stick.onpointerup = stick.onlostpointercapture = e => {
  if(e.pointerId===stickPointer)centerStick();
};
const held = (a,b) => Number(keys.has(a)||keys.has(b));
let last = performance.now();
function frame(now) {
  const dt = last===null ? 0 : (now-last)/1000;
  last = now;
  if(stickPointer!==null&&!stick.hasPointerCapture(stickPointer))centerStick();
  const move = [held('a','arrowleft')-held('d','arrowright')-joy[0],
    held('s','arrowdown')-held('w','arrowup')+joy[1]];
  if (!document.hidden && !dialog.open && !landReview && Math.hypot(...move)>.03) {
    // Take one displacement from the clear lobby origin, then apply local yard limits.
    const step = stepLobby({position:[0,0],angle},{move,dt});
    const {minX,maxX,minY,maxY}=homeWalkBounds(progress.claims);
    x = Math.max(minX,Math.min(maxX,x+step.position[0]));
    y = Math.max(minY,Math.min(maxY,y+step.position[1]));
    angle = step.angle;
    draw();
  }
  requestAnimationFrame(frame);
}
new ResizeObserver(draw).observe(canvas);
draw();
requestAnimationFrame(frame);

const requestedPanel=homeParams.get('panel');
if (requestedPanel==='settings'||requestedPanel==='builder') {
  byId(requestedPanel).focus({preventScroll:true});
  show(requestedPanel);
}
