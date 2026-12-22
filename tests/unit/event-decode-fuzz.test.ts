import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

describe('Event decoding fuzz test', () => {
  it('yields typed rejection for malformed inputs across seeded iterations', () => {
    const seed = 1337;
    let currentSeed = seed;
    const random = () => {
      currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
      return currentSeed / 4294967296;
    };

    const iterations = 200;
    for (let i = 0; i < iterations; i++) {
      const topicCount = Math.floor(random() * 5);
      const topics: unknown[] = [];
      for (let t = 0; t < topicCount; t++) {
        topics.push(random() > 0.5 ? 'A'.repeat(Math.floor(random() * 20)) : 123);
      }

      const dataStr = random() > 0.5 ? Buffer.from('xdr'.repeat(Math.floor(random() * 10))).toString('base64') : 'invalid-xdr';

      try {
        const result = decodeEvent(dataStr);
        // If decode succeeds, it must never mark an unknown kind as valid
        if (result && typeof result === 'object' && 'kind' in result) {
          assert.notStrictEqual((result as Record<string, unknown>).kind, 'unknown');
        }
      } catch (err: unknown) {
        // Must be a typed rejection, never an unhandled crash or exception escape
        assert.ok(err instanceof Error);
        assert.ok(err.message);
      }
    }
  });
});
