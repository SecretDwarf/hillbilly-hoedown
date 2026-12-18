// Hillbilly Hoedown global scoreboard and cattle-brand-style team identity.
// Defaults are placeholders; brand IDs and team labels can be configured independently.
// Scoring accepts minigame-awarded integer points. Ties remain ties.
import {TEAM_COLORS} from '../farmer.js';
export const TEAM_IDS=['red','blue','green','gold'];
export const BRAND_IDS=['bar-r','rocking-b','fork-g','spur-y'];
export const BRAND_NAMES={'bar-r':'Bar R','rocking-b':'Rocking B','fork-g':'Fork G','spur-y':'Spur Y'};
const DEFAULT_BRANDS=['bar-r','rocking-b','fork-g','spur-y'];
const contrast={red:'#fff5db',blue:'#fff5db',green:'#fff5db',gold:'#382c1b'};
const rgb=(a)=>'#'+a.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
export function teamIdentity(id,{label,brand}={}){
 if(!TEAM_IDS.includes(id))throw Error('Unknown team color');
 const mark=brand??DEFAULT_BRANDS[TEAM_IDS.indexOf(id)];
 if(!BRAND_IDS.includes(mark))throw Error('Unknown team brand');
 const name=String(label??TEAM_COLORS[id].label).trim();
 if(!name||name.length>20)throw Error('Team label must be 1–20 characters');
 return {id,label:name,brand:mark,color:rgb(TEAM_COLORS[id].shirt),ink:contrast[id]};
}
export function createScoreboard({teams=TEAM_IDS.map(id=>teamIdentity(id)),rounds=3}={}){
 if(!Array.isArray(teams)||teams.length<2||teams.length>4||!Number.isInteger(rounds)||rounds<1||rounds>99)throw Error('Invalid match settings');
 const normalized=teams.map(t=>teamIdentity(t.id,t));
 if(new Set(normalized.map(t=>t.id)).size!==normalized.length||new Set(normalized.map(t=>t.brand)).size!==normalized.length)throw Error('Teams must have distinct colors and brands');
 return {teams:normalized,rounds,history:[],totals:Object.fromEntries(normalized.map(t=>[t.id,0]))};
}
export function commitScoreRound(state,scores){
 if(state.history.length>=state.rounds)throw Error('Match already complete');
 if(!scores||typeof scores!=='object'||Object.keys(scores).length!==state.teams.length)throw Error('Must provide all active team scores');
 const copy={},totals={...state.totals};
 for(const {id} of state.teams){
  const n=scores[id];if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(totals[id]+n))throw Error('Invalid round score');
  copy[id]=n;totals[id]+=n;
 }
 return {...state,totals,history:[...state.history,copy]};
}
export function rankTeams(state){
 const sorted=state.teams.map(t=>({...t,points:state.totals[t.id]})).sort((a,b)=>b.points-a.points||TEAM_IDS.indexOf(a.id)-TEAM_IDS.indexOf(b.id));
 return sorted.map((t,i)=>({...t,rank:i>0&&t.points===sorted[i-1].points?sorted.findIndex(v=>v.points===t.points)+1:i+1}));
}
export function matchResult(state){
 const complete=state.history.length===state.rounds,ranked=rankTeams(state),winners=complete?ranked.filter(r=>r.rank===1):[];
 return {complete,ranked,winners,tie:complete&&winners.length>1};
}
// A trophy can use this exact identity without touching the avatar mesh.
export function awardBrand(state){const r=matchResult(state);return r.complete&&r.winners.length===1?{id:r.winners[0].id,label:r.winners[0].label,brand:r.winners[0].brand,color:r.winners[0].color,points:r.winners[0].points}:null;}
// Resolution-independent vector cattle brands: strokes in normalized 100×100 coordinates.
export function drawBrand(ctx,brand,x,y,size,ink='#3c3024'){
 if(!BRAND_IDS.includes(brand))throw Error('Unknown brand');
 ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.strokeStyle=ink;ctx.lineWidth=7.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 if(brand==='bar-r'){ctx.moveTo(31,73);ctx.lineTo(31,23);ctx.lineTo(51,23);ctx.quadraticCurveTo(72,23,72,40);ctx.quadraticCurveTo(72,52,52,52);ctx.lineTo(31,52);ctx.moveTo(51,52);ctx.lineTo(75,73);ctx.moveTo(21,84);ctx.lineTo(83,84);}
 else if(brand==='rocking-b'){ctx.moveTo(34,70);ctx.lineTo(34,21);ctx.lineTo(52,21);ctx.quadraticCurveTo(73,21,73,34);ctx.quadraticCurveTo(73,45,52,45);ctx.lineTo(34,45);ctx.lineTo(53,45);ctx.quadraticCurveTo(77,45,77,58);ctx.quadraticCurveTo(77,70,55,70);ctx.lineTo(34,70);ctx.moveTo(19,80);ctx.quadraticCurveTo(50,97,85,80);}
 else if(brand==='fork-g'){ctx.moveTo(74,30);ctx.lineTo(59,21);ctx.lineTo(37,25);ctx.lineTo(25,40);ctx.lineTo(25,60);ctx.lineTo(40,74);ctx.lineTo(63,74);ctx.lineTo(76,63);ctx.lineTo(76,49);ctx.lineTo(52,49);ctx.moveTo(76,49);ctx.lineTo(76,20);ctx.moveTo(76,27);ctx.lineTo(88,17);}
 else{ctx.moveTo(25,25);ctx.lineTo(50,51);ctx.lineTo(75,25);ctx.moveTo(50,51);ctx.lineTo(50,76);ctx.moveTo(30,76);ctx.lineTo(70,76);ctx.moveTo(50,16);ctx.lineTo(50,28);ctx.moveTo(16,37);ctx.lineTo(24,45);ctx.moveTo(84,37);ctx.lineTo(76,45);}
 ctx.stroke();ctx.restore();
}
function rr(ctx,x,y,w,h,r,fill,stroke){r=Math.max(1,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
function txt(ctx,str,x,y,size,col,weight=700,align='left'){ctx.font=weight+' '+Math.max(8,size)+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(String(str),x,y);}
function fitText(ctx,s,max,size){ctx.font='700 '+size+'px sans-serif';let out=s;if(ctx.measureText(out).width<=max)return out;while(out.length>1&&ctx.measureText(out+'…').width>max)out=out.slice(0,-1);return out+'…';}
export function drawScoreHUD(ctx,width,height,state,{eventName='Pie Cookin’',remaining=45,pending=null}={}){
 ctx.clearRect(0,0,width,height);
 const count=state.teams.length,compact=width<580,rows=compact&&count>2?2:1,columns=rows===2?2:count;
 const pad=Math.max(9,width*.018),gap=Math.max(5,width*.009),header=height*.25,cardH=(height-header-pad*2-gap*(rows-1))/rows,cardW=(width-pad*2-gap*(columns-1))/columns;
 const result=matchResult(state),ranked=rankTeams(state),round=Math.min(state.rounds,state.history.length+1);
 rr(ctx,0,0,width,height,16,'#332c22','#786348');
 rr(ctx,pad,pad,width-pad*2,header-pad,8,'#e7d3a7');
 const font=Math.min(height*.078,width*.034,22),roundLabel=result.complete?'FINAL RESULTS':'ROUND '+round+' / '+state.rounds;
 txt(ctx,fitText(ctx,eventName,width*.40,font),pad*2,pad+(header-pad)/2,font,'#483621',700);
 txt(ctx,roundLabel,width/2,pad+(header-pad)/2,Math.min(font,width*.027),'#483621',700,'center');
 if(!result.complete&&remaining!==null){const sec=Math.max(0,Math.floor(remaining));txt(ctx,Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),width-pad*2,pad+(header-pad)/2,font,'#423424',700,'right');}
 else if(result.complete)txt(ctx,result.tie?'TIE':'COMPLETE',width-pad*2,pad+(header-pad)/2,Math.min(font,width*.022),'#483621',700,'right');
 state.teams.forEach((team,i)=>{
  const x=pad+(i%columns)*(cardW+gap),y=header+pad+Math.floor(i/columns)*(cardH+gap),rank=ranked.find(t=>t.id===team.id).rank,
   winner=result.complete&&rank===1,lead=rank===1&&!result.complete&&state.history.length>0;
  rr(ctx,x,y,cardW,cardH,Math.min(12,cardH*.14),'#fbf1dc',winner?'#e7bd57':lead?'#c8ab72':'#9e875e');
  const brandSize=Math.min(cardH*.73,cardW*.31),bx=x+cardH*.095,by=y+(cardH-brandSize)/2;
  rr(ctx,bx,by,brandSize,brandSize,brandSize*.14,team.color);drawBrand(ctx,team.brand,bx+brandSize*.06,by+brandSize*.06,brandSize*.88,team.ink);
  const tx=bx+brandSize+cardH*.085,usable=x+cardW-tx-cardH*.08,h=Math.min(cardH*.18,cardW*.09,17);
  txt(ctx,fitText(ctx,team.label,usable,h),tx,y+cardH*.21,h,'#5b4b33',700);
  const pts=state.totals[team.id],pointsFont=Math.min(cardH*.42,cardW*.145,42);
  txt(ctx,fitText(ctx,String(pts),usable,pointsFont),tx,y+cardH*.52,pointsFont,'#35291d',700);
  const value=pending?.[team.id];const sub=winner?(result.tie?'TIED FIRST':'WINNER'):value>0?'+'+value+' pending':state.history.length?'Rank '+rank:'POINTS';
  txt(ctx,fitText(ctx,sub,usable,Math.min(h,13)),tx,y+cardH*.83,Math.min(h,13),'#79664a',600);
 });
}
// Standalone emblem plate for the upcoming 3D trophy. The same mark is used on HUD and award.
export function drawAwardPlate(ctx,x,y,w,h,identity){
 rr(ctx,x,y,w,h,Math.min(w,h)*.13,'#dcc077','#8d682f');rr(ctx,x+5,y+5,w-10,h-10,Math.min(w,h)*.09,'#ecd69a','#b29853');
 if(!identity){txt(ctx,'No sole winner',x+w/2,y+h/2,Math.min(w*.07,h*.16),'#6a5030',700,'center');return;}
 const size=Math.min(w*.34,h*.63);drawBrand(ctx,identity.brand,x+w/2-size/2,y+h*.04,size,'#50391e');txt(ctx,fitText(ctx,identity.label,w*.8,Math.min(w*.09,h*.17)),x+w/2,y+h*.79,Math.min(w*.09,h*.17),'#50391e',700,'center');
}
