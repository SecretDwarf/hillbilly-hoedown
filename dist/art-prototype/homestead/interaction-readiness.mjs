import {STARTER_HOME} from './starter-anchors.mjs';
import {homeWalkBounds} from './walkway.mjs';

export function interactionReadiness(position,range,enabled=true){
 const {x,y}=position??{};
 const {minX,maxX,minY,maxY}=range??{};
 const inRange=[x,y,minX,maxX,minY,maxY].every(Number.isFinite)&&
   x>=minX&&x<=maxX&&y>=minY&&y<=maxY;
 return {inRange,ready:inRange&&enabled===true};
}

const reach=1.8,minY=homeWalkBounds([]).minY,maxY=1.55;
export function starterInteraction(position){
 for(const {id,position:[x]} of Object.values(STARTER_HOME)){
  if(interactionReadiness(position,{minX:x-reach,maxX:x+reach,minY,maxY}).ready)return id;
 }
 return null;
}

export function interactionAvailability({target=null,busy=null}={}){
 if(busy==='panel')return {state:'busy',target,reason:'Close the current panel before interacting again.'};
 if(busy==='travel')return {state:'busy',target,reason:'A ranch trip is already starting.'};
 if(!target)return {state:'blocked',target:null,reason:'Move closer to Granny or the barn to interact.'};
 return {state:'ready',target,reason:''};
}
