import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { extractPlaceholders } from '../src/index.js';
describe('extractPlaceholders', () => {
  it('extracts every supported syntax in order', () => {
    const tokens = extractPlaceholders('أهلًا {{name}}، لديك {count, plural, other {#}} رسالة من :sender (%s) <b>جديد</b>');
    assert.deepEqual(tokens.map(t => [t.kind, t.name]), [
      ['double-brace', 'name'], ['brace', 'count'], ['laravel', 'sender'],
      ['printf', null], ['markup', null], ['markup', null],
    ]);
    assert.equal(tokens[0]?.raw, '{{name}}');
    assert.ok((tokens[1]?.index ?? 0) > (tokens[0]?.index ?? 0));
  });
  it('returns an empty list for plain text and clock times', () => {
    assert.deepEqual(extractPlaceholders('مرحبًا بالعالم'), []);
    assert.deepEqual(extractPlaceholders('الساعة 12:30 ظهرًا'), []);
  });
});
