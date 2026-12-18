// Composed from original shared prototype meshes. World is a 7×7 terrain tile farm.
import {CORNHOLE_YARD,cornholeYardMeshes} from '../sports/sports.js';
import {terrainTileMesh} from '../terrain/terrain.js';
import {stationMesh,butterStationProps,chiliCookOffProps,bakeStandMesh,BAKE_STAND_POSITION,BAKE_STAND_LAMP,SUPPER_TABLE,SUPPER_BELL,SUPPER_BENCHES,supperBellMesh,supperSpreadMesh} from '../stations/stations.js';
import {fairMesh,feedStoreProps,MIDWAY_POSITION,midwayBoothMeshes} from '../fair/fair.js';
import {paperRouteProps,PULL_LANE,tractorPullLaneMeshes} from '../vehicles/vehicles.js';
import {farmhouseMesh} from '../farmhouse/farmhouse.js';
import {barnMesh,barnPaintCornerMesh,BARN_PAINT_POSITION} from '../barn/barn.js';
import {coopMesh,henStationMesh,henHousePlaqueMesh,HEN_STATION_POSITION,HEN_PLAQUE_POSITION} from '../coop/coop.js';
import {windmillMesh,windmillTowerMesh,windmillHeadMesh,windmillRotorMesh} from '../windmill/windmill.js';
import {wellMesh} from '../well/well.js';
import {troughMesh} from '../trough/trough.js';
import {hayWagonProps} from '../hay/wagon-loading.js';
import {rectangularBaleMesh,roundBaleMesh} from '../hay/hay.js';
import {fencePanelMesh,gateMesh} from '../fence/fence.js';
import {grannySceneMesh} from '../granny/granny-scene.js';
import {pieMesh} from '../pie/pie.js';
import {crateMesh} from '../crate/crate.js';
import {pondLandingProps} from '../fishing/fishing.js';
import {vegetationMesh} from '../vegetation/vegetation.js';
import {landscapeMesh} from '../landscape/landscape.js';
import {podiumMesh,trophyMesh,AWARDS_STAGE,AWARDS_BENCHES,awardsBackdropMesh} from '../trophy/trophy.js';
import {teamIdentity,TEAM_IDS} from '../scoreboard/scoreboard.js';
import {teamItemMesh} from '../branding/items.js';
import {prepareLightingMesh} from '../lighting/lighting.js';
import {STOP_INFO,farmSignMesh,CROSSROADS_SIGN,crossroadsSignMesh} from './wayfinding.mjs';
import {harvestProps} from '../garden-beds/harvest-props.js';
import {gardenBedMesh} from '../garden-beds/beds.js';
import {grannyGateProps} from './granny-gate.js';
import {RANCH_ANIMALS,animalIdleRest} from '../ambient/animal-idle.mjs';
export function createLobbyScene({gateCondition='intact',gardenCondition='ripe',wagonCondition='loading',supperCondition='waiting',feedStoreCondition='stocked',paperCondition='bundled',paintCondition='bare',henCondition='full',awardsCondition='fair',cornholeCondition='ready',midwayCondition='rings',chiliCondition='covered',butterCondition='cream',ambient=false,animalMotion=false,porchGoose=true}={}){
 const chunks={ground:[],objects:[],emissive:[],gift:[],cup:[]},lamps=[],casters=[],ambientParts=[],animalParts=[];
 function place(model,x,y,z=0,angle=0,scale=1,group='objects'){
  const d=new Float32Array(model.data),c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<d.length;i+=6){let a=d[i]*scale,b=d[i+1]*scale;d[i]=a*c-b*s+x;d[i+1]=a*s+b*c+y;d[i+2]=d[i+2]*scale+z;}chunks[group].push(d);
 }
 function animated(model,type,x,y,z=0,ground=false){
  if(!model.data.length)return;
  const data=new Float32Array(model.data);for(let i=0;i<data.length;i+=6){data[i]+=x;data[i+1]+=y;data[i+2]+=z;}
  ambientParts.push({id:'ambient-'+type+'-'+ambientParts.length,type,origin:[x,y,z],data,prepared:prepareLightingMesh(data,{ground})});
 }
 function animal(id){
  const instance=RANCH_ANIMALS[id],model=animalIdleRest(instance.profile),[x,y,z]=instance.origin;
  if(!animalMotion){place(model,x,y,z,instance.angle);return;}
  const data=new Float32Array(model.data),c=Math.cos(instance.angle),s=Math.sin(instance.angle);
  for(let i=0;i<data.length;i+=6){const a=data[i],b=data[i+1];data[i]=a*c-b*s+x;data[i+1]=a*s+b*c+y;data[i+2]+=z;}
  animalParts.push({instance,data,prepared:prepareLightingMesh(data)});
 }
 // Central crossroad with a route to each district. Paths terminate at outer map edges.
 for(let x=-12;x<=12;x+=4)for(let y=-12;y<=12;y+=4){
  let type='grass',ports=0;if(x===0||y===0){type='path';ports=x===0&&y===0?15:x===0?5:10;}
  else if(x===-8&&y===4)type='pond';
  else if((x===-8||x===-12)&&y===8)type='field';
  else if((x===8&&y===8)||(x===8&&y===-4)||(x===-8&&y===-4))type='yard';
  const tile=terrainTileMesh({type,ports,seed:x*9+y*3,detail:true});
  if(type==='pond'&&ambient){place({data:tile.staticData},x,y,0,0,1,'ground');animated({data:tile.rippleData},'ripples',x,y,0,true);}else place(tile,x,y,0,0,1,'ground');
 }
 place(crossroadsSignMesh(),...CROSSROADS_SIGN);
 // Granny's homestead and the little gift/wash stations.
 place(farmhouseMesh(),-8,-8.3);
 place(grannySceneMesh({outfit:'lilac',action:'hold',goose:porchGoose}),-9.65,-5.78,.35);
 const bake=bakeStandMesh();
 place(bake,...BAKE_STAND_POSITION);place({data:bake.emissive},...BAKE_STAND_POSITION,0,1,'emissive');
 lamps.push(BAKE_STAND_LAMP);
 for(const prop of butterStationProps(butterCondition))place(prop,...prop.position);
 place(wellMesh(),-4.8,-3.35);place(crateMesh(),-11,-3.25);place(pieMesh({flavor:'cherry'}),-11,-3.25,.69,0,1,'gift');
 animal('dog');
 for(const prop of grannyGateProps(gateCondition))place(prop,...prop.position);
 for(const prop of paperRouteProps(paperCondition))place(prop,...prop.position,prop.angle);
 place(stationMesh({type:'diningTable'}),...SUPPER_TABLE);
 place(supperSpreadMesh(supperCondition),...SUPPER_TABLE);
 place(supperBellMesh(),...SUPPER_BELL);
 for(const [i,position] of SUPPER_BENCHES.entries())place(fairMesh({type:'bench',team:'neutral'}),...position,i===0?0:Math.PI);
 // Barn, coop, fenced animals and supplies.
 place(barnPaintCornerMesh(paintCondition),...BARN_PAINT_POSITION);
 place(barnMesh(),8,-9);place(coopMesh(),3.7,-4.4);place(henStationMesh(henCondition),...HEN_STATION_POSITION);place(henHousePlaqueMesh(),...HEN_PLAQUE_POSITION);place(troughMesh({contents:'water',level:.75}),10.6,-3.7);
 animal('cow');animal('sheep');animal('pig');
 for(const [x,y,a] of [[8.65,-4.7,0],[11.75,-4.7,0],[8.65,-.9,0],[11.75,-.9,0],[7.85,-3.75,Math.PI/2],[7.85,-1.85,Math.PI/2],[12.65,-3.75,Math.PI/2],[12.65,-1.85,Math.PI/2]])place(fencePanelMesh({width:1.9}),x,y,0,a);
 place(gateMesh({width:1.2}),10.2,-.9);place(fencePanelMesh({width:1.2}),10.2,-4.7);
 for(const id of ['hen-a','hen-b','hen-c'])animal(id);
 place(rectangularBaleMesh(),5.0,-7.1);place(roundBaleMesh(),11.5,-6.0);
 for(const prop of hayWagonProps(wagonCondition))place(prop,...prop.position,prop.angle);
 for(const id of ['bake','coop'])place(farmSignMesh(id),...STOP_INFO[id].post,0,.16);
 // Pond and crop fields.
 if(ambient){place(windmillTowerMesh(),-12,4);place(windmillHeadMesh(),-12,4);animated(windmillRotorMesh(),'rotor',-12,4);}else place(windmillMesh(),-12,4);animal('mallard');animal('white-duck');
 for(const [x,y] of [[-9.2,3.25],[-7.1,4.8],[-8.9,4.95]]){const reeds=vegetationMesh({type:'reeds'});if(ambient)animated(reeds,'reeds',x,y);else place(reeds,x,y);}
 for(const prop of pondLandingProps())place(prop,...prop.position);
 for(const [crop,seed,x] of [['corn',17,-8.04],['wheat',31,-12.04]]){const bed=gardenBedMesh({crop,state:gardenCondition,seed});if(ambient){place({data:bed.staticData},x,7.96);animated({data:bed.plantData},'crops',x,7.96);}else place(bed,x,7.96);}
 for(const prop of harvestProps(gardenCondition))place(prop,...prop.position);
 for(const prop of feedStoreProps(feedStoreCondition))place(prop,...prop.position);
 const toss=cornholeYardMeshes(cornholeCondition);
 place({data:toss.ground},...CORNHOLE_YARD,0,1,'ground');
 place({data:toss.objects},...CORNHOLE_YARD);
 const pull=tractorPullLaneMeshes();
 place({data:pull.ground},...PULL_LANE,0,1,'ground');
 place({data:pull.objects},...PULL_LANE);
 for(const prop of chiliCookOffProps(chiliCondition))place(prop,...prop.position);
 const midway=midwayBoothMeshes(midwayCondition);
 place({data:midway.objects},...MIDWAY_POSITION);
 place({data:midway.ground},...MIDWAY_POSITION,0,1,'ground');
 // Neutral awards stage; all four brands have their own rally pennant.
 place(podiumMesh(),...AWARDS_STAGE);place(awardsBackdropMesh(awardsCondition),...AWARDS_STAGE);
 for(const pos of AWARDS_BENCHES)place(fairMesh({type:'bench',team:'neutral'}),...pos,Math.PI);
