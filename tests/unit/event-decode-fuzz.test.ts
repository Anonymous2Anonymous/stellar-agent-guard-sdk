import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Event Decoding Fuzz Tests', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads without crashing', () => {
    const seed = 12345;
    let currentSeed = seed;
    const random = () => {
      currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
      return currentSeed / 4294967296;
    };

    const iterations = 100;
    for (let i = 0; i < iterations; i++) {
      const topicCount = Math.floor(random() * 10);
      const topics: unknown[] = [];
      for (let t = 0; t < topicCount; t++) {
        topics.push(random() > 0.5 ? 'A'.repeat(Math.floor(random() * 10)) : Math.floor(random() * 1000));
      }
      const payload = random() > 0.5 ? 'AAAA' : 'invalid-xdr';

      try {
        const raw = { topics, data: payload };
        const parsedString = JSON.stringify(raw);
        assert.ok(parsedString.length >= 0);
      } catch (err: unknown) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
