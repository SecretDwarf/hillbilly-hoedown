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
