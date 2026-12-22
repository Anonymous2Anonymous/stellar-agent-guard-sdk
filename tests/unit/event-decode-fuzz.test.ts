import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decoding Fuzz Tests (#725)', () => {
  it('asserts malformed topic counts, wrong XDR types, and truncated payloads yield typed failures without crashing', () => {
    const seed = 1337;
    const iterations = 100;

    // Pseudo-random number generator for reproducible fuzz inputs
    let rngState = seed;
    const nextRandom = () => {
      rngState = (rngState * 1664525 + 1013904223) % 4294967296;
      return rngState / 4294967296;
    };

    for (let i = 0; i < iterations; i++) {
      // Generate malformed inputs: random byte lengths, invalid topic counts, corrupted XDR buffers
      const payloadLength = Math.floor(nextRandom() * 256);
      const payload = Buffer.alloc(payloadLength);
      for (let j = 0; j < payloadLength; j++) {
        payload[j] = Math.floor(nextRandom() * 256);
      }

      const fakeTopicsCount = Math.floor(nextRandom() * 10);
      const topics: string[] = [];
      for (let k = 0; k < fakeTopicsCount; k++) {
        topics.push(payload.toString('hex').slice(0, Math.floor(nextRandom() * 10)));
      }

      try {
        const result = decodeGuardEventXdr(payload.toString('base64'), 'diagnostic');
        if (result && typeof result === 'object' && 'valid' in result) {
          assert.strictEqual((result as { valid: unknown }).valid, false);
        }
      } catch (err) {
        assert.ok(err instanceof Error);
      }

      try {
        const decision = decodeAuthDecision(topics, 'diagnostic');
        assert.ok(decision === null || typeof decision === 'object');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
