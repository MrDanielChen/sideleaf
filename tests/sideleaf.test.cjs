const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const plugin = 'plugins/sideleaf';
const skill = plugin+'/skills/sideleaf';

test('marketplace, plugin and skill agree', () => {
  const market=JSON.parse(read('.agents/plugins/marketplace.json'));
  const item=market.plugins.find(p=>p.name==='sideleaf');
  assert.equal(market.name,'sideleaf-tools');
  assert.equal(item.source.path,'./'+plugin);
  const manifest=JSON.parse(read(plugin+'/.codex-plugin/plugin.json'));
  assert.equal(item.name,manifest.name);
  assert.equal(manifest.skills,'./skills/');
  assert.match(read(plugin+'/'+manifest.interface.logo),/<svg/);
  assert.match(read(skill+'/SKILL.md'),/^---\nname: sideleaf\n/);
  assert.match(read('AGENTS.md'),/plugins\/sideleaf\/skills\/sideleaf\/SKILL.md/);
});

test('both optional helpers support dependency-free help', () => {
  for (const name of ['bundle','check']) {
    const file=path.join(root,skill,'scripts',name+'.cjs');
    assert.match(execFileSync(process.execPath,[file,'--help'],{encoding:'utf8'}),/Usage:/);
  }
});

test('the offline pendulum responds to input and starts paused for reduced motion', () => {
  const html=read('examples/pendulum.html');
  assert.doesNotMatch(html,/(?:src|href)\s*=\s*["'](?:https?:|\/\/)|\bfetch\s*\(/i);
  const elements=Object.create(null);
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g)){
    elements[id]={
      listeners:{}, attrs:{},
      setAttribute(k,v){this.attrs[k]=String(v)},
      toggleAttribute(k,v){this.attrs[k]=v},
      addEventListener(k,f){this.listeners[k]=f}
    };
  }
  elements.length.value='100';
  const doc={getElementById:id=>elements[id],addEventListener(){}};
  let scheduled=0;
  const js=html.match(/<script>([\s\S]+?)<\/script>/)[1];
  vm.runInNewContext(js,{
    document:doc, matchMedia:()=>({matches:true,addEventListener(){}}),
    cancelAnimationFrame(){}, requestAnimationFrame(){return ++scheduled}
  },{timeout:2000});
  assert.equal(scheduled,0);
  assert.equal(elements.action.textContent,'Play');
  for (const [length,expected] of [[25,'1.00 s'],[100,'2.01 s'],[150,'2.46 s']]){
    elements.length.value=String(length);
    elements.length.listeners.input();
    assert.equal(elements.period.textContent,expected);
    assert.ok(elements.cycle.attrs.d.length>50);
  }
  elements.toggle.listeners.click();
  assert.equal(elements.action.textContent,'Pause');
  assert.equal(scheduled,1);
});
