import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDuration } from '../src/duration.js';

test('seconds only', () => {
  assert.equal(formatDuration(45), '45s');
});

test('minutes and seconds', () => {
  assert.equal(formatDuration(90), '1m 30s');
});

test('whole minutes keep the seconds', () => {
  assert.equal(formatDuration(600), '10m 0s');
});

test('long durations stay in minutes', () => {
  assert.equal(formatDuration(3725), '62m 5s');
});

test('shows hours once there is at least one', () => {
  assert.equal(formatDuration(7325), '2h 2m 5s');
});
