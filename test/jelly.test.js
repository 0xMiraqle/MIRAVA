import test from 'node:test';
import assert from 'node:assert/strict';
import { Jelly, frequency, REACH, SQUASH } from '../src/jelly.js';

function measure(firmness) {
  const j = new Jelly({ firmness, wobble: 40 }); // almost no damping
  j.x = 20;
  const dt = 0.001, hits = [];
  let prev = j.x;
  for (let t = 0; t < 8; t += dt) {
    j.step(dt);
    if (prev < 0 && j.x >= 0) hits.push(t);
    prev = j.x;
  }
  return (hits.length - 1) / (hits.at(-1) - hits[0]);
}

test('it swings at the frequency the formula promises', () => {
  assert.equal(frequency().toFixed(2), '1.55');
  for (const f of [0.4, 1, 2.5]) assert.ok(Math.abs(measure(f) - frequency({ firmness: f })) < 0.02, `firmness ${f}`);
});

test('a poke moves it and it settles back', () => {
  const j = new Jelly();
  j.poke(1, 1);
  j.update(0.1);
  assert.ok(Math.hypot(j.x, j.y) > 5);
  for (let i = 0; i < 900; i++) j.update(1 / 60);
  assert.ok(Math.hypot(j.x, j.y) < 0.05 && Math.abs(j.q) < 0.001);
});

test('it never leaves its limits', () => {
  const j = new Jelly({ firmness: 0.4, wobble: 2.5 });
  for (let i = 0; i < 300; i++) {
    j.shake(i % 2 ? 4000 : -4000, 3000);
    j.update(0.05);
    assert.ok(Math.hypot(j.x, j.y) <= REACH + 1e-6 && Math.abs(j.q) <= SQUASH);
  }
});

test('a zero, negative or NaN frame time changes nothing', () => {
  const j = new Jelly();
  j.poke(1, 0);
  const before = JSON.stringify(j);
  for (const dt of [0, -1, NaN]) j.update(dt);
  assert.equal(JSON.stringify(j), before);
});
