// Reconstruct the original object registry directly from the pre-refactor Git tree.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const original = file => require('node:child_process').execFileSync('git',['show','42ce4d3:'+file],{encoding:'utf8'}).replaceAll('\r\n','\n');
const read = file => fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
function registry(load) {
  const ctx = {};
  ctx.window = ctx;
  const html = load('index.html');
  for (const [,file] of html.matchAll(/<script defer src="([^"?]+)/g)) {
    if (file.startsWith('assets/vendor') || file === 'app.js') continue;
    vm.runInNewContext(load(file),ctx,{filename:file});
  }
  const {objects,layers,topics,size}=ctx.ProfileWorld;
  return JSON.parse(JSON.stringify({objects,layers,topics,size}));
}
const current=registry(read);
assert.deepEqual(current,registry(original));
assert.equal(new Set(current.objects.map(o=>o.id)).size,52);
assert.equal(Object.keys(current.topics).length,8);
for(const {asset} of current.objects) if(asset) assert(fs.existsSync(asset),asset);
const extract = html => html.match(/<!-- PROFILE_CONTENT_START -->[^]*?<!-- PROFILE_CONTENT_END -->/)[0];
assert.equal(extract(read('index.html')),extract(original('index.html')));
const defs = original('scene/render.js').split('defs.innerHTML = `')[1].split('`;')[0];
const active = ['materials','masks'].map(id=>read('modules/scene/renderer/'+id+'.js').split('`')[1]).join('');
assert.equal(active.trim(),defs.trim());
console.log('52 objects, 5 layers, 8 topics, material definitions, masks and published content match 42ce4d3.');
