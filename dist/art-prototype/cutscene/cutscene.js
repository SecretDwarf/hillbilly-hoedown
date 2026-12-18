// Original Hillbilly Hoedown wordless storytelling graphics.
// 2D layered triangle geometry; billboard adapter for the existing 3D renderer.
// All glyphs are original geometric artwork, not font or emoji assets.
export const BUBBLE_TYPES=['thought','speech','reaction'];
export const BUBBLE_TEAMS={neutral:[.38,.37,.29],red:[.74,.21,.18],blue:[.24,.48,.75],green:[.31,.56,.29],gold:[.93,.68,.19]};
export const ICONS={
 pie:'Fresh pie',mailbox:'Mailbox',hammer:'Repair',bicycle:'Bicycle',egg:'Egg',corn:'Corn',carrot:'Carrot',fish:'Fish',milk:'Milk',goose:'Goose',trophy:'Trophy',clock:'Time',heart:'Affection',check:'Success',question:'Confused',alert:'Surprised',angry:'Frustrated',sweat:'Worried',dizzy:'Dizzy',boot:'Run',mud:'Slippery mud',flag:'Team goal',vote:'Vote',whistle:'Referee',stop:'Stop',spark:'Sparkle'
};
export const ICON_ATLAS={width:768,height:640,tileSize:128,columns:6,tiles:Object.fromEntries(Object.keys(ICONS).map((id,i)=>[id,{x:(i%6)*128,y:Math.floor(i/6)*128,width:128,height:128}]))};
const tau=2*Math.PI,ink=[.22,.25,.21],cream=[.99,.96,.87],white=[.99,.99,.95],red=[.79,.24,.18],blue=[.29,.57,.77],green=[.35,.59,.27],gold=[.96,.72,.22],brown=[.62,.39,.20],light=[.90,.65,.32],gray=[.55,.61,.59],dark=[.26,.30,.30];
function painter(){
 const data=[];
 function tri(a,b,c,col){if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-10)return;for(const p of [a,b,c])data.push(p[0],p[1],...col);}
 function poly(points,col){
  // Ear clipping for simple concave silhouettes.
  const area=points.reduce((n,p,i)=>n+p[0]*points[(i+1)%points.length][1]-p[1]*points[(i+1)%points.length][0],0),p=area<0?[...points].reverse():[...points],cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=0;
  while(p.length>3&&guard++<1000){let found=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(cross(a,b,c)<=1e-9)continue;let inside=false;for(let j=0;j<p.length;j++){const q=p[j];if(q===a||q===b||q===c)continue;if(cross(a,b,q)>1e-8&&cross(b,c,q)>1e-8&&cross(c,a,q)>1e-8){inside=true;break;}}if(!inside){tri(a,b,c,col);p.splice(i,1);found=true;break;}}if(!found)break;}if(p.length===3)tri(...p,col);
 }
 function ellipse(x,y,rx,ry,col,n=24){const a=[x,y];for(let i=0;i<n;i++)tri(a,[x+rx*Math.cos(i*tau/n),y+ry*Math.sin(i*tau/n)],[x+rx*Math.cos((i+1)*tau/n),y+ry*Math.sin((i+1)*tau/n)],col);}
 function rect(x,y,w,h,col){poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],col);}
 function line(a,b,w,col){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=[-dy/l*w/2,dx/l*w/2];poly([[a[0]+u[0],a[1]+u[1]],[b[0]+u[0],b[1]+u[1]],[b[0]-u[0],b[1]-u[1]],[a[0]-u[0],a[1]-u[1]]],col);}
 function path(p,w,col){for(let i=1;i<p.length;i++){line(p[i-1],p[i],w,col);if(i<p.length-1)ellipse(...p[i],w/2,w/2,col,10);}}
 function star(x,y,r,col,n=5,r2=r*.47){poly(Array.from({length:n*2},(_,i)=>[x+(i%2?r2:r)*Math.cos(Math.PI/2+i*Math.PI/n),y+(i%2?r2:r)*Math.sin(Math.PI/2+i*Math.PI/n)]),col);}
 function ring(x,y,rx,ry,w,col,n=24){for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n,p=(t,r,s)=>[x+Math.cos(t)*r,y+Math.sin(t)*s];tri(p(a,rx,ry),p(b,rx,ry),p(b,rx-w,ry-w),col);tri(p(a,rx,ry),p(b,rx-w,ry-w),p(a,rx-w,ry-w),col);}}
 return {tri,poly,ellipse,rect,line,path,star,ring,finish:()=>new Float32Array(data)};
}
function icon(p,id,team){const {poly,ellipse,rect,line,path,star,ring}=p;
 if(id==='pie'){ellipse(0,-.22,.59,.23,gray);ellipse(0,-.16,.56,.23,brown);ellipse(0,-.025,.54,.29,light);ellipse(0,-.025,.44,.21,brown);for(let i=-2;i<=2;i++){let x=i*.13;line([x-.15,-.16],[x+.13,.11],.062,gold);line([x-.15,.11],[x+.13,-.16],.062,light);}ring(0,-.025,.54,.29,.075,gold);for(const x of [-.2,0,.2])path([[x,.34],[x-.05,.42],[x+.025,.51]],.040,gray);}
 else if(id==='mailbox'){rect(-.02,-.31,.13,.53,brown);rect(-.02,-.07,.53,.085,light);poly([[-.43,.00],[.33,.00],[.33,.26],[.26,.39],[-.30,.39],[-.43,.27]],team);ellipse(.32,.18,.18,.20,gray);ellipse(.32,.18,.14,.16,dark);rect(.32,.085,.28,.16,team);rect(.01,.36,.047,.29,red);rect(.10,.48,.22,.11,red);}
 else if(id==='hammer'){line([-.31,-.41],[.18,.27],.16,brown);line([-.24,-.36],[.16,.24],.055,light);poly([[-.25,.26],[-.16,.39],[.15,.38],[.44,.20],[.47,.10],[.27,.04],[.09,.14],[-.16,.10]],gray);rect(-.20,.25,.19,.27,dark);}
 else if(id==='bicycle'){ring(-.37,-.23,.24,.24,.067,ink,20);ring(.37,-.23,.24,.24,.067,ink,20);path([[-.37,-.23],[-.09,.15],[.09,-.23],[-.37,-.23]],.057,team);path([[-.09,.15],[.24,.15],[.09,-.23],[.37,-.23],[.24,.15],[.17,.40],[.37,.40]],.057,team);line([-.22,.18],[.005,.18],.065,ink);line([.09,-.23],[.17,-.33],.043,gray);ellipse(.09,-.23,.055,.055,gray);}
 else if(id==='egg'){poly([[-.31,-.24],[-.28,.09],[-.14,.39],[0,.47],[.15,.38],[.29,.10],[.31,-.23],[.20,-.40],[-.18,-.40]],gray);poly([[-.28,-.21],[-.25,.09],[-.13,.36],[0,.43],[.13,.35],[.25,.10],[.28,-.21],[.17,-.35],[-.17,-.35]],cream);ellipse(-.12,.13,.069,.15,white);}
 else if(id==='corn'){ellipse(0,.05,.24,.43,gold);for(let i=0;i<4;i++)for(let j=0;j<5;j++)ellipse(-.14+i*.095,-.16+j*.105,.047,.049,(i+j)%2?light:gold,10);poly([[-.02,-.43],[-.34,-.10],[-.34,.16],[-.16,.00],[.05,-.40]],green);poly([[.02,-.43],[.35,-.07],[.34,.15],[.12,-.04]],green);}
 else if(id==='carrot'){poly([[-.36,.12],[-.20,.31],[.04,.26],[.39,-.43],[.05,-.24]],light);poly([[-.20,.24],[-.38,.43],[-.30,.49],[-.12,.32],[-.10,.52],[.01,.49],[-.005,.27],[.15,.41],[.21,.32],[.03,.18]],green);for(const [a,b] of [[[-.18,.08],[-.02,.11]],[[.03,-.10],[.16,-.07]],[[.18,-.25],[.26,-.21]]])line(a,b,.035,brown);}
 else if(id==='fish'){ellipse(-.05,.02,.40,.25,blue);poly([[.27,.0],[.55,.27],[.55,-.27]],blue);poly([[-.04,.21],[.10,.40],[.23,.17]],gray);poly([[-.02,-.19],[.13,-.34],[.22,-.15]],blue);ellipse(-.28,.075,.065,.065,white);ellipse(-.29,.075,.033,.033,ink);path([[-.13,.16],[-.10,.02],[-.15,-.13]],.026,gray);}
 else if(id==='milk'){poly([[-.31,-.46],[-.33,.15],[-.23,.30],[-.17,.41],[.15,.41],[.23,.28],[.32,.15],[.32,-.46]],gray);poly([[-.28,-.42],[-.30,.14],[-.20,.28],[-.15,.39],[.13,.39],[.20,.26],[.29,.14],[.29,-.42]],white);rect(0,.42,.30,.12,blue);rect(0,-.04,.56,.27,blue);ellipse(.02,-.04,.12,.105,white);poly([[.04,.115],[.13,.00],[.05,-.15],[-.04,-.07]],white);}
 else if(id==='goose'){ellipse(.12,-.20,.42,.26,gray);poly([[-.27,-.22],[-.31,.17],[-.15,.43],[.07,.40],[.05,.12],[.13,-.12]],gray);ellipse(-.12,.35,.19,.17,gray);ellipse(.12,-.20,.39,.23,white);poly([[-.24,-.20],[-.28,.16],[-.14,.40],[.04,.38],[.02,.12],[.10,-.10]],white);ellipse(-.12,.35,.16,.14,white);ellipse(.19,-.20,.22,.13,[.85,.86,.82]);poly([[-.25,.38],[-.46,.33],[-.25,.26]],gold);ellipse(-.17,.38,.027,.027,ink);poly([[.36,-.12],[.53,-.02],[.44,-.24]],white);line([.07,-.37],[.05,-.47],.045,gold);line([.27,-.37],[.29,-.47],.045,gold);line([.04,-.46],[-.04,-.46],.047,gold);line([.28,-.46],[.20,-.46],.047,gold);}
 else if(id==='trophy'){ring(-.26,.20,.19,.19,.055,gold);ring(.26,.20,.19,.19,.055,gold);poly([[-.32,.43],[.32,.43],[.26,.13],[.13,-.05],[-.13,-.05],[-.26,.13]],gold);rect(0,-.16,.13,.27,gold);rect(0,-.32,.40,.11,brown);rect(0,-.39,.49,.09,ink);star(0,.21,.13,cream);}
 else if(id==='clock'){ellipse(0,0,.46,.46,ink);ellipse(0,0,.39,.39,cream);for(let i=0;i<12;i++){const a=i*tau/12;line([.30*Math.cos(a),.30*Math.sin(a)],[.35*Math.cos(a),.35*Math.sin(a)],.026,gray);}path([[0,.26],[0,0],[.19,-.08]],.063,ink);ellipse(0,0,.048,.048,red);}
 else if(id==='heart'){ellipse(-.19,.13,.28,.28,red);ellipse(.19,.13,.28,.28,red);poly([[-.43,.14],[.43,.14],[0,-.43]],red);ellipse(-.22,.21,.085,.10,[.94,.45,.39]);}
 else if(id==='check'){path([[-.42,-.02],[-.12,-.29],[.43,.32]],.16,green);}
 else if(id==='question'){path([[-.22,.24],[-.16,.40],[.17,.40],[.29,.24],[.17,.08],[.02,.00],[.02,-.14]],.12,ink);ellipse(.02,-.34,.068,.068,ink);}
 else if(id==='alert'){poly([[-.10,.44],[.10,.44],[.07,-.16],[-.07,-.16]],red);ellipse(0,-.33,.09,.09,red);}
 else if(id==='angry'){path([[-.30,.35],[-.12,.14],[-.35,-.04]],.09,red);path([[.30,.35],[.12,.14],[.35,-.04]],.09,red);path([[-.29,-.31],[-.11,-.10],[.10,-.10],[.29,-.31]],.09,red);}
 else if(id==='sweat'){poly([[.04,.47],[.30,.03],[.31,-.13],[.18,-.31],[-.10,-.35],[-.26,-.17],[-.24,.03]],blue);ellipse(.02,-.09,.26,.27,blue);path([[-.13,.05],[-.18,-.08],[-.13,-.19]],.045,white);}
 else if(id==='dizzy'){ellipse(0,0,.44,.25,cream);ring(0,0,.52,.32,.055,gray);for(const [x,y,r] of [[-.38,.16,.15],[.35,.11,.17],[.02,-.30,.16]])star(x,y,r,gold);}
 else if(id==='boot'){poly([[-.38,.40],[.06,.42],[.04,-.06],[.45,-.17],[.49,-.29],[.42,-.38],[-.38,-.38]],brown);rect(.035,-.38,.87,.09,ink);rect(-.17,.35,.43,.09,light);for(let i=0;i<3;i++)line([-.18,.20-i*.11],[.02,.20-i*.11],.042,cream);}
 else if(id==='mud'){poly([[-.54,-.15],[-.34,.02],[-.20,.01],[-.11,.29],[.05,.13],[.22,.38],[.32,.08],[.51,.12],[.56,-.14],[.36,-.32],[-.34,-.32]],brown);ellipse(-.19,-.14,.18,.06,light);ellipse(.24,-.17,.12,.045,light);}
 else if(id==='flag'){rect(-.27,0,.075,.88,gray);poly([[-.24,.39],[.46,.39],[.20,.15],[.46,-.08],[-.24,-.08]],team);ellipse(-.27,.44,.06,.06,gold);}
 else if(id==='vote'){rect(0,-.18,.91,.50,brown);rect(0,.075,.91,.14,light);rect(0,.09,.45,.06,dark);poly([[-.22,.47],[.17,.41],[.10,.10],[-.28,.16]],cream);path([[-.17,.31],[-.09,.24],[.04,.36]],.052,green);}
 else if(id==='whistle'){ellipse(-.16,0,.28,.26,gray);ellipse(-.16,0,.12,.11,ink);poly([[.00,.13],[.46,.12],[.46,-.06],[.00,-.19]],gray);rect(.35,.084,.21,.075,ink);for(const [a,b] of [[[.2,.32],[.36,.43]],[[.4,.23],[.55,.29]]])line(a,b,.045,gold);}
 else if(id==='stop'){poly(Array.from({length:8},(_,i)=>[.48*Math.cos(Math.PI/8+i*tau/8),.48*Math.sin(Math.PI/8+i*tau/8)]),red);rect(0,0,.62,.13,cream);}
 else if(id==='spark'){star(0,0,.46,gold,4,.16);star(-.36,.28,.16,light,4,.055);star(.38,-.27,.14,light,4,.05);}
}
function outline(p,style,col){
 const {ellipse,poly,star}=p;
 if(style==='speech'){poly([[-.58,-.37],[-.65,-.91],[-.12,-.53]],col);ellipse(0,0,.84,.65,col);poly([[-.52,-.39],[-.57,-.79],[-.13,-.47]],cream);ellipse(0,0,.78,.59,cream);}
 else if(style==='thought'){for(const [x,y,rx,ry] of [[-.56,.23,.32,.36],[-.22,.37,.36,.35],[.19,.36,.38,.35],[.57,.16,.31,.36],[.55,-.18,.34,.35],[.15,-.32,.40,.34],[-.25,-.31,.40,.34],[-.56,-.14,.34,.34]])ellipse(x,y,rx,ry,col);for(const [x,y,rx,ry] of [[-.56,.23,.265,.305],[-.22,.37,.305,.295],[.19,.36,.325,.295],[.57,.16,.255,.305],[.55,-.18,.285,.295],[.15,-.32,.345,.285],[-.25,-.31,.345,.285],[-.56,-.14,.285,.285]])ellipse(x,y,rx,ry,cream);ellipse(0,0,.68,.49,cream);ellipse(-.53,-.68,.12,.10,col);ellipse(-.53,-.68,.08,.065,cream);ellipse(-.70,-.86,.074,.067,col);ellipse(-.70,-.86,.043,.04,cream);}
 else{const pts=Array.from({length:22},(_,i)=>[(i%2?.73:.98)*Math.cos(i*tau/22),(i%2?.56:.77)*Math.sin(i*tau/22)]);poly(pts,col);poly(pts.map(([x,y])=>[x*.91,y*.89]),cream);}
}
export function bubbleGeometry({type='thought',symbol='pie',team='neutral'}={}){
 if(!BUBBLE_TYPES.includes(type)||!(symbol in ICONS)||!(team in BUBBLE_TEAMS))throw Error('Invalid bubble configuration');
 const p=painter(),q=painter();outline(p,type,BUBBLE_TEAMS[team]);icon(q,symbol,team==='neutral'?red:BUBBLE_TEAMS[team]);const bg=p.finish(),glyph=q.finish(),data=new Float32Array(bg.length+glyph.length);data.set(bg);data.set(glyph,bg.length);return {type,symbol,team,data,background:bg,glyph,triangles:data.length/15,anchor:[-.64,-.91]};
}
export function iconGeometry(symbol,team='neutral'){if(!(symbol in ICONS)||!(team in BUBBLE_TEAMS))throw Error('Invalid icon');const q=painter();icon(q,symbol,team==='neutral'?red:BUBBLE_TEAMS[team]);return q.finish();}
export function billboardBubble({origin=[0,0,1.7],yaw=.45,pitch=.70,scale=.70,type='thought',symbol='pie',team='neutral',mirror=false}={}){
 if(!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||![yaw,pitch,scale].every(Number.isFinite)||scale<=0)throw Error('Invalid billboard transform');
 const q=bubbleGeometry({type,symbol,team}),right=[-Math.cos(yaw),Math.sin(yaw),0],up=[-Math.sin(yaw)*Math.sin(pitch),-Math.cos(yaw)*Math.sin(pitch),Math.cos(pitch)],normal=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)],data=new Float32Array(q.triangles*18);
 for(let i=0,j=0;i<q.data.length;i+=5,j+=6){const x=q.data[i]*(mirror&&i<q.background.length?-1:1)+.64*(mirror?-1:1),y=q.data[i+1]+.91,layer=Math.floor(i/15)*.00008;for(let k=0;k<3;k++)data[j+k]=origin[k]+scale*(right[k]*x+up[k]*y+normal[k]*layer);data.set(q.data.subarray(i+2,i+5),j+3);}return {data,triangles:q.triangles,origin:[...origin]};
}
// Small reusable, dialogue-free beat lists. Game integration can map these cues
// to animations, prop states and transitions without hard-coded text or camera cuts.
export const STORY_BEATS={
 mailbox:[{time:0,actor:'farmer',action:'ride',bubble:'thought',symbol:'pie',prop:'mailbox:intact'},{time:1.8,actor:'farmer',action:'lookAway',bubble:'reaction',symbol:'alert',prop:'mailbox:intact'},{time:2.8,actor:'farmer',action:'tumble',bubble:'reaction',symbol:'dizzy',prop:'mailbox:damaged',effect:'impact'},{time:4.2,actor:'farmer',action:'point',bubble:'speech',symbol:'hammer',prop:'mailbox:damaged',next:'mailboxRepair'}],
 goose:[{time:0,actor:'goose',action:'honk',bubble:'speech',symbol:'egg'},{time:1.4,actor:'farmer',action:'shrug',bubble:'reaction',symbol:'question'},{time:2.7,actor:'goose',action:'point',bubble:'thought',symbol:'trophy'},{time:4.1,actor:'farmer',action:'cheer',bubble:'reaction',symbol:'check',next:'animalRound'}],
 judging:[{time:0,actor:'farmer',action:'present',bubble:'thought',symbol:'pie'},{time:1.6,actor:'granny',action:'inspect',bubble:'reaction',symbol:'question'},{time:3.1,actor:'granny',action:'nod',bubble:'speech',symbol:'heart'},{time:4.5,actor:'farmer',action:'cheer',bubble:'reaction',symbol:'trophy',next:'awards'}]
};
export function cueAt(story,time){const beats=STORY_BEATS[story];if(!beats||!Number.isFinite(time)||time<0)throw Error('Invalid story cue');return [...beats].reverse().find(b=>b.time<=time)??beats[0];}
