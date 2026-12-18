// Run from any directory with Node: node dist/art-prototype/audio/export-wav.mjs
// Regenerates the deterministic default WAV bank beside this script.
import {AUDIO_CUES,AUDIO_RATE,renderCue,wavBytes} from './audio.js';
import {mkdir,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url),dir=new URL('wav/',root);await mkdir(dir,{recursive:true});
const manifest={format:'PCM signed 16-bit mono WAV',sampleRate:AUDIO_RATE,license:'Original procedurally generated audio for Hillbilly Hoedown',cues:{}};
for(const [id,meta] of Object.entries(AUDIO_CUES)){
 const q=renderCue(id,{seed:1});let peak=0;for(const v of q.pcm)peak=Math.max(peak,Math.abs(v));const file='wav/'+id+'.wav';
 await writeFile(new URL(file,root),wavBytes(q.pcm,q.rate));manifest.cues[id]={...meta,file,samples:q.pcm.length,peak:Number(peak.toFixed(4))};
}
await writeFile(new URL('manifest.json',root),JSON.stringify(manifest,null,2));console.log('Exported '+Object.keys(AUDIO_CUES).length+' WAV cues.');
