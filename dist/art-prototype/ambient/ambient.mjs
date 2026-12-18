// Cosmetic vertex modes shared by the ranch renderer. Negative IDs avoid character modes.
export const AMBIENT_MODES=Object.freeze({rotor:-1,reeds:-2,crops:-3,pennant:-4,ripples:-5});
export const AMBIENT_WIND=Object.freeze({clear:.65,cloudy:.85,rain:1,fog:.32,snow:.50});
export function ambientMotion(type,seconds,{weather='clear',reducedMotion=false}={}){
 if(!Object.hasOwn(AMBIENT_MODES,type)||!Number.isFinite(seconds)||seconds<0||!Object.hasOwn(AMBIENT_WIND,weather))throw RangeError('Invalid ambient motion');
 return reducedMotion?[0,0,0]:[AMBIENT_MODES[type],AMBIENT_WIND[weather],seconds];
}
// Lighting stays in world coordinates, while deformation operates about local anchors.
export function localizeAmbientMesh(worldData,origin){
 if(!(worldData instanceof Float32Array)||worldData.length%18||!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite))throw RangeError('Invalid ambient mesh');
 const local=new Float32Array(worldData);
 for(let i=0;i<local.length;i+=6)for(let j=0;j<3;j++)local[i+j]-=origin[j];
 return local;
}
