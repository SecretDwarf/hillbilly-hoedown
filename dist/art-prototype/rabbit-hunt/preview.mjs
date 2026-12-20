import {createScene} from '../../movement/scene.js';
import {rabbitHuntIdleSet,rabbitHuntIdleCamera,previewMarkers} from './idle-set.mjs';

import {rabbitHuntPropPreview,rabbitHuntResolvedProps} from './prop-preview.mjs';
import {createRabbitHuntWatch} from './watch-round.mjs';
import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';

const stage=document.getElementById('scene'),canvas=document.getElementById('garden');
try{
  const scene=createScene(canvas);
  const props=rabbitHuntIdleSet().map(({data,...prop})=>({...prop,mesh:scene.mesh(data)}));
  const marks=previewMarkers.map((marker,i)=>{
    const node=document.createElement('span');
    node.textContent=String(i+1);node.dataset.marker=marker.name;
    document.getElementById('markers').append(node);
    return node;
  });
  const startMarker=document.getElementById('start-marker');
  const example=document.getElementById('prop-example'),cue=document.getElementById('prop-cue');
  const resolvedExamples=new Map();
  function exampleFrame(value){
    if(!['finish','miss'].includes(value))return rabbitHuntPropPreview(value)??rabbitHuntPropPreview('ready');
    if(!resolvedExamples.has(value)){
      // Offline simulator examples; no player controls or ranch receipts.
      const replay=createRabbitHuntWatch(value==='miss'?{scenario:'recovery',durationMs:2000}:{});
      let snapshot;
      do{snapshot=replay.step();}while(!snapshot.result);
      resolvedExamples.set(value,rabbitHuntResolvedProps(snapshot));
    }
    return resolvedExamples.get(value);
  }
  function paint(){
    const frame=rabbitHuntIdleCamera(canvas.clientWidth,canvas.clientHeight);
    if(!frame)return;
    scene.begin(frame.eye,frame.target,frame.zoom,0);
    const fixture=exampleFrame(example.value);
    for(const {kind,mesh,position,angle} of props){
      if(kind==='carrot'){if(fixture.carrot)scene.paint(mesh,fixture.carrot,angle);}
      else if(kind==='rabbit')scene.paint(mesh,[...fixture.rabbit.position,0],fixture.rabbit.angle);
      else scene.paint(mesh,position,angle);
    }
    const carrotMarker=fixture.carrot&&projectInteractionAnchor([fixture.carrot[0],fixture.carrot[1],fixture.carrot[2]+.64],frame);
    marks[0].hidden=!carrotMarker;
    if(carrotMarker)frame.markers[0]=carrotMarker;
    frame.markers.forEach(({x,y},i)=>{
      marks[i].style.left=x+'px';marks[i].style.top=y+'px';
    });
    if(frame.entryMarker){
      startMarker.style.left=frame.entryMarker.x+'px';
      startMarker.style.top=frame.entryMarker.y+'px';
      startMarker.hidden=false;
    }
    if(cue.dataset.prop!==fixture.state){
      cue.querySelector('span').textContent=fixture.symbol;
      cue.querySelector('strong').textContent=fixture.label;
      cue.dataset.prop=fixture.state;
    }
    stage.dataset.state='preview';
  }
  paint();
  cue.hidden=false;
  document.getElementById('prop-controls').hidden=false;
  example.addEventListener('change',paint);
  new ResizeObserver(paint).observe(canvas);
}catch{
  const status=document.getElementById('status');
  status.hidden=false;
  status.textContent='The Carrot Patch preview needs a browser with WebGL.';
}
