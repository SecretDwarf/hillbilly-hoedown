import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
for(const [name,html,css] of [
 ['Showcase','dist/art-prototype/showcase/index.html','dist/art-prototype/showcase/showcase.css'],
 ['My Ranch','dist/art-prototype/homestead/index.html','dist/art-prototype/homestead/index.html'],
 ['Shared Ranch','tools/goose-cam-lan/index.html','tools/goose-cam-lan/index.html']
]){
 test(name+' opts into cutout information and reserves every safe-area edge in landscape',()=>{
  assert.match(read(html),/viewport-fit=cover/);
  const layout=read(css);
  assert.match(layout,/orientation:\s*landscape/);
  assert.match(layout,/padding:calc\([^)]*--touch-top\)\) calc\([^)]*--touch-right\)\) calc\([^)]*--touch-bottom\)\) calc\([^)]*--touch-left\)\)/);
  if(name!=='Shared Ranch')assert.match(read(html),/touch-safe-area\.css/);
  const tokens=name==='Shared Ranch'?layout:read('dist/art-prototype/interface/touch-safe-area.css');
  for(const edge of ['top','right','bottom','left'])assert.match(tokens,new RegExp('--touch-'+edge+':\\s*env\\(safe-area-inset-'+edge));
 });
}
