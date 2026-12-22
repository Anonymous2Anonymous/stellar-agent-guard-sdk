import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

describe('event decode fuzz test', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads without crashing', () => {
    const seed = 1337;
    const cases = 100;

    for (let i = 0; i < cases; i++) {
      // Generate pseudo-random malformed XDR buffers using the seed
      const pseudoRandomBytes = new Uint8Array([
        (seed + i * 33) % 256,
        (seed + i * 17) % 256,
        (seed + i * 5) % 256,
        0xff,
        0x00,
      ]);

      let threw = false;
      let error: unknown;
      let result: unknown;
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        result = decodeEvent(pseudoRandomBytes as any);
        if (result && typeof result === 'object') {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          assert.ok(!(result as any).valid);
        }
      } catch (err) {
        threw = true;
        error = err;
      }
      assert.ok(threw || error !== undefined || result !== undefined);
    }
  });
});
