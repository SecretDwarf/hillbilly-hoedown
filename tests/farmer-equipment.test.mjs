import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simplifiedFarmer,FARMER_STYLES,TEAM_COLORS} from '../dist/art-prototype/farmer.js';
import {FARMER_ACTIONS,sampleFarmerAction,poseFarmerMesh,farmerHandSockets} from '../dist/art-prototype/farmer-actions.mjs';
import {EQUIPMENT_PREVIEWS,createEquipmentPreview,equipmentTransform,poseEquipmentMesh} from '../dist/art-prototype/farmer-equipment.mjs';
import {toolMesh} from '../dist/art-prototype/tools/tools.js';
import {rectangularBaleMesh} from '../dist/art-prototype/hay/hay.js';
import {crateBodyMesh} from '../dist/art-prototype/crate/crate.js';

const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const near=(a,b,eps=1e-6)=>assert.ok(distance(a,b)<eps,`${a} is not close to ${b}`);

test('palm sockets retain rest centers and follow the same rigid lower-arm transform as mesh vertices',()=>{
 for(const style of FARMER_STYLES){
  const model=simplifiedFarmer('red','straw',style);
  const rest=farmerHandSockets(model,sampleFarmerAction('carry',0));
  near(rest.left.position,[-.275,.002,.535]);near(rest.right.position,[.275,.002,.535]);
  for(const [name,clip] of Object.entries(FARMER_ACTIONS)){
   const pose=sampleFarmerAction(name,clip.duration*.55),posed=poseFarmerMesh(model,pose),sockets=farmerHandSockets(model,pose);
   for(const arm of model.armSections){
    const side=arm.side<0?'left':'right',socket=sockets[side];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.ok(Math.abs(dot(socket.axes[i],socket.axes[j])-(i===j?1:0))<1e-8);
    const i=(arm.lower[0]+15)*6,delta=[0,1,2].map(j=>model.data[i+j]-rest[side].position[j]);
    const result=[0,1,2].map(j=>socket.position[j]+socket.axes[0][j]*delta[0]+socket.axes[1][j]*delta[1]+socket.axes[2][j]*delta[2]);
    near(result,[...posed.slice(i,i+3)]);
   }
  }
 }
});
test('equipment profiles reuse original tool, bale and open crate geometry',()=>{
 for(const id of ['hammer','bucket','wateringCan'])assert.deepEqual(createEquipmentPreview(id,'red').data,toolMesh({type:id,team:'red'}).data);
 assert.deepEqual(createEquipmentPreview('bale').data,rectangularBaleMesh().data);
 assert.deepEqual(createEquipmentPreview('crate').data,crateBodyMesh().data);
 assert.throws(()=>createEquipmentPreview('invalid'),RangeError);
});
test('both single-hand grips and fixed-scale paired grips stay aligned in allowed clips for all farmer versions',()=>{
 for(const style of FARMER_STYLES)for(const hat of ['straw','cap'])for(const team of Object.keys(TEAM_COLORS)){
  const model=simplifiedFarmer(team,hat,style);
  for(const [id,spec] of Object.entries(EQUIPMENT_PREVIEWS)){
   const item=createEquipmentPreview(id,team);
   for(const action of spec.allowed)for(let i=0;i<=20;i++){
    const sockets=farmerHandSockets(model,sampleFarmerAction(action,FARMER_ACTIONS[action].duration*i/20));
    for(const hand of ['left','right']){
     const t=equipmentTransform(item,sockets,hand);
     assert.equal(t.scale,spec.scale);
     assert.ok(t.errors.every(v=>v<(spec.mode==='single'?1e-8:.011)));
     const first=[0,0,0],second=[.1,.2,.3];
     assert.ok(Math.abs(distance(t.point(first),t.point(second))-distance(first,second)*spec.scale)<1e-8);
     for(let n=0;n<3;n++)for(let m=0;m<3;m++)assert.ok(Math.abs(dot(t.axes[n],t.axes[m])-(n===m?1:0))<1e-8);
    }
   }
  }
 }
});
test('posed equipment preserves colors and original geometry while reusing the target buffer',()=>{
 const model=simplifiedFarmer();
 for(const [id,spec] of Object.entries(EQUIPMENT_PREVIEWS)){
  const item=createEquipmentPreview(id,'blue'),base=item.data.slice(),buffer=new Float32Array(base.length);
  const result=poseEquipmentMesh(item,farmerHandSockets(model,sampleFarmerAction(spec.action,FARMER_ACTIONS[spec.action].duration)),'right',buffer);
  assert.equal(result.data,buffer);assert.ok(buffer.every(Number.isFinite));
  for(let i=0;i<base.length;i++)if(i%6>=3)assert.equal(base[i],buffer[i]);
  assert.deepEqual(item.data,base);
  assert.throws(()=>poseEquipmentMesh(item,{},'right',item.data),RangeError);
 }
});
test('the existing farmer review offers all five equipment options and hands without minigame hooks',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/index.html',import.meta.url),'utf8');
 for(const id of Object.keys(EQUIPMENT_PREVIEWS))assert.ok(html.includes('value="'+id+'"'));
 assert.match(html,/id="equipment-hand"/);assert.match(html,/poseEquipmentMesh\(gear.raw,sockets,equipmentHand,gear.buffer\)/);
});
