import test from 'node:test';
import assert from 'node:assert/strict';
import {newSong,advance,strike,visibleBeatCue,instrumentNames} from '../dist/porch-band/beat.js';

test('a visible instrument cue opens and closes with the actual strike window',()=>{
 const song=newSong(0,()=>0),first=song.notes[0];
 assert.equal(visibleBeatCue(song,first.at-226),null);
 assert.deepEqual(visibleBeatCue(song,first.at-225),{pad:1,label:'Play 2 - Jug now'});
 assert.equal(strike(song,0,first.at),false);
 assert.equal(visibleBeatCue(song,first.at).pad,1);
 assert.equal(visibleBeatCue(song,first.at+225).pad,1);
 assert.equal(visibleBeatCue(song,first.at+226),null);
 advance(song,first.at+226);
 assert.equal(song.misses,1);
});

test('every beat can be played using only the visual cue',()=>{
 const song=newSong(0,()=>.7);
 for(const note of song.notes){
  const cue=visibleBeatCue(song,note.at);
  assert.match(cue.label,new RegExp(instrumentNames[cue.pad]));
  assert.equal(strike(song,cue.pad,note.at),true);
 }
 assert.equal(visibleBeatCue(song,song.notes.at(-1).at),null);
 assert.equal(song.hits,16);
 assert.equal(song.points,1600);
});
