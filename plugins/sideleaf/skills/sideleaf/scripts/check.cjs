#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

function localBrowser(project) {
  let chromium;
  try { ({chromium} = require(require.resolve('playwright',{paths:[project,process.cwd()]}))); }
  catch { throw Error('Playwright unavailable. Use a project with Playwright or the Codex browser.'); }
  const candidates = [process.env.CHROME_PATH, chromium.executablePath(),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/chromium','/usr/bin/google-chrome'];
  const executablePath = candidates.find(p=>p && fs.existsSync(p));
  if (!executablePath) throw Error('Set CHROME_PATH to a Chromium executable.');
  return chromium.launch({headless:true,executablePath});
}

async function main() {
  const [input, dir, ...sizes] = process.argv.slice(2);
  const usage = 'Usage: node check.cjs FILE.html SCRATCH_DIR [WIDTH ...]';
  if (input==='--help') return console.log(usage);
  const widths = sizes.length ? sizes.map(Number) : [390,768,1280];
  if (!input || !dir || widths.some(n=>!Number.isInteger(n)||n<240||n>4096)) throw Error(usage);
  const file = fs.realpathSync(input);
  if (!/\.html?$/i.test(file) || !fs.statSync(file).isFile()) throw Error(usage);
  const url = pathToFileURL(file).href;
  fs.mkdirSync(dir,{recursive:true});
  for (const name of ['report.json',...widths.map(n=>n+'.png')]) {
    if (fs.existsSync(path.join(dir,name))) throw Error('Use a fresh scratch directory.');
  }
  const browser = await localBrowser(path.dirname(file));
  const results = [];
  try {
    for (const width of widths) {
      const errors = new Set();
      const context = await browser.newContext({viewport:{width,height:width<600?844:900},
        offline:true,serviceWorkers:'block',reducedMotion:'reduce'});
      try {
        const page = await context.newPage();
        page.on('pageerror',e=>errors.add(e.message));
        page.on('console',msg=>{ if(msg.type()==='error') errors.add(msg.text().slice(0,300)); });
        page.on('request',r=>{
          if(!/^(data|blob|about):/.test(r.url()) && r.url().split('#')[0]!==url)
            errors.add('External dependency: '+r.url().split(/[?#]/)[0].slice(0,240));
        });
        await page.goto(url,{waitUntil:'load',timeout:15000});
        await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));});
        const stats = await page.evaluate(()=>{
          const doc=document.documentElement;
          return {
            title:document.title,lang:doc.lang,height:doc.scrollHeight,
            overflow:Math.max(0,doc.scrollWidth-doc.clientWidth),
            loadMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
            empty:!document.body.innerText.trim() && !document.querySelector('canvas,svg,img,video'),
            brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length,
            unnamed:[...document.querySelectorAll('button,input:not([type="hidden"]),select,textarea,[role=button]')]
              .filter(e=>e.getClientRects().length && !(e.labels?.length||e.getAttribute('aria-label')||
                e.getAttribute('aria-labelledby')||e.title||e.innerText?.trim()||
                e.matches('input[type=submit],input[type=reset],input[type=button][value]')||e.querySelector('img[alt],svg title')))
              .map(e=>e.id||e.tagName)
          };
        });
        if(!stats.title.trim()||!stats.lang) errors.add('Missing page title or language');
        if(stats.empty) errors.add('No visible content detected');
        if(stats.overflow>1) errors.add('Horizontal page overflow');
        if(stats.brokenImages) errors.add('Broken image');
        if(stats.unnamed.length) errors.add('Check accessible control names');
        await page.screenshot({path:path.join(dir,width+'.png'),fullPage:true,animations:'disabled',timeout:15000});
        results.push({width,...stats,errors:[...errors]});
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
  const report = JSON.stringify({bytes:fs.statSync(file).size,results},null,2);
  fs.writeFileSync(path.join(dir,'report.json'),report+'\n');
  console.log(report);
  if(results.some(result=>result.errors.length)) process.exitCode=1;
}
if (require.main===module) main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={localBrowser};
