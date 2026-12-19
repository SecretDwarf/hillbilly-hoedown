// Run from a playtest checkout. Supply a folder with playwright-core installed and a Chrome executable.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createRequire } = require('node:module');
const { join, resolve } = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

async function main() {
  const [dependencyFolder, chrome] = process.argv.slice(2);
  if (!dependencyFolder || !chrome) throw Error('Usage: node tools/demo-sprint/verify-starter-walk.cjs <playwright folder> <Chrome path>');
  const { chromium } = createRequire(join(resolve(dependencyFolder),'package.json'))('playwright-core');
  const url = 'http://127.0.0.1:49273/art-prototype/homestead/';
  const server = spawn(process.execPath,['tools/windows-playtest/server.mjs'],{
    env:{...process.env,PORT:'49273'},windowsHide:true,stdio:'ignore',
  });
  let browser;
  try {
    for(let n=0;n<60;n++){
      if(server.exitCode!==null) throw Error('Local test server stopped');
      try{if((await fetch(url)).ok) break;}catch{}
      if(n===59) throw Error('Local test server did not become ready');
      await sleep(100);
    }
    browser=await chromium.launch({executablePath:chrome,
      args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    for(const viewport of [{width:1200,height:800},{width:850,height:475}]){
      const page=await browser.newPage({viewport}),errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url);
      const use=page.locator('#use'),canvas=page.locator('canvas'),heading=page.locator('dialog[open] h2');
      async function cue(label){
        await use.filter({hasText:label}).waitFor({timeout:12000});
      }
      async function walk(key,next){
        await page.keyboard.down(key);
        try {
          await use.waitFor({state:'hidden',timeout:7000});
          await cue(next);
        } finally {await page.keyboard.up(key);}
      }
      async function open(expected){
        await page.keyboard.press('e');
        await heading.waitFor({timeout:5000});
        assert.match(await heading.textContent(),expected);
        await page.getByRole('button',{name:'Close',exact:true}).click();
        await heading.waitFor({state:'hidden'});
      }
      await cue(/^Talk/);await open(/porch/i);
      await walk('d',/^Barn/);await open(/Barn chests/i);
      // Beyond the barn, continue pressing outward: the actual yard boundary
      // stops the actor, the interaction cue drops, and reversing returns inside.
      await page.keyboard.down('d');
      try {
        await use.waitFor({state:'hidden',timeout:7000});
        await sleep(250);
        const edge=await canvas.screenshot({animations:'disabled'});
        await sleep(400);
        assert.equal((await canvas.screenshot({animations:'disabled'})).equals(edge),true);
      } finally {await page.keyboard.up('d');}
      await page.keyboard.down('a');
      try {await cue(/^Barn/);}finally{await page.keyboard.up('a');}
      await walk('a',/^Talk/);await open(/porch/i);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(viewport.width+'x'+viewport.height+': real walk porch -> barn -> west boundary -> porch; both E interactions worked.');
    }
  } finally {
    if(browser)await browser.close();
    server.kill();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
