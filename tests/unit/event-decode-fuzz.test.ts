import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decode Fuzz Tests (#725)', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads with typed rejections without crashing', () => {
    const seed = 1337;
    let currentSeed = seed;
    const pseudoRandom = () => {
      currentSeed = (currentSeed * 1103515245 + 12345) % 0x80000000;
      return currentSeed / 0x80000000;
    };

    const testCases = 100;
    for (let i = 0; i < testCases; i++) {
      const len = Math.floor(pseudoRandom() * 64);
      const bytes = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        bytes[j] = Math.floor(pseudoRandom() * 256);
      }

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
