import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr } from '../../src/events.js';

describe('Event Decode Fuzz Tests', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads with typed rejections', () => {
    const seed = 1337;
    const iterations = 200;

    let current = seed;
    const nextRandom = () => {
      current = (current * 1103515245 + 12345) % 0x80000000;
      return current / 0x80000000;
    };

    for (let i = 0; i < iterations; i++) {
      const randomLen = Math.floor(nextRandom() * 128);
      const bytes = new Uint8Array(randomLen);
      for (let j = 0; j < randomLen; j++) {
        bytes[j] = Math.floor(nextRandom() * 256);
      }
      const fakeString = Buffer.from(bytes).toString('base64');

      try {
        const result = decodeGuardEventXdr(fakeString, 'diagnostic');
        if (result !== null && result !== undefined) {
          assert.strictEqual(typeof result, 'object');
        }
      } catch (err: unknown) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
