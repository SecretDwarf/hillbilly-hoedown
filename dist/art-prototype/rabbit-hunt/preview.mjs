import {createScene} from '../../movement/scene.js';
import {rabbitHuntIdleSet,rabbitHuntIdleCamera,previewMarkers} from './idle-set.mjs';

import {rabbitHuntPropPreview} from './prop-preview.mjs';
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
  const example=document.getElementById('prop-example'),cue=document.getElementById('prop-cue');
  function paint(){
    const frame=rabbitHuntIdleCamera(canvas.clientWidth,canvas.clientHeight);
    if(!frame)return;
    scene.begin(frame.eye,frame.target,frame.zoom,0);
    const fixture=rabbitHuntPropPreview(example.value)??rabbitHuntPropPreview('ready');
    for(const {kind,mesh,position,angle} of props){
      if(kind==='carrot')scene.paint(mesh,fixture.carrot,angle);
      else if(kind==='rabbit')scene.paint(mesh,[...fixture.rabbit.position,0],fixture.rabbit.angle);
      else scene.paint(mesh,position,angle);
    }
    const carrotMarker=projectInteractionAnchor([fixture.carrot[0],fixture.carrot[1],fixture.carrot[2]+.64],frame);
    if(carrotMarker)frame.markers[0]=carrotMarker;
    frame.markers.forEach(({x,y},i)=>{
      marks[i].style.left=x+'px';marks[i].style.top=y+'px';
    });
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
