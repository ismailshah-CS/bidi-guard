import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { convertDigits } from '../src/index.js';
describe('convertDigits', () => {
  it('converts between all three digit systems', () => {
    assert.equal(convertDigits('السعر 123 جنيه', 'arabic-indic'), 'السعر ١٢٣ جنيه');
    assert.equal(convertDigits('١٢٣ و ۴۵۶ و 789', 'latin'), '123 و 456 و 789');
    assert.equal(convertDigits('0123456789', 'extended'), '۰۱۲۳۴۵۶۷۸۹');
    assert.equal(convertDigits('۰۱۲۳۴۵۶۷۸۹', 'arabic-indic'), '٠١٢٣٤٥٦٧٨٩');
  });
  it('leaves non-digits untouched', () => {
    assert.equal(convertDigits('مرحبًا بالعالم!', 'latin'), 'مرحبًا بالعالم!');
    assert.equal(convertDigits('', 'arabic-indic'), '');
  });
});
