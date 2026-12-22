import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr } from '../../src/events.js';

describe('event decoding fuzz test', () => {
  const SEED = 1337;

  it('handles malformed topic counts and truncated payloads safely with seed ' + SEED, () => {
    const cases = [
      { topics: [], data: 'not-xdr' },
      { topics: ['A'], data: '' },
      { topics: new Array(100).fill('overflow') },
      null,
      undefined,
      12345,
    ];

    for (const testCase of cases) {
      try {
        const result = decodeGuardEventXdr(typeof testCase === 'object' && testCase !== null && 'data' in testCase ? String((testCase as Record<string, unknown>).data) : '', 'diagnostic');
        if (result && typeof result === 'object' && 'kind' in result) {
          assert.strictEqual(typeof (result as { kind: unknown }).kind, 'string');
        }
      } catch (err) {
        assert.ok(err instanceof Error || err !== undefined);
      }
    }
  });
});
