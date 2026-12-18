import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {simplifiedFarmer,FARMER_STYLES,TEAM_COLORS} from '../dist/art-prototype/farmer.js';
import {FARMER_ACTIONS,sampleFarmerAction,poseFarmerMesh} from '../dist/art-prototype/farmer-actions.mjs';

test('the two original farmers preserve their exact resting mesh and wave ranges',()=>{
 const hashes={mustache:'f469b275666398ad14d871f2186a53934d6174fafa531a6c7eedfd588fbe4ed4',beard:'dca9cf78284b1a3f0e48de032a2d7347d31cd05f30664ea544b7104581e896bc'};
 for(const [style,hash] of Object.entries(hashes)){
  const f=simplifiedFarmer('red','straw',style);
  assert.equal(createHash('sha256').update(Buffer.from(f.data.buffer)).digest('hex'),hash);
  assert.deepEqual(f.waveSections,[[5136,5520,'sleeve'],[5520,6144,'hand']]);
  assert.deepEqual(f.armSections.map(a=>a.side),[-1,1]);
 }
});
test('all five clips sample consistently and hold or return to rest as authored',()=>{
 for(const [name,clip] of Object.entries(FARMER_ACTIONS)){
  assert.ok(clip.duration>0);
  assert.deepEqual(sampleFarmerAction(name,-5),sampleFarmerAction(name,0));
  assert.deepEqual(sampleFarmerAction(name,100),sampleFarmerAction(name,clip.duration));
  const zero={left:[0,0,0],right:[0,0,0]};
  assert.deepEqual(sampleFarmerAction(name,0),zero);
  if(clip.holds)assert.notDeepEqual(sampleFarmerAction(name,clip.duration),zero);
  else assert.deepEqual(sampleFarmerAction(name,clip.duration),zero);
 }
 assert.throws(()=>sampleFarmerAction('nope',0),RangeError);
 assert.throws(()=>sampleFarmerAction('ready',NaN),RangeError);
});
test('every style, hat and team can use the clips without changing colors or non-arm geometry',()=>{
 for(const style of FARMER_STYLES)for(const hat of ['straw','cap'])for(const team of Object.keys(TEAM_COLORS)){
  const f=simplifiedFarmer(team,hat,style),base=f.data.slice(),buffer=new Float32Array(base.length);
  const ranges=f.armSections.flatMap(a=>[a.upper,a.lower]);
  for(const [name,clip] of Object.entries(FARMER_ACTIONS)){
   const p=poseFarmerMesh(f,sampleFarmerAction(name,clip.duration*.55),buffer);
   assert.equal(p,buffer);assert.ok(p.every(Number.isFinite));
   let changed=0;
   for(let i=0;i<p.length;i++){
    const arm=ranges.some(([a,b])=>i>=a*6&&i<b*6);
    if(!arm||i%6>=3)assert.equal(p[i],base[i]);
    else if(p[i]!==base[i])changed++;
   }
   assert.ok(changed>0);
  }
  assert.deepEqual(f.data,base);
  assert.throws(()=>poseFarmerMesh(f,sampleFarmerAction('carry',.5),f.data),RangeError);
 }
});
test('the reach clip extends the right hand, while carry raises both hands',()=>{
 const f=simplifiedFarmer();
 const handCenter=(data,a)=>{
  const out=[0,0,0];let count=0;
  for(let i=a.lower[0]*6;i<a.lower[1]*6;i+=6){
   if(f.data[i+2]>.58)continue;
   for(let k=0;k<3;k++)out[k]+=data[i+k];count++;
  }
  return out.map(x=>x/count);
 };
 const [left,right]=f.armSections;
 const reach=poseFarmerMesh(f,sampleFarmerAction('reach',.5)),carry=poseFarmerMesh(f,sampleFarmerAction('carry',.5));
 assert.ok(handCenter(reach,right)[1]>handCenter(reach,left)[1]+.1);
 for(const arm of [left,right]){
  assert.ok(handCenter(carry,arm)[1]>handCenter(f.data,arm)[1]+.1);
  assert.ok(handCenter(carry,arm)[2]>handCenter(f.data,arm)[2]+.07);
 }
});
test('existing farmer art preview exposes all actions, frame scrubbing, and existing gestures',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/index.html',import.meta.url),'utf8');
 for(const name of Object.keys(FARMER_ACTIONS))assert.ok(html.includes('data-action="'+name+'"'));
 for(const name of ['idle','walk','wave','action-time','action-play','action-restart'])assert.ok(html.includes('id="'+name+'"'));
 assert.match(html,/scene\.updateMesh\(m\.dynamic,m\.buffer\)/);
});
