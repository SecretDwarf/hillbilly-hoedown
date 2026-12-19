import test from 'node:test';
import assert from 'node:assert/strict';
import {renderGateMove} from '../dist/art-prototype/course-workshop/gate-move.mjs';
import {openWorkshop,sample} from '../dist/art-prototype/course-workshop/model.mjs';

const document={createElement:()=>({children:[],append(...nodes){this.children.push(...nodes);},
 replaceChildren(...nodes){this.children=nodes;},setAttribute(){}})};
function setup(){
 let writes=0;const flags={mastered:true,sampleCompleted:true};
 const workshop=openWorkshop({access:()=>flags,storage:{setItem(){writes++;}}});
 const [form,status,preview]=renderGateMove(workshop,document).children;
 const [gate,x,y]=form.children.map(label=>label.children[0]);
 const submit=()=>form.onsubmit({preventDefault(){}});
 return {workshop,flags,form,status,preview,gate,x,y,submit,writes:()=>writes};
}
test('moving one gate changes only its coordinates and redraws the route without saving',()=>{
 const {workshop,status,preview,gate,x,y,submit,writes}=setup();
 gate.value='2';gate.onchange();
 assert.deepEqual([x.value,y.value],['402','399']);
 x.value='350';y.value='390';submit();
 const expected=structuredClone(sample);expected.gates[1].x=350;expected.gates[1].y=390;
 assert.deepEqual(workshop.read(),expected);
 assert.equal(preview.children[0].children[2].children[1].textContent,'X 350, Y 390');
 assert.match(status.textContent,/Nothing was saved/);
 assert.equal(writes(),0);
});
test('invalid input or a newly locked Workshop leaves the preview draft unchanged',()=>{
 const {workshop,status,gate,x,y,submit,flags}=setup();
 gate.value='2';gate.onchange();x.value='';submit();
 assert.match(status.textContent,/whole numbers/);
 x.value='350';y.value='390';flags.sampleCompleted=false;submit();
 assert.match(status.textContent,/official slalom/);
 assert.deepEqual(workshop.read(),sample);
});

test('E09.02: one reordered opening becomes the next gate in driving order',()=>{
 const {workshop,status,preview,form,gate,x,y,writes}=setup();
 const position=form.children[4].children[0],reorder=form.children[5];
 gate.value='2';gate.onchange();position.value='1';reorder.onclick();
 const draft=workshop.read();
 assert.equal(gate.value,'1');
 assert.deepEqual([x.value,y.value],['402','495']);
 assert.deepEqual(draft.gates.map(g=>g.x),[402,238,193,363,493]);
 assert.deepEqual(draft.gates.map(g=>g.y),sample.gates.map(g=>g.y));
 assert.deepEqual(draft.gates.map(g=>g.number),[1,2,3,4,5]);
 assert.equal(preview.children[0].children[1].children[1].textContent,'X 402, Y 495');
 assert.match(status.textContent,/now in position 1/);
 assert.equal(writes(),0);
});

test('choosing the same position or losing Workshop access does not change gate order',()=>{
 const {workshop,status,form,gate,flags}=setup();
 const position=form.children[4].children[0],reorder=form.children[5];
 gate.value='2';gate.onchange();reorder.onclick();
 assert.match(status.textContent,/different driving position/);
 position.value='1';flags.sampleCompleted=false;reorder.onclick();
 assert.match(status.textContent,/official slalom/);
 assert.deepEqual(workshop.read(),sample);
});

test('E11.01: Save course stores one named personal layout and leaves official geometry alone',()=>{
 const flags={mastered:true,sampleCompleted:true};
 const data=new Map(),writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v);writes.push(k);}};
 const workshop=openWorkshop({access:()=>flags,storage});
 const official=JSON.stringify(sample);
 workshop.move(2,350,390);
 const [,status,,saveForm]=renderGateMove(workshop,document).children;
 const name=saveForm.children[0].children[0];
 assert.equal(writes.length,0);
 name.value='Creek Cart';
 saveForm.onsubmit({preventDefault(){}});
 assert.match(status.textContent,/Saved Creek Cart/);
 assert.deepEqual(writes,['hillbilly-hoedown.course-workshop.slalom.v1']);
 const stored=JSON.parse(data.get(writes[0]));
 assert.equal(stored.name,'Creek Cart');
 assert.equal(stored.gates[1].x,350);
 assert.equal(stored.gates[1].y,390);
 assert.equal(JSON.stringify(sample),official);
 name.value=' ';
 saveForm.onsubmit({preventDefault(){}});
 assert.match(status.textContent,/Could not save/);
 assert.equal(writes.length,1);
});
