#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function main() {
  const [input, output, title, lang = 'en'] = process.argv.slice(2);
  const usage = 'Usage: node bundle.cjs ENTRY OUTPUT.html TITLE [LANG]';
  if (input === '--help') return console.log(usage);
  if (!input || !title || !/\.html?$/i.test(output || '') || !/^[\w-]+$/.test(lang)) throw Error(usage);
  const entry = path.resolve(input), file = path.resolve(output);
  if (!/\.[cm]?[jt]sx?$/i.test(entry) || !fs.statSync(entry).isFile()) throw Error('Expected a JS, JSX, TS or TSX entry');
  let esbuild;
  try { esbuild = require(require.resolve('esbuild', {paths:[path.dirname(entry),process.cwd()]})); }
  catch { throw Error('This build needs esbuild in your project. Plain HTML needs no bundling.'); }
  const extensions = ['png','jpg','jpeg','webp','gif','avif','ico','svg','woff','woff2','ttf','otf'];
  const build = esbuild.buildSync({
    entryPoints:[entry], bundle:true, format:'iife', platform:'browser',
    target:'es2020', minify:true, jsx:'automatic', charset:'utf8', write:false,
    define:{'process.env.NODE_ENV':'"production"'}, legalComments:'inline',
    loader:Object.fromEntries(extensions.map(ext=>['.'+ext,'dataurl'])),
    outfile:file+'.js', logLevel:'silent'
  });
  if (build.warnings.length) throw Error(esbuild.formatMessagesSync(build.warnings,{kind:'warning'}).join('\n'));
  const js = build.outputFiles.find(f=>f.path.endsWith('.js'))?.text;
  const css = build.outputFiles.find(f=>f.path.endsWith('.css'))?.text || '';
  if (!js || build.outputFiles.some(f=>!/\.(js|css)$/.test(f.path))) throw Error('Build produced unexpected assets');
  const safeTitle = title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const html = [
    '<!doctype html>', '<html lang="'+lang+'"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>'+safeTitle+'</title>', '<style>'+css.replace(/<\/style/gi,m=>'<\\/'+m.slice(2))+'</style>',
    '</head><body><div id="root"></div>',
    '<script>'+js.replace(/<\/script/gi,m=>'<\\/'+m.slice(2))+'</script></body></html>', ''
  ].join('\n');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp = file+'.'+process.pid+'.tmp';
  fs.writeFileSync(temp,html,{flag:'wx'});
  fs.renameSync(temp,file);
  console.log(file, Buffer.byteLength(html),'bytes');
}
try { main(); } catch(e) { console.error(e.message); process.exitCode=1; }
