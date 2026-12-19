import {renderRoutePreview} from './route-preview.mjs';

export function renderGateMove(workshop, document = globalThis.document) {
 const panel=document.createElement('section');
 panel.id='workshop-gate-panel';
 const form=document.createElement('form');
 form.className='workshop-gate-move';
 const gate=document.createElement('select');
 gate.id='workshop-gate';
 const x=document.createElement('input'),y=document.createElement('input');
 function label(text,control){
  const wrapper=document.createElement('label');
  wrapper.textContent=text;
  wrapper.append(control);
  form.append(wrapper);
 }
 for(const g of workshop.read().gates){
  const option=document.createElement('option');
  option.value=String(g.number);option.textContent='Gate '+g.number;gate.append(option);
 }
 gate.value=String(workshop.read().gates[0].number);
 label('Gate',gate);
 for(const [axis,input] of [['x',x],['y',y]]){
  input.id='workshop-gate-'+axis;
  input.type='number';input.step='1';input.required=true;
  label(axis.toUpperCase()+' coordinate',input);
 }
 const submit=document.createElement('button');
 submit.type='submit';submit.textContent='Move gate';form.append(submit);
 const feedback=document.createElement('p');
 feedback.setAttribute('role','status');
 feedback.textContent='Changes are preview-only in this playtest.';
 const preview=document.createElement('div');
 function selectGate(){
  const current=workshop.read().gates.find(g=>g.number===Number(gate.value));
  if(!current)return;
  x.value=String(current.x);y.value=String(current.y);
 }
 selectGate();
 preview.append(renderRoutePreview(workshop.read(),document));
 gate.onchange=selectGate;
 form.onsubmit=event=>{
  event.preventDefault();
  const newX=Number(x.value),newY=Number(y.value);
  if(!x.value.trim() || !y.value.trim() || !Number.isInteger(newX) || !Number.isInteger(newY)){
   feedback.textContent='Enter whole numbers for both coordinates.';
   return;
  }
  try{
   const draft=workshop.move(Number(gate.value),newX,newY);
   preview.replaceChildren(renderRoutePreview(draft,document));
   feedback.textContent='Gate '+gate.value+' moved in the preview. Nothing was saved.';
  }catch(error){
   feedback.textContent=error.message;
  }
 };
 panel.append(form,feedback,preview);
 return panel;
}
