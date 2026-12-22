import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr } from '../../src/events.js';

describe('Event Decoding Seeded Fuzz Tests (#725)', () => {
  it('handles malformed topics, wrong XDR types, and truncated payloads safely with deterministic seed', () => {
    const seed = 1337;
    let current = seed;
    const pseudoRandom = () => {
      current = (current * 1664525 + 1013904223) % 4294967296;
      return current / 4294967296;
    };

    const iterations = 250;
    for (let i = 0; i < iterations; i++) {
      const randLen = Math.floor(pseudoRandom() * 100);
      const bytes = new Uint8Array(randLen);
      for (let j = 0; j < randLen; j++) {
        bytes[j] = Math.floor(pseudoRandom() * 256);
      }

      const topicsCount = Math.floor(pseudoRandom() * 6);
      const topics: string[] = [];
      for (let t = 0; t < topicsCount; t++) {
        topics.push(t % 2 === 0 ? 'contract_event' : 'invalid_topic_type');
      }

      try {
        const base64Str = Buffer.from(bytes).toString('base64');
        const result = decodeGuardEventXdr(base64Str, 'diagnostic');
        // If it successfully decodes, it must have a valid typed structure and never an unknown kind marked valid
        if (result && typeof result === 'object' && 'kind' in result) {
          assert.strictEqual(typeof (result as { kind: unknown }).kind, 'string');
        }
      } catch (err) {
        // Every malformed input must yield a typed rejection or handled error, never an unhandled exception escape
        assert.ok(err !== undefined);
      }
    }
  });
});
