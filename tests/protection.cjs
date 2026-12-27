// Run the real checker against in-memory changes without touching the working tree.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
function check(target, ...args) {
  const process = { argv: ['node', 'check-modules.cjs', ...args] };
  const files = {
    ...fs,
    readFileSync(file, encoding) {
      const source = fs.readFileSync(file, encoding);
      return file === target ? source + '\n' : source;
    },
    writeFileSync() { throw Error('Unexpected write'); }
  };
  vm.runInNewContext(fs.readFileSync('check-modules.cjs','utf8'), {
    process, console: { log() {} },
    require: id => id === 'node:fs' ? files : require(id)
  });
  return process.exitCode ?? 0;
}
const placement = 'modules/scene/composition/placement.js';
assert.equal(check('layout/layout.css','--allow=layout'),0);
assert.equal(check('modules/scene/motion/characters.js','--allow=layout'),1);
assert.equal(check(placement,'--allow=layout'),1);
assert.equal(check(placement,'--allow=scene/composition'),1);
assert.equal(check(placement,'--allow=scene/composition','--unlock=scene/composition'),0);
console.log('Layout scope and composition lock verified.');
