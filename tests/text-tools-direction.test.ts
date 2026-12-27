import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { detectTextDirection } from '../src/index.js';
describe('detectTextDirection', () => {
  it('uses the first strong character', () => {
    assert.equal(detectTextDirection('مرحبًا بالعالم').direction, 'rtl');
    assert.equal(detectTextDirection('Hello world').direction, 'ltr');
    assert.equal(detectTextDirection('123 مرحبًا').direction, 'rtl');
    assert.equal(detectTextDirection('{{name}} مرحبًا بك').direction, 'rtl');
    assert.equal(detectTextDirection('שלום').direction, 'rtl');
  });
  it('reports neutral for numbers/punctuation and counts letters', () => {
    assert.deepEqual(detectTextDirection('+20 100'),
      { direction: 'neutral', rtlLetters: 0, ltrLetters: 0 });
    const mixed = detectTextDirection('مرحبا Hi');
    assert.equal(mixed.direction, 'rtl');
    assert.ok(mixed.rtlLetters >= 5 && mixed.ltrLetters === 2);
  });
});
