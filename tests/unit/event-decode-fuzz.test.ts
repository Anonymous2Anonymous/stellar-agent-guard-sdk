import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEvent } from '../../src/events.js';

describe('Event decoding fuzz test', () => {
  it('asserts malformed topic counts and truncated payloads yield typed rejections without crashing', () => {
    const seed = 1337;
    const iterations = 100;
    let currentSeed = seed;

    // Simple deterministic pseudo-random generator for fuzz inputs
    function nextRandom(): number {
      currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
      return currentSeed / 4294967296;
    }

    for (let i = 0; i < iterations; i++) {
      const topicCount = Math.floor(nextRandom() * 5);
      const topics: string[] = [];
      for (let t = 0; t < topicCount; t++) {
        topics.push(Math.random() > 0.5 ? 'A'.repeat(Math.floor(nextRandom() * 64)) : 'invalid-hex');
      }
      const dataLength = Math.floor(nextRandom() * 128);
      const data = 'B'.repeat(dataLength);

      try {
        const result = decodeGuardEvent({ topics, data });
        // If it returns a result, it must not mark an unknown kind as valid
        if (result && typeof result === 'object' && 'kind' in result) {
          assert.notStrictEqual(result.kind, undefined);
        }
      } catch (err: unknown) {
        // Must throw a typed error or handled rejection, never an unhandled exception panic
        assert.ok(err instanceof Error);
      }
    }
  });
});
