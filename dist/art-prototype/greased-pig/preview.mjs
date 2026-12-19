import {createScene} from '../../movement/scene.js';
import {greasedPigIdleSet} from './idle-set.mjs';

const canvas=document.getElementById('yard');
try{
  const scene=createScene(canvas);
  const objects=greasedPigIdleSet().map(({data,...obj})=>({...obj,mesh:scene.mesh(data)}));
  function paint(){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    scene.begin([8.5,13.8,12.2],[0,1.1,0],aspect>2.2?3.55:3.1,0);
    for(const {mesh,position,angle} of objects) scene.paint(mesh,position,angle);
  }
  paint();
  document.getElementById('scene').dataset.state='preview';
  new ResizeObserver(paint).observe(canvas);
}catch{
  const status=document.getElementById('status');
  status.hidden=false;
  status.textContent='The mud pen preview needs a browser with WebGL.';
}
