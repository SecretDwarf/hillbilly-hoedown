import {barnColors} from './yard-games.js';

const ring=Array.from({length:12},(_,i)=>[.106*Math.cos(i*Math.PI/6),.106*Math.sin(i*Math.PI/6)]);
const symbols=[
 {name:'Square',outline:[[-.10,-.10],[.10,-.10],[.10,.10],[-.10,.10]]},
 {name:'Triangle',outline:[[-.125,-.101],[.125,-.101],[0,.12]]},
 {name:'Circle',outline:ring}
];

export const barnStencilLabel=index=>symbols[index].name+' ('+barnColors[index]+')';
export const barnStencilLegend='Stencil key: '+symbols.map((_,i)=>barnStencilLabel(i)).join(' / ');
export function barnStencilVertices(index){
 const outline=symbols[index].outline,vertices=[];
 for(let i=0;i<outline.length;i++){
  for(const [x,z] of [[0,0],outline[i],outline[(i+1)%outline.length]])vertices.push([x,-.032,z]);
 }
 return vertices;
}
