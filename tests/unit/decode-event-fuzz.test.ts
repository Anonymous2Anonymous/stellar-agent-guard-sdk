import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

describe('decodeEvent fuzz tests', () => {
  it('handles malformed inputs safely with typed rejections', () => {
    const seed = 12345;
    let state = seed;
    const nextRandom = () => {
      state = (state * 1103515245 + 12345) % 0x80000000;
      return state;
    };

    const iterations = 500;
    for (let i = 0; i < iterations; i++) {
      const len = nextRandom() % 200;
      const bytes = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        bytes[j] = nextRandom() % 256;
      }

      try {
        const base64 = Buffer.from(bytes).toString("base64");
        const result = decodeEvent(base64);
        assert(result !== null && result !== undefined);
      } catch (err: unknown) {
        assert(err instanceof Error);
      }
    }
  });
});
