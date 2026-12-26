import test from 'node:test';
import assert from 'node:assert/strict';
import { Flower, species } from '../src/lib/index.js';

const positions = (f) => f.geometry.getAttribute('position').array;

for (const name of species) {
  test(`${name}: valid at every stage, same size, repeatable`, () => {
    const f = new Flower({ species: name, seed: 3, bloom: 0 });
    const count = positions(f).length;
    for (const bloom of [0, 0.5, 1]) {
      f.bloom = bloom;
      assert.equal(positions(f).length, count, 'vertex count must not depend on bloom');
      for (const key of ['position', 'normal', 'color', 'part']) {
        assert.ok(f.geometry.getAttribute(key).array.every(Number.isFinite), `${key} has NaN at ${bloom}`);
      }
      assert.ok(f.geometry.getAttribute('color').array.every((c) => c >= 0 && c <= 1.2), 'colour out of range');
      const { min, max } = f.geometry.boundingBox;
      assert.ok(min.y > -0.35 && max.y < 2.3 && max.x - min.x < 2.6, `odd size at ${bloom}`);
    }
    assert.ok(count / 3 < 200000, `too heavy: ${count / 3} vertices`);
    const same = new Flower({ species: name, seed: 3 });
    assert.deepEqual(positions(same), positions(f));
    assert.notDeepEqual(positions(new Flower({ species: name, seed: 4 })), positions(f));
    const start = performance.now();
    for (let i = 0; i < 5; i++) f.bloom = i / 5;
    console.log(`${name}: ${count / 3} vertices, ${((performance.now() - start) / 5).toFixed(1)} ms per rebuild`);
  });
}

test('grow opens from 0 to the target', () => {
  const f = new Flower({ species: 'tulip' });
  f.grow(1);
  assert.equal(f.bloom, 0);
  for (let i = 0; i < 12; i++) f.update(0.1);
  assert.equal(f.bloom, 1);
});

test('unknown species is refused', () => {
  assert.throws(() => new Flower({ species: 'nope' }), /Unknown species/);
});
