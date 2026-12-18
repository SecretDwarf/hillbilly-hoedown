import {connectSharedHen} from '/shared-hen-client.js';
let sharedEnabled=false;
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const fragment=new URLSearchParams(location.hash.slice(1));
let mode=fragment.has('host')?'host':fragment.has('tv')?'tv':'seat';
const savedKey='hillbilly-goose-cam-lan-seat';
const session={get(){try{return sessionStorage.getItem(savedKey)}catch{return null}},set(token){try{token?sessionStorage.setItem(savedKey,token):sessionStorage.removeItem(savedKey)}catch{}}};
let token=mode==='host'?fragment.get('host'):mode==='tv'?fragment.get('tv'):session.get();
$('code').value=fragment.get('join')||'';
const setStatus=s=>{if($('connection').textContent!==s)$('connection').textContent=s;};
const labels={goose:'Goose Cam',scores:'Scoreboard',highlights:'Highlights · sample'};
async function api(path,verb='GET',payload){
 const r=await fetch('/api/'+path,{method:verb,cache:'no-store',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(payload?{'Content-Type':'application/json'}:{})},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(4500)});
 const value=await r.json();if(!r.ok)throw Object.assign(Error(value.error),{status:r.status});return value;
}
function buttons(selector,value,disabled){for(const b of all(selector)){const id=Object.values(b.dataset)[0];b.setAttribute('aria-pressed',String(id===value));b.disabled=disabled(id);}}
function prepare(){
 $('join').hidden=mode!=='seat'||!!token;$('seat').hidden=mode!=='seat'||!token;
 $('television').hidden=mode==='seat';$('host').hidden=mode!=='host';
 $('television').classList.toggle('follow-orientation',mode==='tv');
}
function draw(v){
 sharedEnabled=v.roomPlaytest===true;
 if(mode!=='seat'){
  $('screen').dataset.feed=v.feed;$('feed-name').textContent=labels[v.feed];$('glyph').textContent={goose:'🪿',scores:'🏅',highlights:'🎬'}[v.feed];$('tv-note').textContent=v.notice;
  const live=v.feed==='scores'&&v.roundResult;
  $('ranch-result').hidden=!live;
  $('ranch-result').textContent=live?v.roundResult.scores.map(s=>s.team+': '+s.hens+' hens').join(' · ')+' · '+v.roundResult.verdict:'';
  if(live&&v.hayResult)$('ranch-result').textContent='Hen Roundup: '+$('ranch-result').textContent;
  const hay=live&&v.hayResult;
  $('hay-result').hidden=!hay;
  $('hay-result').textContent=hay?'Buck the Hay: '+hay.scores.map(row=>row.team+': '+row.bales+(row.bales===1?' bale':' bales')).join(' | ')+' | '+hay.verdict+(hay.fullTimes?' ('+hay.fullTimes.map(ms=>(ms/1000).toFixed(3)+' s').join(' vs ')+')':''):'';
  if(v.feed==='scores'&&!live)$('tv-note').textContent='No completed ranch result has been shared yet.';
  if(mode==='host'){
   if(v.roomPlaytest===true&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
    $('host-ranch').href='/art-prototype/lobby/?party=local&shared=ranch#broadcast='+encodeURIComponent(token);
    $('host-ranch').hidden=false;$('host-ranch-note').hidden=false;
   }
   $('host-state').textContent=v.votes+' TV requests · '+(v.phase==='break'?'break':'private ballot');
   $('break').disabled=v.phase!=='private';$('close').disabled=v.phase!=='break'||!v.open||v.ties.length>0;
   $('tie').hidden=v.ties.length<2;buttons('[data-tie]',null,id=>!v.ties.includes(id));
  }
 }else{
  $('seat-name').textContent=v.seat;
  $('vote-hint').textContent=!v.voteOpen?'TV vote closed.':v.phase==='private'?'Queue a TV request for the break.':'Vote for the next TV view.';
  buttons('[data-vote]',v.requested,()=>!v.voteOpen);
  $('ballot').hidden=v.role!=='player'||v.phase!=='private';buttons('[data-ballot]',v.privateBallot,()=>false);
 }
}
async function refresh(){
 if(!token)return;
 const requestedToken=token;
 try{const v=await api(mode);if(requestedToken!==token)return;draw(v);setStatus('Connected · '+(mode==='seat'?v.seat:mode==='tv'?'shared TV':'host'));}
 catch(e){if(requestedToken!==token)return;if(e.status===403&&mode==='seat'){token=null;session.set(null);prepare();setStatus('This room restarted. Join again.');}else setStatus('Connection lost or link invalid. Retrying…');}
}
async function action(path,verb,payload){try{await api(path,verb,payload);await refresh();}catch(e){setStatus(e.message);}}
$('join-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button');button.disabled=true;
 try{const v=await api('join','POST',{invite:$('code').value,role:$('role').value});token=v.token;session.set(token);prepare();draw(v);await refresh();}
 catch(err){setStatus(err.message);}finally{button.disabled=false;}
};
$('leave').onclick=()=>{token=null;session.set(null);prepare();setStatus('Seat cleared on this device.');};
for(const b of all('[data-vote]'))b.onclick=()=>action('vote','PUT',{choice:b.dataset.vote});
for(const b of all('[data-ballot]'))b.onclick=()=>action('ballot','PUT',{choice:b.dataset.ballot});
for(const b of all('[data-tie]'))b.onclick=()=>action('host','POST',{action:'tie',choice:b.dataset.tie});
for(const id of ['private','break','close'])$(id).onclick=()=>action('host','POST',{action:id});
prepare();if(!token)setStatus('Enter the room code from the host.');async function loop(){await refresh();setTimeout(loop,1000);}loop();
connectSharedHen({api,mode,token:()=>token,enabled:()=>sharedEnabled});