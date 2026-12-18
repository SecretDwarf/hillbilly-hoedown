import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roundPresentation,roundArtSnapshot,ROUND_ART_STATES} from '../dist/art-prototype/interface/round-presentation.mjs';
import {TEAM_IDS,teamIdentity,createScoreboard,commitScoreRound,matchResult} from '../dist/art-prototype/scoreboard/scoreboard.js';
import {createInterfaceDemo,stepInterface} from '../dist/art-prototype/interface/interface.js';

test('ready, countdown and go are pure cues from caller-provided state',()=>{
 assert.equal(roundPresentation({phase:'ready'}).kind,'ready');
 for(const n of [3,2,1])assert.deepEqual(roundPresentation({phase:'countdown',countdown:n}).title,String(n));
 for(const n of [-1,0,4,.2,NaN,'3'])assert.equal(roundPresentation({phase:'countdown',countdown:n}),null);
 assert.equal(roundPresentation({phase:'go'}).kind,'go');
 assert.equal(roundPresentation({phase:'paused'}),null);
 assert.equal(roundPresentation({phase:'ready',paused:true}),null);
 assert.equal(roundPresentation(null),null);
});
test('final-seconds warning contains no duplicate timer and expiry is explicit',()=>{
 for(const remaining of [10,8,1,.01])assert.equal(roundPresentation({phase:'playing',remaining}).kind,'warning');
 for(const remaining of [11,0,-1,NaN,Infinity,undefined])assert.equal(roundPresentation({phase:'playing',remaining}),null);
 assert.equal(roundPresentation({phase:'playing',remaining:8}).title,'Final seconds');
 assert.equal(roundPresentation({phase:'ended',endReason:'time'}).kind,'time-up');
 assert.equal(roundPresentation({phase:'ended',endReason:'objective'}).kind,'complete');
});
test('winner cue reuses finalized scoreboard identities without exposing score or inventing a winner',()=>{
 const red=teamIdentity('red',{label:'Red Barn',brand:'spur-y'}),blue=teamIdentity('blue',{brand:'bar-r'});
 const state=createScoreboard({teams:[red,blue],rounds:1});
 assert.equal(roundPresentation({phase:'results',publicResult:matchResult(state)}).kind,'complete');
 const result=matchResult(commitScoreRound(state,{red:2,blue:1}));
 const cue=roundPresentation({phase:'results',publicResult:result});
 assert.equal(cue.kind,'winner');assert.deepEqual(cue.winner,red);assert.equal(cue.title,'Red Barn wins!');
 assert.ok(!('points' in cue.winner));
 const tie=roundPresentation({phase:'results',publicResult:matchResult(commitScoreRound(state,{red:1,blue:1}))});
 assert.equal(tie.kind,'tie');assert.ok(!('winner' in tie));
 for(const invalid of [{complete:false,winners:[red]},{complete:true,winners:[]},{complete:true,winners:[red,red]},{complete:true,winners:[{id:'red'}]}]){
  assert.equal(roundPresentation({phase:'results',publicResult:invalid}).kind,'complete');
 }
});
test('all review states and four team victory samples are available without changing a demo round',()=>{
 const states=ROUND_ART_STATES.map(key=>roundPresentation(roundArtSnapshot(key)));
 assert.equal(states.length,11);assert.equal(states.filter(v=>v===null).length,1);
 for(const team of TEAM_IDS)assert.equal(roundPresentation(roundArtSnapshot('winner',team)).winner.id,team);
 assert.throws(()=>roundArtSnapshot('bad'),RangeError);
 const demo=createInterfaceDemo(),copy=structuredClone(demo);
 for(const state of ROUND_ART_STATES)roundPresentation(roundArtSnapshot(state));
 assert.deepEqual(demo,copy);
 assert.equal(stepInterface(demo,{dt:1}).remaining,demo.remaining-1);
});
test('the existing art interface includes one cue layer, one existing HUD, and no extra live clock',()=>{
 const html=readFileSync(new URL('../dist/art-prototype/interface/index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../dist/art-prototype/interface/round-presentation.css',import.meta.url),'utf8');
 assert.equal((html.match(/id="round-cue"/g)||[]).length,1);
 assert.equal((html.match(/id="hud"/g)||[]).length,1);
 assert.match(html,/trophyMesh\(\{identity\}\)/);
 assert.match(html,/roundPresentation\(roundArtSnapshot/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/orientation:landscape/);
 assert.doesNotMatch(html,/setInterval\(/);
});
