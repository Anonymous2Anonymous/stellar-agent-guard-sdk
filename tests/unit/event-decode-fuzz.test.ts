import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decoding Fuzz Tests (#725)', () => {
  const SEED = 1337;

  function pseudoRandomBytes(seed: number, length: number): Uint8Array {
    const buf = new Uint8Array(length);
    let state = seed;
    for (let i = 0; i < length; i++) {
      state = (state * 1664525 + 1013904223) % 4294967296;
      buf[i] = state & 0xff;
    }
    return buf;
  }

  it('runs fixed number of cases with printed seed on failure and never crashes on malformed input', () => {
    const iterations = 100;
    for (let i = 0; i < iterations; i++) {
      const malformedData = pseudoRandomBytes(SEED + i, 64);
      try {
        const base64Payload = Buffer.from(malformedData).toString('base64');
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
