// Optional. Run with node --test tests/browser.cjs where Playwright and Chromium are available.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
const checker = path.join(root,'plugins/sideleaf/skills/sideleaf/scripts/check.cjs');
const {localBrowser} = require(checker);

test('the checker captures the viewport and flags a broken section link offline', t => {
  const scratch = fs.mkdtempSync(path.join(root,'.sideleaf-test-'));
  t.after(()=>fs.rmSync(scratch,{recursive:true,force:true}));
  const input = path.join(scratch,'links.html');
  fs.writeFileSync(input, `<!doctype html><html lang="en"><title>Links</title>
    <body style="min-height:900px">
    <a href="#top">Start</a><a href="#caf%C3%A9">Café</a><h2 id="café">Café</h2>
    <a href="#missing">Missing</a>
    <script>if (!matchMedia('(prefers-color-scheme: dark)').matches) throw Error('Expected dark mode')</script>`);
  const run = () => spawnSync(process.execPath,[checker,input,scratch,'390x560','--dark'],{encoding:'utf8'});
  const result = run();
  assert.equal(result.status,1);
  assert.ok(result.stdout,result.stderr);
  const [report] = JSON.parse(result.stdout).results;
  assert.deepEqual(report.brokenLinks,['#missing']);
  assert.deepEqual(report.errors,['Missing jump link target']);
  const height = file => fs.readFileSync(path.join(scratch,file)).readUInt32BE(20);
  assert.equal(height('390x560-viewport.png'),560);
  assert.ok(height('390x560.png')>=900);
  assert.match(run().stderr,/fresh scratch directory/);
});

test('printing works offline with the keyboard, full-row clicks and a narrow viewport', async t => {
  const browser = await localBrowser(root);
  t.after(()=>browser.close());
  const page = await browser.newPage({
    viewport:{width:1024,height:600},offline:true,reducedMotion:'reduce',serviceWorkers:'block'
  });
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>errors.push(request.url()));
  await page.setContent(fs.readFileSync(path.join(root,'examples/printing.html'),'utf8'));
  // Measure actual ink coverage independently of the screen calculation.
  const coverage = await page.locator('.scale canvas').evaluateAll(squares => squares.map(el => {
    const rgba = el.getContext('2d').getImageData(0,0,el.width,el.height).data;
    let ink = 0;
    for (let i=1; i<rgba.length; i+=4) if (rgba[i]<128) ink++;
    return Math.round(100*ink/(el.width*el.height));
  }));
  assert.deepEqual(coverage,[25,50,75,100]);
  const proof = page.getByRole('img');
  const snapshot = () => proof.evaluate(el=>el.toDataURL());
  const initial = await snapshot();
  const yellow = page.getByRole('checkbox',{name:'Yellow'});
  const restore = page.getByRole('button',{name:'Restore all inks'});
  assert.ok(await restore.isDisabled());
  await yellow.focus();
  await page.keyboard.press('Space');
  assert.ok(!(await yellow.isChecked()));
  assert.match(await page.getByRole('status').innerText(),/Without yellow/);
  assert.ok(initial !== await snapshot());
  await restore.focus();
  await page.keyboard.press('Enter');
  assert.ok(await yellow.isChecked());
  assert.ok(initial === await snapshot());

  const leaf = page.getByRole('button',{name:'Leaf'});
  await leaf.focus();
  await page.keyboard.press('Enter');
  await page.setViewportSize({width:320,height:640});
  assert.equal(await leaf.getAttribute('aria-pressed'),'true');
  assert.match(await proof.getAttribute('aria-label'),/leaf/);
  await page.getByText('Cyan',{exact:true}).click();
  assert.ok(!(await page.getByRole('checkbox',{name:'Cyan'}).isChecked()));
  assert.match(await page.getByRole('status').innerText(),/Add cyan/);
  await page.addStyleTag({content:'html {font-size:200%}'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(errors,[]);
});
