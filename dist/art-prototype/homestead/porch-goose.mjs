import {gooseMesh} from '../goose/goose.js';
import {STARTER_HOME} from './starter-anchors.mjs';

// West side of Granny's chair, behind the actual crossing stripe.
// Use a render prop, not an actor or physics object in the walking strip.
export function homePorchGoose(){
 const [x,y]=STARTER_HOME.porch.position;
 return {origin:[x-1.14,y+.21,.018],angle:.47,mesh:gooseMesh('white','idle',0)};
}
