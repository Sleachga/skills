import { test } from 'node:test';
import assert from 'node:assert/strict';
import { feeCents } from '../src/fees.js';

test('fee is 2.5% of the total', () => {
  assert.equal(feeCents(2400), 60);
});

test('fee rounds to the nearest cent', () => {
  assert.equal(feeCents(1999), 50);
});
