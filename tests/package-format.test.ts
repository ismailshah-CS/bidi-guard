import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Guards the documented module format: if a CommonJS build is ever added,
// update the README's "ESM only" section and this test together.
describe('package format', () => {
  it('is ESM only and the README says so', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
      type?: string;
      exports?: Record<string, Record<string, string>>;
      publishConfig?: { access?: string };
    };
    assert.equal(pkg.type, 'module');
    assert.equal(pkg.exports?.['.']?.['require'], undefined);
    assert.equal(pkg.publishConfig?.access, 'public');

    const readme = readFileSync('README.md', 'utf8');
    assert.match(readme, /ESM only/);
    assert.match(readme, /ERR_PACKAGE_PATH_NOT_EXPORTED/);
  });
});
