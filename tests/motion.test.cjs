const test = require('node:test');
const assert = require('node:assert/strict');
const motion = require('../experience/motion-core.js');
test('timeline duration is independent of 30, 60 and 120 Hz callback rates', () => {
  for (const hz of [30, 60, 120]) {
    const samples = Array.from({ length: hz * 4 + 1 }, (_, i) => motion.progress(i * 1000 / hz, 0, 3200));
    const firstComplete = samples.findIndex(p => p === 1) * 1000 / hz;
    assert.ok(firstComplete >= 3200 && firstComplete <= 3200 + 1000 / hz);
  }
});
test('progress clamps and reversible easing keeps endpoints', () => {
  assert.equal(motion.progress(-1, 0, 3200), 0);
  assert.equal(motion.progress(5000, 0, 3200), 1);
  assert.equal(motion.ease(0), 0); assert.equal(motion.ease(1), 1);
  assert.equal(motion.ease(.5), .5);
});
test('pointer response after one second is consistent across refresh rates', () => {
  const positions = [30, 60, 120].map(hz => {
    let position = 0;
    for (let i = 0; i < hz; i++) position = motion.follow(position, 9, 1000 / hz);
    return position;
  });
  assert.ok(Math.max(...positions) - Math.min(...positions) < .00001);
});
