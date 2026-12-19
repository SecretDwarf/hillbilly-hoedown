// A held direction belongs to its capturing button, not to the pointer ID alone.
export function createCapturedDirections(){
 const held=new Map();
 return {
  hold(id,button,direction){
   button.setPointerCapture(id);
   if(button.hasPointerCapture(id))held.set(id,{button,direction});
  },
  release(id,button){
   if(held.get(id)?.button===button)held.delete(id);
  },
  clear(){held.clear();},
  *values(){
   for(const [id,{button,direction}] of held){
    if(button.hasPointerCapture(id))yield direction;
    else held.delete(id);
   }
  }
 };
}
