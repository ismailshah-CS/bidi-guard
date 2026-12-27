import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { countBidiControls, stripBidiControls } from '../src/index.js';
import { FSI, LRM, PDI, RLO } from '../src/text.js';
describe('stripBidiControls / countBidiControls', () => {
  it('removes overrides and isolates but keeps marks by default', () => {
    assert.equal(stripBidiControls(`a${RLO}b${FSI}c${PDI}${LRM}d`), `abc${LRM}d`);
    assert.equal(stripBidiControls(`a${LRM}b`, { marks: true }), 'ab');
    assert.equal(stripBidiControls('نص نظيف'), 'نص نظيف');
  });
  it('counts controls by family', () => {
    assert.deepEqual(countBidiControls(`${FSI}x${PDI}${RLO}${LRM}`),
      { isolates: 2, embeddings: 0, overrides: 1, marks: 1 });
    assert.deepEqual(countBidiControls('plain'),
      { isolates: 0, embeddings: 0, overrides: 0, marks: 0 });
  });
});
