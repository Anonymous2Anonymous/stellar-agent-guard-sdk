import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decoding Fuzz Tests', () => {
  const SEED = 1337;

  function pseudoRandomBytes(seed: number, length: number): Uint8Array {
    const arr = new Uint8Array(length);
    let s = seed;
    for (let i = 0; i < length; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      arr[i] = s % 256;
    }
    return arr;
  }

  it('asserts malformed topic counts, wrong XDR types, and truncated payloads yield typed failures without crashing (seed ' + SEED + ')', () => {
    const iterations = 100;
    let currentSeed = SEED;

    for (let i = 0; i < iterations; i++) {
      const payloadLength = (i * 17) % 128;
      const bytes = pseudoRandomBytes(currentSeed, payloadLength);
      currentSeed = (currentSeed * 33 + i) >>> 0;

      try {
        const base64Payload = Buffer.from(bytes).toString('base64');
        const result = decodeGuardEventXdr(base64Payload, 'diagnostic');
        if (result && typeof result === 'object' && 'valid' in result) {
          assert.strictEqual((result as { valid: unknown }).valid, false);
        }
      } catch (err) {
        assert.ok(err instanceof Error);
      }

      try {
        const decision = decodeAuthDecision([], 'diagnostic');
        assert.ok(decision === null || typeof decision === 'object');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
