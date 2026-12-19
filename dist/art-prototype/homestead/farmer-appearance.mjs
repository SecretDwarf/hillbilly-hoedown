import {farmerLook} from '../player-look/farmer-look.mjs';
import {readLook} from '../player-look/wardrobe.mjs';

// A render-only choice: pose, player identity, movement and collision stay with My Ranch.
export function createHomeFarmerAppearance(scene,{storage}={}){
 const meshes=new Map();
 let look=readLook(storage);
 return {
  refresh(){
   const next=readLook(storage);
   if(look===next)return false;
   look=next;
   return true;
  },
  paint(x,y,angle){
   if(!meshes.has(look)){
    const {data,waveSections}=farmerLook('red',look);
    meshes.set(look,scene.mesh(data,waveSections));
   }
   scene.paint(meshes.get(look),[x,y,.02],angle);
  }
 };
}
