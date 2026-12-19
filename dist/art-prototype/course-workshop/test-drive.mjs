import {validate} from './model.mjs';

const slot='hillbilly:workshop-test-drive:v1';

export function stageWorkshopDrive(course,flags,session){
 if(flags?.mastered!==true || flags.sampleCompleted!==true)return false;
 try{
  validate(course);
  const raw=JSON.stringify(course);
  session.setItem(slot,raw);
  return session.getItem(slot)===raw;
 }catch{return false;}
}

export function takeWorkshopDrive(flags,session){
 try{
  const raw=session.getItem(slot);
  if(raw===null)return null;
  session.removeItem(slot);
  if(session.getItem(slot)!==null || flags?.mastered!==true || flags.sampleCompleted!==true ||
     typeof raw!=='string' || raw.length>2048)return null;
  const course=JSON.parse(raw);
  validate(course);
  return course;
 }catch{return null;}
}

export function workshopPracticeLabel(result,time){
 const outcome=result.complete?'Route complete':'Route incomplete';
 return 'Practice result: '+outcome+' · '+result.cleared+' / '+result.total+' gates cleared · '+time;
}
