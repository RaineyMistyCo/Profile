// Run in Profile/. Only real outgoing edges count. Never rely on browser history or the jump list.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const world = {};
for (const file of ['modules/atlas/pages.js','map/routes.js']) {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), {window:{ProfileWorld:world}});
}
const {ids, districts, exits, tours, path} = world.routes;
const stops = districts.flatMap(d => [...d.stations]);
assert.deepEqual(['home', ...stops].sort(), [...ids].sort());

function inspect(skipped) {
  const left = ids.filter(id => !skipped.has(id));
  const input = Object.fromEntries(left.map(id => [id, 0]));
  const output = { ...input };
  const counts = {};
  for (const id of left) {
    for (const next of exits[id].keys()) {
      if (skipped.has(next)) continue;
      input[next]++;
      output[id]++;
    }
    // Independent breadth-first traversal checks the planner for every ordered pair.
    const distance = new Map([[id, 0]]);
    for (const [a, n] of distance) {
      for (const b of exits[a].keys()) {
        if (!skipped.has(b) && !distance.has(b)) distance.set(b, n + 1);
      }
    }
    for (const dest of left) {
      if (id === dest) continue;
      const steps = path(id, dest, skipped);
      assert.equal(steps[0], id, id + ' cannot reach ' + dest);
      assert.equal(steps.at(-1), dest);
      assert.equal(steps.length - 1, distance.get(dest));
      steps.forEach((s,i) => {
        assert.ok(!skipped.has(s));
        if (i) assert.ok(exits[steps[i-1]].has(s));
      });
      const n = steps.length - 1;
      counts[n] = (counts[n] || 0) + 1;
      assert.ok(n <= 4, steps.join(' → '));
    }
  }
  const minIn = Math.min(...Object.values(input));
  const minOut = Math.min(...Object.values(output));
  assert.ok(minIn >= 3 && minOut >= 3);
  console.log({ nodes:left.length, minIn, minOut, distances:counts });
}
inspect(new Set());
inspect(new Set(['home']));
inspect(new Set(['home', ...districts.map(d=>d.stations[0])]));

for (const { name, stops } of tours) {
  assert.equal(new Set(stops).size, stops.length, name);
  stops.forEach((s,i) => assert.ok(exits[s].has(stops[(i+1)%stops.length]), name));
}
console.log(tours.length + ' closed tours');
