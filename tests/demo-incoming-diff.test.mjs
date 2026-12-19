import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyIncomingDiff } from '../tools/demo-sprint/verify-incoming-diff.mjs';

const baseSHA='a'.repeat(40), candidateSHA='b'.repeat(40);
const allowed='docs/ranch-districts.md';
const proof={baseSHA,candidateSHA,allowedPaths:[allowed]};
function gitWith(paths,ancestor=true) {
 return args=>{
  if(args[0]==='cat-file')return 'commit\n';
  if(args[0]==='merge-base'){
   if(!ancestor)throw Object.assign(new Error('not ancestor'),{status:1});
   return '';
  }
  assert.deepEqual(args,['diff','--no-ext-diff','--no-renames','--name-only','-z',baseSHA,candidateSHA,'--']);
  return paths.map(path=>path+'\0').join('');
 };
}
test('accepts a pinned descendant with only nominated paths',()=>{
 assert.deepEqual(verifyIncomingDiff(proof,{git:gitWith([allowed])}),
  {ok:true,reason:null,changed:[allowed],outside:[]});
});
test('blocks the whole handoff when its committed diff includes unapproved paths',()=>{
 const outside='dist/field-games/ferry.js';
 const result=verifyIncomingDiff(proof,{git:gitWith([allowed,outside])});
 assert.equal(result.ok,false);
 assert.deepEqual(result.outside,[outside]);
});
test('blocks stale ancestry, missing diffs, bad paths and unpinned refs',()=>{
 assert.match(verifyIncomingDiff(proof,{git:gitWith([allowed],false)}).reason,/not an ancestor/);
 assert.match(verifyIncomingDiff(proof,{git:gitWith([])}).reason,/no committed changes/);
 const never=()=>assert.fail('Do not call Git with invalid inputs');
 assert.equal(verifyIncomingDiff({...proof,candidateSHA:'HEAD'},{git:never}).ok,false);
 assert.equal(verifyIncomingDiff({...proof,allowedPaths:['docs/../rules.js']},{git:never}).ok,false);
});
