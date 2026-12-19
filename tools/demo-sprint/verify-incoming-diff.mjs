import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const fullSHA = /^[a-f0-9]{40}$/;
const normalPath = value => typeof value === 'string' &&
  !(/[\\:\u0000-\u001f]/.test(value)) &&
  value.split('/').every(piece=>piece && piece !== '.' && piece !== '..');

export function verifyIncomingDiff({baseSHA, candidateSHA, allowedPaths}, {
  cwd = process.cwd(),
  git = args => execFileSync('git',['--no-replace-objects',...args],{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']})
} = {}) {
  function stop(reason){return {ok:false,reason,changed:[],outside:[]};}
  if (typeof baseSHA!=='string'||typeof candidateSHA!=='string'||!fullSHA.test(baseSHA)||!fullSHA.test(candidateSHA)) {
    return stop('Pin full base and candidate commit SHAs.');
  }
  if (!Array.isArray(allowedPaths)||!allowedPaths.length||!allowedPaths.every(normalPath)) {
    return stop('Supply exact canonical repository paths for the handoff.');
  }
  try {
    if (git(['cat-file','-t',baseSHA]).trim()!=='commit'||git(['cat-file','-t',candidateSHA]).trim()!=='commit') {
      return stop('Both SHAs must name commit objects.');
    }
    git(['merge-base','--is-ancestor',baseSHA,candidateSHA]);
    const changed=git(['diff','--no-ext-diff','--no-renames','--name-only','-z',baseSHA,candidateSHA,'--']).split('\0').filter(Boolean);
    if (!changed.length) return stop('Candidate has no committed changes from its declared base.');
    const allowed=new Set(allowedPaths),outside=changed.filter(path=>!allowed.has(path));
    return {ok:outside.length===0,reason:outside.length?'Unapproved changed paths block integration.':null,changed,outside};
  } catch (error) {
    return stop(error.status===1?'Declared base is not an ancestor of the candidate.':'Git could not verify the selected commits.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , baseSHA, candidateSHA, ...allowedPaths] = process.argv;
  const result=verifyIncomingDiff({baseSHA,candidateSHA,allowedPaths});
  console.log(JSON.stringify(result));
  if(!result.ok)process.exitCode=1;
}
