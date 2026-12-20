import {createScene} from '../../movement/scene.js';
import {rabbitHuntIdleSet,rabbitHuntIdleCamera,previewMarkers} from './idle-set.mjs';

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
  function paint(){
    const frame=rabbitHuntIdleCamera(canvas.clientWidth,canvas.clientHeight);
    if(!frame)return;
    scene.begin(frame.eye,frame.target,frame.zoom,0);
    for(const {mesh,position,angle} of props)scene.paint(mesh,position,angle);
    frame.markers.forEach(({x,y},i)=>{
      marks[i].style.left=x+'px';marks[i].style.top=y+'px';
    });
    stage.dataset.state='preview';
  }
  paint();
  new ResizeObserver(paint).observe(canvas);
}catch{
  const status=document.getElementById('status');
  status.hidden=false;
  status.textContent='The Carrot Patch preview needs a browser with WebGL.';
}
