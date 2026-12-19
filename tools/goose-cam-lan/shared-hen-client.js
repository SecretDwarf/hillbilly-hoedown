const by=id=>document.getElementById(id);
const names=['Red','Blue'];
const colors=['#e4534b','#418de2'];
const mapPalette=['#cb3d2b','#225b9d','#693c83','#915313','#225c46','#ac365e'];
function drawRanch(ctx,{map,you,players}){
 const {width:w,height:h,stops}=map;
 ctx.fillStyle='#91a765';ctx.fillRect(0,0,w,h);
 for(let i=0;i<110;i++){ctx.fillStyle=i%2?'#80955a':'#a1b576';ctx.fillRect((i*73+11)%w,(i*107+11)%h,5,2);}
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#b79b67';ctx.lineWidth=22;
 ctx.beginPath();ctx.moveTo(18,158);ctx.lineTo(303,167);ctx.lineTo(589,172);
 for(const s of stops){ctx.moveTo(s.x+s.w/2,165);ctx.lineTo(s.x+s.w/2,s.y+s.h/2);}
 ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';
 for(const {x,y,w,h,kind,label} of stops){
  ctx.fillStyle='#4d5637';ctx.fillRect(x+3,y+5,w,h);
  ctx.fillStyle={porch:'#9b704f',shed:'#5a777a',hen:'#b54c38',hay:'#bd9454',field:'#6f4d32',water:'#4d788b'}[kind];
  ctx.fillRect(x,y,w,h);
  if(kind==='field'){
   ctx.strokeStyle='#c2ac60';ctx.lineWidth=3;
   for(let i=10;i<w;i+=15){ctx.beginPath();ctx.moveTo(x+i,y+4);ctx.lineTo(x+i,y+h-4);ctx.stroke();}
  }else if(kind==='water'){
   ctx.fillStyle='#95c8ce';
   for(let i=0;i<5;i++)ctx.fillRect(x+11+(i*13)%55,y+13+i*16,21,2);
  }else{
   ctx.fillStyle='#e6b96d';ctx.fillRect(x+w/2-8,y+h-18,16,18);
   ctx.fillStyle='#f3d790';ctx.fillRect(x+10,y+13,11,9);ctx.fillRect(x+w-21,y+13,11,9);
  }
  const tw=ctx.measureText(label).width+14;
  ctx.fillStyle='#382b20';ctx.fillRect(x+(w-tw)/2,y-9,tw,20);
  ctx.fillStyle='#fff1cb';ctx.fillText(label,x+w/2,y+1);
 }
 for(const p of players){
  const own=p.id===you;
  ctx.fillStyle='#293621';ctx.beginPath();ctx.ellipse(p.x,p.y+6,12,6,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=mapPalette[p.id%mapPalette.length];ctx.beginPath();ctx.arc(p.x,p.y,9,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=own?'#fff4a6':'#34281c';ctx.lineWidth=3;ctx.stroke();
  const label=own?'You':p.label,tw=ctx.measureText(label).width+10;
  const lx=Math.max(tw/2,Math.min(w-tw/2,p.x)),ly=p.y<28?p.y+24:p.y-19;
  ctx.fillStyle='#30271e';ctx.fillRect(lx-tw/2,ly-8,tw,16);
  ctx.fillStyle='#fff4d1';ctx.fillText(label,lx,ly);
 }
}
const controls={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
export function connectSharedHen({api,mode,token,enabled}){
 const section=by('shared-hen'),canvas=by('shared-pen'),ctx=canvas.getContext('2d');
 let state=null,seatToken=null,seq=0,queuedCatch=false,wasMoving=false,mapOpen=true;
 const keys=new Set(),pointers=new Map();
 const landscape=()=>innerWidth>=innerHeight;
 const active=()=>((mapOpen&&state?.ranch)||(state?.phase==='playing'&&state.you>=0))&&landscape()&&!document.hidden;
 const hasControls=()=>mode==='seat'&&active();
 const canAction=()=>hasControls()&&!state.ranch&&(state.activity!=='hay'||((state.hay.owner===-1||state.hay.owner===state.you)&&(state.hay.phase!=='flight'||state.hay.canCatch)));
 function clear(){keys.clear();pointers.clear();queuedCatch=false;}
 function sync(next){
  if(state?.id!==next.id||!!state?.ranch!==!!next.ranch){clear();seq=0;wasMoving=false;}
  state=next;seq=Math.max(seq,next.ranch?.seq??next.seq??0);
  const ranchVisible=!!state.ranch&&mapOpen;
  by('shared-enter-map').hidden=!state.ranch||mapOpen;
  by('shared-exit-map').hidden=!ranchVisible;
  section.hidden=!!state.ranch&&!mapOpen;
  section.classList.toggle('ranch-map',ranchVisible);
  document.body.classList.toggle('shared-active',(ranchVisible&&landscape())||(state.phase==='playing'&&((mode==='seat'&&state.you>=0&&landscape())||(mode==='tv'&&landscape()))));
  by('shared-tools').hidden=mode!=='host';
  by('shared-start').disabled=state.ready<2||state.phase==='playing';
  by('shared-start-hay').disabled=by('shared-start').disabled;
  by('shared-reset').disabled=state.phase==='waiting';
  by('shared-supper').hidden=mode!=='host'||!Object.keys(state.results||{}).length;
  const supper='/art-prototype/lobby/?party=local&shared=ranch&view=supper#broadcast=';
  if(mode==='host'&&!by('shared-supper').hidden)by('shared-supper').href=supper+encodeURIComponent(token());
  by('shared-touch').hidden=!hasControls();
  const hay=state.activity==='hay';
  by('shared-dpad').hidden=hay;
  by('shared-keys').textContent=state.ranch?'Hold an arrow or WASD to explore.':hay?'Space performs your role action.':'Move with arrows or WASD. Space to catch.';
  by('shared-catch').hidden=!!state.ranch;
  by('shared-catch').disabled=!canAction();
  by('shared-catch').textContent=hay?state.hay.action:'Catch';
  by('shared-title').textContent=state.ranch?state.ranch.map.name:hay?'Shared Buck the Hay':state.phase==='waiting'?'Shared ranch lobby':'Shared Hen Roundup';
  by('shared-rotate').hidden=mode!=='seat'||(!state.ranch&&!(state.you>=0))||landscape();
  const seated=state.you>=0?'You are '+names[state.you]+'. ':'';
  const tally=(state.players??[]).map(p=>p.label+' '+p.caught+(p.online?'':' (reconnecting)')).join(' | ');
  const message=state.phase==='waiting'?(state.ranch?state.ranch.players.length+' on the ranch · Explore while the host picks the next game.':'Join as Player on two devices. '+Math.min(2,state.ready)+'/2 seats ready.'):
   state.phase==='finished'?'Round complete. '+state.total+'/6 hens caught together. '+tally:
   seated+Math.ceil(state.remaining)+' s | '+state.total+'/6 hens | '+tally;
  const line=hay?(state.phase==='finished'?'Round complete. '+state.total+'/12 bales stacked.':seated+Math.ceil(state.remaining)+' s | Wagon '+state.hay.wagon+'/2 | '+state.total+'/12 stacked. '+(state.hay.phase==='swap'?'Swap roles for wagon two.':names[state.hay.thrower]+' tosses; '+names[state.hay.catcher]+' catches.')+(state.hay.canCatch?' Catch now!':'')):message;
  const objective=by('shared-objective');
  objective.hidden=state.phase!=='playing'||!!state.ranch;
  const goal=objective.hidden?'':hay?'Stack 12 bales together':'Catch 6 hens together';
  if(objective.textContent!==goal)objective.textContent=goal;
  const roundLine=by('shared-round-line');
  if(roundLine.textContent!==line)roundLine.textContent=line;
  canvas.hidden=(state.phase==='waiting'&&!state.ranch)||(mode==='seat'&&(state.ranch||state.you>=0)&&!landscape());
  canvas.setAttribute('aria-label',state.ranch?'Granny’s Ranch: shared overhead map':hay?'Shared hay wagon':'Shared hen pen');
  if(!canvas.hidden&&ctx){if(state.ranch)drawRanch(ctx,state.ranch);else (hay?drawHay:draw)();}
 }
 function draw(){
  const {width:w,height:h}=canvas;
  const x=v=>32+(v-.9)/6.2*(w-64), y=v=>30+(v+1.8)/5.4*(h-60);
  ctx.fillStyle='#33543c';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#a58351';ctx.fillRect(20,18,w-40,h-36);
  ctx.strokeStyle='#f4da91';ctx.lineWidth=3;ctx.strokeRect(20,18,w-40,h-36);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 16px system-ui';
  for(const hen of state.hens){
   ctx.fillStyle='#fff1c6';ctx.beginPath();ctx.ellipse(x(hen.x),y(hen.y),11,8,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#b13b34';ctx.fillRect(x(hen.x)+5,y(hen.y)-10,5,6);
  }
  for(const p of state.players){
   const px=x(p.p[0]),py=y(p.p[1]);
   ctx.fillStyle=colors[p.id];ctx.beginPath();ctx.arc(px,py,13,0,Math.PI*2);ctx.fill();
   if(p.id===state.you){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}
   ctx.fillStyle='#fff';ctx.fillText(p.label,px,py-21);
  }
 }
 function drawHay(){
  const {width:w,height:h}=canvas,r=state.hay;
  ctx.fillStyle='#577b46';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#765439';ctx.fillRect(w*.45,h*.48,w*.43,h*.27);
  ctx.fillStyle='#251c15';for(const u of [.52,.82]){ctx.beginPath();ctx.arc(w*u,h*.76,20,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#f1c75b';for(let i=0;i<r.stacked;i++)ctx.fillRect(w*.48+(i%3)*55,h*.59-Math.floor(i/3)*33,45,27);
  if(r.phase==='flight'){const a=Math.min(1,r.flight/.72);ctx.fillRect(w*(.23+.26*a),h*(.57-.36*Math.sin(Math.PI*a)),39,26);}
  if(r.phase==='carrying'||r.phase==='dropped')ctx.fillRect(w*.41,h*(r.phase==='dropped'?.77:.53),39,26);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 22px system-ui';ctx.fillStyle='#fff';
  ctx.fillText(names[r.thrower]+' tosses',w*.22,h*.26);ctx.fillText(names[r.catcher]+' catches',w*.67,h*.26);
  ctx.fillText(r.canCatch?'CATCH NOW':r.action,w*.5,h*.88);
 }
 async function host(action,activity){
  by('shared-message').textContent='';
  try{sync(await api('shared-hen','POST',{action,...(activity?{activity}:{})}));}
  catch(e){by('shared-message').textContent=e.message;}
 }
 by('shared-enter-map').onclick=()=>{mapOpen=true;if(state)sync(state);};
 by('shared-exit-map').onclick=()=>{clear();mapOpen=false;if(state)sync(state);};
 by('shared-start').onclick=()=>host('start','coop');
 by('shared-start-hay').onclick=()=>host('start','hay');
 by('shared-reset').onclick=()=>host('reset');
 addEventListener('keydown',e=>{
  if(!hasControls()||e.target?.matches?.('input,select,textarea,a'))return;
  if(state.activity!=='hay'&&controls[e.code]){e.preventDefault();if(!e.repeat)keys.add(e.code);}
  if(e.code==='Space'&&canAction()&&!e.repeat&&!e.target?.matches?.('button')){e.preventDefault();queuedCatch=true;}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',clear);
 document.addEventListener('visibilitychange',clear);
 addEventListener('resize',()=>{if(!landscape())clear();if(state)sync(state);});
 for(const b of document.querySelectorAll('[data-shared-move]')){
  b.addEventListener('pointerdown',e=>{if(!hasControls()||e.button!==0)return;b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,controls[b.dataset.sharedMove]);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>pointers.delete(e.pointerId));
 }
 by('shared-catch').onclick=()=>{if(canAction())queuedCatch=true;};
 async function loop(){
  const current=token();
  try{
   if(current!==seatToken){seatToken=current;state=null;mapOpen=true;seq=0;wasMoving=false;clear();}
   if(!enabled()||!current){section.hidden=true;by('shared-enter-map').hidden=true;document.body.classList.remove('shared-active');return;}
   let next;
   if(hasControls()){
    let x=0,y=0;for(const [a,b] of [...keys].map(key=>controls[key]).concat([...pointers.values()])){x+=a;y+=b;}
    if(x||y||queuedCatch||wasMoving){
     wasMoving=!!(x||y);
     const target=state.id;const shouldCatch=queuedCatch;queuedCatch=false;
     next=await api('shared-hen','PUT',{seq:++seq,x:Math.sign(x),y:Math.sign(y),...(state.ranch?{mapId:state.ranch.map.id}:{roundId:target,catch:shouldCatch,...(state.activity==='hay'?{stage:state.hay.phase}:{})})});
    }
   }
   next??=await api('shared-hen');
   if(current===token()){sync(next);by('shared-message').textContent='';}
  }catch(e){
   if(current===token()){
    if(e.status===409){state=null;clear();}
    else by('shared-message').textContent='Reconnecting to the laptop. '+e.message;
   }
  }finally{setTimeout(loop,(state?.ranch||state?.phase==='playing')?110:450);}
 }
 loop();
}
