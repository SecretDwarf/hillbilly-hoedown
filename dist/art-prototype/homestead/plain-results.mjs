import {readRabbitHuntRanchResult} from '../rabbit-hunt/home-result.mjs';
import {readGreasedPigRanchResult} from '../greased-pig/home-result.mjs';
import {recordSlalomSample} from '../course-workshop/access.mjs';
import {gates,isWorkshopRace} from '../../slalom.js';

const tripKey='hillbilly:home-slalom-trip:v1';
const resultKey='hillbilly:home-plain-results:v1';
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=128;
const validCount=n=>Number.isInteger(n)&&n>=0&&n<=gates.length;
function browserStore(name){try{return globalThis[name];}catch{return undefined;}}

export function armRanchSlalom(id,session=browserStore('sessionStorage')){
 if(!validId(id))return false;
 try{session.setItem(tripKey,id);return session.getItem(tripKey)===id;}
 catch{return false;}
}

// Only the matching Home launch in this tab can supply an acceptance callback.
// The first finish consumes it; a subsequent standalone run is practice.
export function openRanchSlalom(id,session=browserStore('sessionStorage'),storage=browserStore('localStorage')){
 if(!validId(id))return null;
 try{
  if(session.getItem(tripKey)!==id)return null;
  session.removeItem(tripKey);
  if(session.getItem(tripKey)!==null)return null;
 }catch{return null;}
 let consumed=false;
 return (race,hadInput)=>{
  if(consumed||race?.finished!==true||isWorkshopRace(race))return 'ineligible';
  consumed=true;
  if(hadInput!==true||race.next!==gates.length||!validCount(race.misses))return 'ineligible';
  const count=gates.length-race.misses;
  const sampleResult=recordSlalomSample(storage,'home',id,race);
  try{
   const old=readEntry(storage);
   if(old?.roundId===id||old?.count>=count)return sampleResult==='ineligible'?'already-recorded':sampleResult;
   const raw=JSON.stringify({version:1,activity:'slalom',roundId:id,count});
   storage.setItem(resultKey,raw);
   return sampleResult!=='unavailable'&&storage.getItem(resultKey)===raw?'recorded':'unavailable';
  }catch{return 'unavailable';}
 };
}

function readEntry(storage){
 const row=JSON.parse(storage?.getItem(resultKey)??'null');
 return row?.version===1&&row.activity==='slalom'&&validId(row.roundId)&&validCount(row.count)?row:null;
}

export function plainRanchResults(storage=browserStore('localStorage')){
 const entries=[];
 try{
  const row=readEntry(storage);
  if(row)entries.push('Shopping Cart Slalom: '+row.count+' of '+gates.length+' gates cleared.');
 }catch{/* A corrupt Slalom record must not hide other valid records. */}
 if(readGreasedPigRanchResult(storage))entries.push('Greased Pig: 1 confirmed catch.');
 if(readRabbitHuntRanchResult(storage))entries.push('Rabbit Hunt: 1 carrot stashed.');
 return entries;
}
