const test = require('node:test');
const assert = require('node:assert/strict');
const { sample } = require('../experience/studio-path.js');
test('both camera routes begin outside and cross the actual doorway', () => {
  for (const mobile of [false, true]) {
    assert.ok(sample(0, mobile).position[2] > 8);
    assert.ok(sample(1, mobile).position[2] < 8);
    assert.equal(sample(1, mobile).inside, true);
    assert.equal(sample(0, mobile).inside, false);
  }
});
test('doors are fully open before either route crosses the entrance', () => {
  for (const mobile of [false, true]) for (let step = 0; step <= 100; step++) {
    const pose = sample(step / 100, mobile);
    if (pose.position[2] <= 8) assert.equal(pose.door, 1);
  }
});
test('the continuous camera path is reversible, bounded and monotonic', () => {
  for (const mobile of [false, true]) {
    let previous = sample(0, mobile);
    for (let step = 1; step <= 1000; step++) {
      const current = sample(step / 1000, mobile);
      assert.ok(current.position[2] <= previous.position[2]);
      assert.ok(Math.abs(current.position[2] - previous.position[2]) < .15);
      assert.deepEqual(current, sample(step / 1000, mobile));
      previous = current;
    }
    assert.deepEqual(sample(-1, mobile), sample(0, mobile));
    assert.deepEqual(sample(2, mobile), sample(1, mobile));
  }
});