place(trophyMesh({identity:null}),8,8.45,.78,0,.8,'cup');
 for(let i=0;i<TEAM_IDS.length;i++){
  const id=TEAM_IDS[i],x=[-3.0,-1.5,1.5,3.0][i];const flag=teamItemMesh({type:'flag',identity:teamIdentity(id)});if(ambient)animated(flag,'pennant',x,5.2);else place(flag,x,5.2);place(teamItemMesh({type:'crate',identity:teamIdentity(id)}),x,6.15);
 }
 // Mud puddle made of irregular flat soil facets; interaction controls cosmetic dirt.
 const mud=[];for(let i=0;i<14;i++){const a=i*Math.PI/7,b=(i+1)*Math.PI/7,r=.88+.10*Math.sin(i*4);for(const [x,y] of [[11,2.8],[11+r*Math.cos(a),2.8+r*.63*Math.sin(a)],[11+(.88+.10*Math.sin((i+1)*4))*Math.cos(b),2.8+(.88+.10*Math.sin((i+1)*4))*.63*Math.sin(b)]])mud.push(x,y,.014,.48,.33,.22);}chunks.ground.push(new Float32Array(mud));
 for(const [x,y,type] of [[-12.5,-11.5,'oak'],[-4.3,-11.7,'pine'],[12,-11.5,'pine'],[12,11.5,'oak'],[-12,11.4,'oak'],[-4.5,11.6,'apple'],[4.5,11.7,'oak'],[12,5.3,'pine']]){place(vegetationMesh({type,seed:x*5+y}),x,y);casters.push({x,y,radius:.8,height:2.7});}
 for(const [x,y] of [[-12,-1.8],[5,10.8],[12.25,0.95]])place(landscapeMesh({type:'stones'}),x,y);
 // Visible lantern poles plus matching warm points, using simple cuboids.
 function cube(cx,cy,z,w,h,color,group='objects'){const a=[cx-w/2,cy-w/2,z],b=[cx+w/2,cy-w/2,z],c=[cx+w/2,cy+w/2,z],d=[cx-w/2,cy+w/2,z],e=[a[0],a[1],z+h],f=[b[0],b[1],z+h],g=[c[0],c[1],z+h],k=[d[0],d[1],z+h],out=[];for(const q of [[a,b,f,e],[b,c,g,f],[c,d,k,g],[d,a,e,k],[e,f,g,k]])for(const p of [q[0],q[1],q[2],q[0],q[2],q[3]])out.push(...p,...color);chunks[group].push(new Float32Array(out));}
 for(const [x,y] of [[-6.2,-4.5],[-4.4,-6.24],[5.1,9.55],[10.9,9.55],[6,-4.55],[-5.3,1.3],[1.55,1.55],[6.2,5.2]]){cube(x,y,0,.13,1.45,[.36,.27,.18]);cube(x,y,1.45,.28,.27,[.96,.71,.30],'emissive');cube(x,y,1.72,.34,.08,[.31,.25,.18]);lamps.push({position:[x,y,1.55],radius:4.0,color:[1,.72,.3],intensity:2.2});}
 casters.push({x:-8,y:-8.3,radius:2.6,height:3.5},{x:8,y:-9,radius:3,height:4});
 function merge(list){const a=new Float32Array(list.reduce((s,d)=>s+d.length,0));let i=0;for(const d of list){a.set(d,i);i+=d.length;}return a;}
 return {meshes:Object.entries(chunks).map(([id,v])=>({id,data:merge(v)})).map(m=>({...m,prepared:prepareLightingMesh(m.data,{ground:m.id==='ground',emissive:m.id==='emissive'})})),ambientParts,animalParts,lamps,casters};
}

