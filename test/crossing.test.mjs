import test from 'node:test';
import assert from 'node:assert/strict';
import { crossed } from '../src/crossing.js';
const p = (x, y, z) => ({ x, y, z });

test('walking in through the door', () => assert.equal(crossed(p(0, 1.6, 0.1), p(0, 1.6, -0.1)), 1));
test('walking back out', () => assert.equal(crossed(p(0.2, 1.6, -0.1), p(0.2, 1.6, 0.1)), -1));
test('standing in front changes nothing', () => assert.equal(crossed(p(0, 1.6, 1), p(0, 1.6, 0.5)), 0));
test('walking around the frame is not entering', () => assert.equal(crossed(p(1.2, 1.6, 0.1), p(1.2, 1.6, -0.1)), 0));
test('a diagonal step is judged where it meets the door', () => {
  assert.equal(crossed(p(0.9, 1.6, 0.1), p(-0.3, 1.6, -0.1)), 1);
  assert.equal(crossed(p(1.5, 1.6, 0.1), p(0.3, 1.6, -0.1)), 0);
});
