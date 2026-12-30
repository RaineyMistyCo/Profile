// Run from Profile/ with node tests/atlas.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const world = {};
vm.runInNewContext(fs.readFileSync('modules/atlas/pages.js', 'utf8'), {window:{ProfileWorld:world}});
const pages = world.atlasPages;
const regions = pages.home.entries;
assert.deepEqual([...regions], ['academy', 'workshop', 'room', 'resume', 'ocean', 'port']);
const topics = regions.flatMap(id => pages[id].entries);
assert.equal(new Set(topics).size, 21);
const reachable = new Set(['home']);
for (const id of reachable) {
  const page = pages[id];
  assert.ok(page, id);
  const path = new Set();
  for (let at = id; at !== 'home'; at = pages[at].parent) {
    assert.ok(pages[at] && !path.has(at), 'Invalid exit from ' + id);
    path.add(at);
  }
  for (const to of [...page.entries, ...page.links]) reachable.add(Array.isArray(to) ? to[0] : to);
}
assert.equal(reachable.size, Object.keys(pages).length);
for (const id of ['draft','bookplate','letter']) {
  for (const end of pages[id].entries) {
    assert.ok([...pages[end].entries, ...pages[end].links].includes(id), end + ' → ' + id);
  }
}
for (const id of ['experience-1','experience-2','experience-3']) {
  assert.ok(pages.documents.entries.includes(id) && pages.experience.entries.includes(id));
  assert.equal(pages[id].article,id);
}
console.log(reachable.size + ' atlas destinations verified');
