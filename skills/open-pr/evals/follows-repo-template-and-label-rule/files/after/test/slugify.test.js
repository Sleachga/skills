import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/slugify.js';

test('lowercases and joins words with dashes', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});

test('collapses runs of punctuation into one dash', () => {
  assert.equal(slugify('a  --  b'), 'a-b');
});

test('drops a trailing dash left by closing punctuation', () => {
  assert.equal(slugify('Hello, World!'), 'hello-world');
});

test('drops a leading dash left by opening punctuation', () => {
  assert.equal(slugify('¡Hola!'), 'hola');
});
