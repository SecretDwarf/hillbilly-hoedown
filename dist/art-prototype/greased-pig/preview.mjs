import {createScene} from '../../movement/scene.js';
import {greasedPigIdleSet} from './idle-set.mjs';
import {greasedPigGripFixture} from './grip-preview.mjs';
import {greasedPigOpeningCamera} from './opening-camera.mjs';
import {pigMesh} from '../pig/pig.js';

const $=id=>document.getElementById(id);

const canvas=$('yard');
try{
  const scene=createScene(canvas);
  const objects=greasedPigIdleSet().map(({data,...obj})=>({...obj,mesh:scene.mesh(data)}));
  const holding=scene.mesh(pigMesh('pink','caught').data);
  let cue=null;
  function paint(){
    const frame=greasedPigOpeningCamera(canvas.clientWidth,canvas.clientHeight);
    if(!frame)return;
    const {eye,target,zoom,entryMarker}=frame;
    scene.begin(eye,target,zoom,0);
    const marker=$('entry-marker');
    marker.hidden=!entryMarker;
    if(entryMarker){
      marker.style.left=entryMarker.x+'px';
      marker.style.top=entryMarker.y+'px';
    }
    canvas.dataset.camera='opening';
    for(const {kind,mesh,position,angle} of objects)
      scene.paint(kind==='pig'&&cue?.pigPose==='caught'?holding:mesh,position,angle);
  }
  function select(){
    const current=$('examples').querySelector('input:checked');
    cue=greasedPigGripFixture(current?.value);
    $('cue').hidden=!cue;
    for(const [id,key] of [['cue-label','label'],['cue-instruction','instruction']])
      $(id).textContent=cue?.[key]??'';
    if(cue)$('cue').dataset.state=cue.state;
    else delete $('cue').dataset.state;
    paint();
  }
  $('examples').addEventListener('change',select);
  $('examples').hidden=false;
  select();
  $('scene').dataset.state='preview';
  new ResizeObserver(paint).observe(canvas);
}catch{
  const status=document.getElementById('status');
  status.hidden=false;
  status.textContent='The mud pen preview needs a browser with WebGL.';
}
