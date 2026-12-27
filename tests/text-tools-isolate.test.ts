import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isolateLtrRuns } from '../src/index.js';
import { FSI, PDI } from '../src/text.js';
describe('isolateLtrRuns', () => {
  it('isolates Latin runs, emails and signed numbers inside Arabic', () => {
    assert.equal(isolateLtrRuns('مرحبًا بك في Next.js اليوم'),
      `مرحبًا بك في ${FSI}Next.js${PDI} اليوم`);
    assert.equal(isolateLtrRuns('راسلنا على support@example.com الآن'),
      `راسلنا على ${FSI}support@example.com${PDI} الآن`);
    assert.ok(isolateLtrRuns('اتصل على +20 100 555 0199').includes(`${FSI}+20 100 555 0199${PDI}`));
  });
  it('is idempotent and leaves placeholders and non-Arabic text alone', () => {
    const once = isolateLtrRuns('أهلًا {{name}} في Pro Plan');
    assert.equal(isolateLtrRuns(once), once);
    assert.ok(once.includes('{{name}}'));
    assert.equal(isolateLtrRuns('Hello Pro Plan'), 'Hello Pro Plan');
    assert.equal(isolateLtrRuns('مرحبًا بالعالم'), 'مرحبًا بالعالم');
  });
});
