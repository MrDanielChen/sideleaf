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

const usage = 'Usage: node check.cjs FILE.html SCRATCH_DIR [WIDTH|WIDTHxHEIGHT ...] [--dark]\n' +
  'Use 240–4096 pixels per dimension. Explicit heights also save the first viewport.';

function viewports(sizes) {
  const names = new Set();
  return (sizes.length ? sizes : ['390','768','1280']).map(size => {
    if (!/^\d+(?:x\d+)?$/.test(size)) throw Error(usage);
    const [width,height] = size.split('x').map(Number);
    const name = height === undefined ? String(width) : width+'x'+height;
    if (names.has(name) || width<240 || width>4096 || height<240 || height>4096) throw Error(usage);
    names.add(name);
    const files = [name+'.png'];
    if (height !== undefined) files.push(name+'-viewport.png');
    return {width, height:height ?? (width<600 ? 844 : 900), files};
  });
}

async function main() {
  const [input, dir, ...options] = process.argv.slice(2);
  if (input==='--help') return console.log(usage);
  if (!input || !dir) throw Error(usage);
  const colorScheme = options.includes('--dark') ? 'dark' : 'light';
  const views = viewports(options.filter(s=>s!=='--dark'));
  const file = fs.realpathSync(input);
  if (!/\.html?$/i.test(file) || !fs.statSync(file).isFile()) throw Error(usage);
  const url = pathToFileURL(file).href;
  const memoryURL = 'https://sideleaf.invalid/index.html';
  let source = 'file';
  fs.mkdirSync(dir,{recursive:true});
  for (const name of ['report.json',...views.flatMap(v=>v.files)]) {
    if (fs.existsSync(path.join(dir,name))) throw Error('Use a fresh scratch directory.');
  }
  const browser = await localBrowser(path.dirname(file));
  const results = [];
  try {
    for (const {width,height,files} of views) {
      const errors = new Set();
      const context = await browser.newContext({viewport:{width,height},colorScheme,
        offline:true,serviceWorkers:'block',reducedMotion:'reduce'});
      try {
        const page = await context.newPage();
        page.on('pageerror',e=>errors.add(e.message));
        page.on('console',msg=>{ if(msg.type()==='error') errors.add(msg.text().slice(0,300)); });
        page.on('request',r=>{
          const documentURL = source==='file' ? url : memoryURL;
          if(!/^(data|blob|about):/.test(r.url()) && r.url().split('#')[0]!==documentURL)
            errors.add('External dependency: '+r.url().split(/[?#]/)[0].slice(0,240));
        });
        const navigation = {waitUntil:'load',timeout:15000};
        if (source==='file') {
          try { await page.goto(url,navigation); }
          catch (error) {
            if (!error.message.includes('net::ERR_BLOCKED_BY_ADMINISTRATOR')) throw error;
            source = 'memory';
          }
        }
        if (source==='memory') {
          // Managed browsers can disable file: navigation. Serve only the supplied
          // HTML in memory. Relative resources still resolve and fail offline.
          const body = fs.readFileSync(file);
          await page.route(memoryURL,route=>route.fulfill({contentType:'text/html; charset=utf-8',body}));
          await page.goto(memoryURL,navigation);
        }
        await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));});
        const stats = await page.evaluate(()=>{
          const doc=document.documentElement;
          const brokenLinks = [...document.links].map(a=>a.getAttribute('href'))
            .filter(href=>href?.startsWith('#')).filter(href=>{
              let id = href.slice(1).split(':~:')[0];
              try { id=decodeURIComponent(id); } catch { /* A literal percent is valid in an id. */ }
              return id && id.toLowerCase()!=='top' && !document.getElementById(id) &&
                ![...document.anchors].some(a=>a.name===id);
            });
          return {
            title:document.title,lang:doc.lang,height:doc.scrollHeight,
            brokenLinks,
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
        if(stats.brokenLinks.length) errors.add('Missing jump link target');
        if(stats.unnamed.length) errors.add('Check accessible control names');
        const screenshot = {animations:'disabled',timeout:15000};
        if (files[1]) await page.screenshot({...screenshot,path:path.join(dir,files[1])});
        await page.screenshot({...screenshot,path:path.join(dir,files[0]),fullPage:true});
        results.push({width,viewportHeight:height,colorScheme,source,files,...stats,errors:[...errors]});
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
  const report = JSON.stringify({bytes:fs.statSync(file).size,results},null,2);
  fs.writeFileSync(path.join(dir,'report.json'),report+'\n');
  console.log(report);
  if(results.some(result=>result.errors.length)) process.exitCode=1;
}
if (require.main===module) main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={localBrowser,viewports};
