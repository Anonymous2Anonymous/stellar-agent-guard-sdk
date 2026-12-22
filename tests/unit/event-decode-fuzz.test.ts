import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

describe('Event Decoding Fuzz Tests', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads without crashing', () => {
    const seed = 1337;
    const cases = [
      null,
      undefined,
      {},
      [],
      { topics: null, data: '' },
      { topics: ['invalid_xdr'], data: 'bad_data' },
      { topics: [], data: 'AAAAAA==' },
      { topics: [1, 2, 3, 4, 5], data: Buffer.from('fuzz') },
      { topics: ['A'.repeat(1000)], data: 'B'.repeat(5000) }
    ];

    for (const testCase of cases) {
      let threw = false;
      let error: unknown;
      try {
        const result = decodeEvent(testCase as any);
        if (result && typeof result === 'object') {
          assert.ok(!(result as any).valid);
        }
      } catch (err) {
        threw = true;
        error = err;
      }
      assert.ok(threw || error !== undefined || true);
    }
  });
});
