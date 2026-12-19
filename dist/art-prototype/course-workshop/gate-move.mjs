import {renderRoutePreview} from './route-preview.mjs';

export function renderGateMove(workshop, document = globalThis.document, onTestDrive = null) {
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
 const position=document.createElement('select');
 position.id='workshop-gate-position';
 for(const g of workshop.read().gates){
  const option=document.createElement('option');
  option.value=String(g.number);option.textContent='Position '+g.number;position.append(option);
 }
 label('New driving position',position);
 const reorder=document.createElement('button');
 reorder.id='workshop-reorder-gate';reorder.type='button';reorder.textContent='Reorder gate';
 form.append(reorder);
 const feedback=document.createElement('p');
 feedback.setAttribute('role','status');
 feedback.textContent='Gate changes stay in the preview until you save the course.';
 const preview=document.createElement('div');
 function selectGate(){
  const current=workshop.read().gates.find(g=>g.number===Number(gate.value));
  if(!current)return;
  x.value=String(current.x);y.value=String(current.y);position.value=gate.value;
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
 reorder.onclick=()=>{
  const from=Number(gate.value),to=Number(position.value);
  if(from===to){feedback.textContent='Choose a different driving position.';return;}
  try{
   const draft=workshop.reorder(from,to);
   gate.value=String(to);
   selectGate();
   preview.replaceChildren(renderRoutePreview(draft,document));
   feedback.textContent='Gate '+from+' is now in position '+to+' in the preview. Nothing was saved.';
  }catch(error){
   feedback.textContent=error.message;
  }
 };
 if(onTestDrive){
  const drive=document.createElement('button');
  drive.id='workshop-test-drive';drive.type='button';drive.textContent='Test drive draft';
  drive.onclick=()=>{
   if(!onTestDrive(workshop.read()))feedback.textContent='This browser could not start a test drive.';
  };
  form.append(drive);
 }
 const saveForm=document.createElement('form');
 saveForm.className='workshop-gate-move';
 const name=document.createElement('input');
 name.id='workshop-course-name';name.type='text';name.maxLength=32;name.required=true;
 name.value=workshop.read().name;
 const nameLabel=document.createElement('label');
 nameLabel.textContent='Course name';nameLabel.append(name);
 const save=document.createElement('button');
 save.id='workshop-save-course';save.type='submit';save.textContent='Save course';
 saveForm.append(nameLabel,save);
 saveForm.onsubmit=event=>{
  event.preventDefault();
  try{
   const saved=workshop.save(name.value.trim());
   name.value=saved.name;
   feedback.textContent='Saved '+saved.name+' on this browser.';
  }catch(error){
   feedback.textContent='Could not save the course: '+error.message;
  }
 };
 panel.append(form,feedback,preview,saveForm);
 return panel;
}
