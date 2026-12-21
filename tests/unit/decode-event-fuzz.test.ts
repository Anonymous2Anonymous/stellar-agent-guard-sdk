import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

describe('decodeEvent fuzz tests', () => {
  it('handles malformed inputs safely with typed rejections', () => {
    const seed = 42;
    let seedState = seed;
    const pseudoRandom = () => {
      seedState = (seedState * 1664525 + 1013904223) % 0x100000000;
      return seedState;
    };

    const cases = 1000;
    for (let i = 0; i < cases; i++) {
      const len = pseudoRandom() % 128;
      const data = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        data[j] = pseudoRandom() % 256;
      }

      try {
        const str = Buffer.from(data).toString('base64');
        decodeEvent(str);
      } catch (err) {
        assert(
          err instanceof Error,
          `Seed ${seed}: iteration ${i} threw non-Error: ${err}`,
        );
        assert(
          typeof err.message === 'string' && err.message.length > 0,
          `Seed ${seed}: iteration ${i} threw error without message`,
        );
      }
    }
  });
});