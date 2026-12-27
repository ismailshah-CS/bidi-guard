import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { normalizeArabicText } from '../src/index.js';
describe('normalizeArabicText', () => {
  it('strips diacritics/tatweel and folds alef forms by default', () => {
    assert.equal(normalizeArabicText('ٱلسَّلَامُ عَلَيْكُم'), 'السلام عليكم');
    assert.equal(normalizeArabicText('مرحبــــا'), 'مرحبا');
    assert.equal(normalizeArabicText('أإآا'), 'اااا');
  });
  it('keeps ى/ة unless asked, and can disable each fold', () => {
    assert.equal(normalizeArabicText('مدرسة كبرى'), 'مدرسة كبرى');
    assert.equal(normalizeArabicText('مدرسة كبرى', { yaAndTaMarbuta: true }), 'مدرسه كبري');
    assert.equal(normalizeArabicText('أهلا', { alefForms: false }), 'أهلا');
    assert.equal(normalizeArabicText('hello', {}), 'hello');
  });
});
