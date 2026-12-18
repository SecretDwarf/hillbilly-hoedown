const by=id=>document.getElementById(id);
const names=['Red','Blue'];
const colors=['#e4534b','#418de2'];
const controls={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
export function connectSharedHen({api,mode,token,enabled}){
 const section=by('shared-hen'),canvas=by('shared-pen'),ctx=canvas.getContext('2d');
 let state=null,seatToken=null,seq=0,queuedCatch=false,wasMoving=false;
 const keys=new Set(),pointers=new Map();
 const landscape=()=>innerWidth>=innerHeight;
 const active=()=>state?.phase==='playing'&&state.you>=0&&landscape()&&!document.hidden;
 const hasControls=()=>mode==='seat'&&active();
 function clear(){keys.clear();pointers.clear();queuedCatch=false;}
 function sync(next){
  if(state?.id!==next.id){clear();seq=0;wasMoving=false;}
  state=next;seq=Math.max(seq,next.seq||0);
  section.hidden=false;
  document.body.classList.toggle('shared-active',state.phase==='playing'&&((mode==='seat'&&state.you>=0&&landscape())||(mode==='tv'&&landscape())));
  by('shared-tools').hidden=mode!=='host';
  by('shared-start').disabled=state.ready<2||state.phase==='playing';
  by('shared-reset').disabled=state.phase==='waiting';
  by('shared-supper').hidden=mode!=='host'||state.phase!=='finished';
  const supper='/art-prototype/lobby/?party=local&shared=hen#broadcast=';
  if(mode==='host'&&state.phase==='finished')by('shared-supper').href=supper+encodeURIComponent(token());
  by('shared-touch').hidden=!hasControls();
  by('shared-rotate').hidden=mode!=='seat'||state.you<0||landscape();
  const seated=state.you>=0?'You are '+names[state.you]+'. ':'';
  const tally=(state.players??[]).map(p=>p.label+' '+p.caught+(p.online?'':' (reconnecting)')).join(' | ');
  const message=state.phase==='waiting'?'Join as Player on two devices. '+Math.min(2,state.ready)+'/2 seats ready.':
   state.phase==='finished'?'Round complete. '+state.total+'/6 hens caught together. '+tally:
   seated+Math.ceil(state.remaining)+' s | '+state.total+'/6 hens | '+tally;
  if(by('shared-status').textContent!==message)by('shared-status').textContent=message;
  canvas.hidden=state.phase==='waiting'||(mode==='seat'&&state.you>=0&&!landscape());
  if(!canvas.hidden&&ctx)draw();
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
 async function host(action){
  by('shared-message').textContent='';
  try{sync(await api('shared-hen','POST',{action}));}
  catch(e){by('shared-message').textContent=e.message;}
 }
 by('shared-start').onclick=()=>host('start');
 by('shared-reset').onclick=()=>host('reset');
 addEventListener('keydown',e=>{
  if(!hasControls()||e.target?.matches?.('input,select,textarea,a'))return;
  if(controls[e.code]){e.preventDefault();keys.add(e.code);}
  if(e.code==='Space'&&!e.repeat&&!e.target?.matches?.('button')){e.preventDefault();queuedCatch=true;}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',clear);
 document.addEventListener('visibilitychange',clear);
 addEventListener('resize',()=>{if(!landscape())clear();if(state)sync(state);});
 for(const b of document.querySelectorAll('[data-shared-move]')){
  b.addEventListener('pointerdown',e=>{if(!hasControls()||e.button!==0)return;b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,controls[b.dataset.sharedMove]);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>pointers.delete(e.pointerId));
 }
 by('shared-catch').onclick=()=>{if(hasControls())queuedCatch=true;};
 async function loop(){
  const current=token();
  try{
   if(current!==seatToken){seatToken=current;state=null;seq=0;wasMoving=false;clear();}
   if(!enabled()||!current){section.hidden=true;document.body.classList.remove('shared-active');return;}
   let next;
   if(hasControls()){
    let x=0,y=0;for(const [a,b] of [...keys].map(key=>controls[key]).concat([...pointers.values()])){x+=a;y+=b;}
    if(x||y||queuedCatch||wasMoving){
     wasMoving=!!(x||y);
     const target=state.id;const shouldCatch=queuedCatch;queuedCatch=false;
     next=await api('shared-hen','PUT',{roundId:target,seq:++seq,x:Math.sign(x),y:Math.sign(y),catch:shouldCatch});
    }
   }
   next??=await api('shared-hen');
   if(current===token()){sync(next);by('shared-message').textContent='';}
  }catch(e){
   if(current===token()){
    if(e.status===409){state=null;clear();}
    else by('shared-message').textContent='Reconnecting to the laptop. '+e.message;
   }
  }finally{setTimeout(loop,state?.phase==='playing'?110:450);}
 }
 loop();
}
