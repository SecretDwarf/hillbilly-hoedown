import {createScene} from '../../movement/scene.js';
import {stepLobby} from '../lobby/lobby.js';
import {farmhouseMesh} from '../farmhouse/farmhouse.js';
import {barnMesh} from '../barn/barn.js';
import {grannySceneMesh} from '../granny/granny-scene.js';
import {crateMesh} from '../crate/crate.js';
import {simplifiedFarmer} from '../farmer.js';

const byId = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const proof = 'In Solo, catch a hen and finish Hen Roundup. In Buck the Hay, toss a bale and catch and stack one after swapping roles. This preview cannot record skills or unlock tools.';
const cards = {
  granny: ['Granny’s porch', '“First job, sugar — catch one hen and finish the round. Then try both sides of Buck the Hay.”',
    '<h3>Learn the base games</h3>From the playtest menu, choose Solo for practice or Watch for a demonstration. No building required.'],
  barn: ['Barn chests', 'Choose a chest to look inside.',
    ['blueprints','materials','decorations','wardrobe','settings'].map(id =>
      `<button data-card="${id}">${id[0].toUpperCase()+id.slice(1)}</button>`).join(' ')],
  blueprints: ['Blueprints', 'Empty. Building plans will go here.'],
  materials: ['Materials', 'Empty. This chest holds supplies for construction.'],
  decorations: ['Decorations', 'Empty. This chest is for ornaments to place around the yard.'],
  wardrobe: ['Wardrobe', 'Browse farmer looks in the existing outfit demo.',
    '<a href="../outfits/index.html" target="_blank" rel="noopener">View outfits in a new tab</a>'],
  settings: ['Settings & access', 'Use Tab and Enter to open signs without walking. Escape closes this panel. The camera stays still. Game settings are separate from this preview.'],
  builder: ['Ranch Builder · Locked', proof],
  course: ['Course Workshop · Locked', proof + ' Then play the official sample before editing a course of that type.']
};
function show(id) {
  const [title, description, options = ''] = cards[id];
  dialog.querySelector('h2').textContent = title;
  byId('details').innerHTML = `<p>${description}</p>${options}` +
    (['blueprints','materials','decorations','wardrobe','settings'].includes(id)
      ? ' <button data-card="barn">Barn chests</button>' : '');
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('button').focus();
  reset();
}
for (const id of Object.keys(cards)) {
  if (byId(id)) byId(id).onclick = () => show(id);
}
dialog.onclick = event => {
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
patch(-6.4,-.65,12.8,2,.012,[.87,.71,.45]);
place(farmhouseMesh(),4,-4.3);
place(grannySceneMesh(),4,-1.55,.35);
place(barnMesh(),-4,-4.6);
['red','pine','weathered'].forEach((finish,i) => place(crateMesh({finish}),-5.2+i*1.2,-.78));
const farmer = scene.mesh(simplifiedFarmer().data);
let x = 4, y = .55, angle = 0;
const use = byId('use');
function draw() {
  const aspect = canvas.clientWidth / canvas.clientHeight;
  // Fit both roofs and the front walking strip. Project labels with the same camera.
  const zoom = Math.min(2.58,2.38*aspect);
  scene.begin([0,16,14],[0,-1,0],zoom/Math.min(1,aspect));
  for (const prop of props) scene.paint(...prop);
  scene.paint(farmer,[x,y,.02],angle);
  const distance = Math.hypot(17,14);
  for (const [id,worldX] of [['granny',4],['barn',-4]]) {
    const label = byId(id);
    const depth = distance - 17*5.6/distance;
    label.style.left = (50-50*worldX*zoom/aspect/depth)+'%';
    label.style.top = (50+50*14*5.6/distance*zoom/depth)+'%';
  }
  use.hidden = y > 1.55 || Math.abs(Math.abs(x)-4)>1.8;
  use.textContent = x>0 ? 'Talk · E' : 'Barn · E';
}
use.onclick = () => show(x>0 ? 'granny' : 'barn');
const keys = new Set();
const stick = byId('stick');
let joy = [0,0];
function reset() {
  keys.clear();
  joy = [0,0];
  stick.firstElementChild.style.transform = '';
}
window.onblur = reset;
window.onkeydown = e => {
  if (dialog.open) return;
  const key = e.key.toLowerCase();
  if (key.startsWith('arrow')) e.preventDefault();
  if (key==='e' && !use.hidden && !e.repeat) use.click();
  else keys.add(key);
};
window.onkeyup = e => keys.delete(e.key.toLowerCase());
stick.onpointerdown = e => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = e => {
  if (!stick.hasPointerCapture(e.pointerId) || dialog.open) return;
  const r = stick.getBoundingClientRect();
  joy = [(e.clientX-r.left-r.width/2)/22,(e.clientY-r.top-r.height/2)/22];
  const n = Math.max(1, Math.hypot(...joy));
  joy = joy.map(v=>v/n);
  stick.firstElementChild.style.transform = `translate(${joy[0]*18}px,${joy[1]*18}px)`;
};
stick.onlostpointercapture = reset;
const held = (a,b) => Number(keys.has(a)||keys.has(b));
let last = performance.now();
function frame(now) {
  const dt = (now-last)/1000;
  last = now;
  const move = [held('a','arrowleft')-held('d','arrowright')-joy[0],
    held('s','arrowdown')-held('w','arrowup')+joy[1]];
  if (!dialog.open && Math.hypot(...move)>.03) {
    // Take one displacement from the clear lobby origin, then apply local yard limits.
    const step = stepLobby({position:[0,0],angle},{move,dt});
    x = Math.max(-6,Math.min(6,x+step.position[0]));
    y = Math.max(.05,Math.min(3.0,y+step.position[1]));
    angle = step.angle;
    draw();
  }
  requestAnimationFrame(frame);
}
new ResizeObserver(draw).observe(canvas);
draw();
requestAnimationFrame(frame);
