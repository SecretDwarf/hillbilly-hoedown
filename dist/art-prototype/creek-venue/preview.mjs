import {createScene} from '../../movement/scene.js';
import {anchors,venueMeshes} from './venue.mjs';

const canvas = document.querySelector('canvas');
const labels = document.querySelector('#labels');
const toggle = document.querySelector('button');
toggle.onclick = () => {
  labels.hidden = !labels.hidden;
  toggle.textContent = labels.hidden ? 'Show labels' : 'Hide labels';
};
const scene = createScene(canvas);
const models = venueMeshes().map(({data,position,angle}) => [scene.mesh(data),position,angle]);
const eye = [0,8,11];
const zoom = 3.12;
const distance = Math.hypot(...eye);
const signs = [
  ['Near · Loading',anchors.loading,25,70],
  ['Recovery net',anchors.recovery,22,16],
  ['Raft · Catch 1',anchors.catchSlots[0],50,17],
  ['Raft · Catch 2',anchors.catchSlots[1],50,79],
  ['Far · Delivery',anchors.delivery,83,28],
  ['Exit',anchors.exit,19,88]
];

function draw() {
  scene.begin(eye,[0,0,0],zoom);
  for (const model of models) scene.paint(...model);
  labels.replaceChildren();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const [title,[x,y,z],left,top] of signs) {
    // Match createScene's fixed view basis and perspective divide.
    const depth = distance - (8*y+11*z)/distance;
    const k = zoom*h/(2*depth);
    const px = w/2-x*k, py = h/2+(11*y-8*z)*k/distance;
    const dx = w*left/100-px, dy = h*top/100-py;
    const line = document.createElement('b');
    const pin = document.createElement('i');
    const label = document.createElement('span');
    line.style.left = pin.style.left = px+'px';
    line.style.top = pin.style.top = py+'px';
    line.style.height = Math.hypot(dx,dy)+'px';
    line.style.transform = 'rotate('+Math.atan2(-dx,dy)+'rad)';
    label.style.left = left+'%';
    label.style.top = top+'%';
    label.textContent = title;
    labels.append(line,pin,label);
  }
}
new ResizeObserver(draw).observe(canvas);
draw();
