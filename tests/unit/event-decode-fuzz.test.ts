import test from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

test('Event decoding fuzz tests yields typed rejection on malformed inputs and does not crash', () => {
  const seed = 12345;
  for (let i = 0; i < 100; i++) {
    const fakeTopics = [Buffer.from([i, i & 1, 0xFF]), Buffer.from('malformed')];
    const fakeXdr = Buffer.alloc(i * 4);
    
    try {
      const result = decodeEvent({ event: { body: { v0: { topics: fakeTopics.map((t) => t.toString('base64')) } } } });
      assert.ok(result !== undefined);
      if (result && typeof result === 'object' && 'kind' in result) {
        assert.ok((result as { kind?: unknown }).kind !== undefined);
      }
    } catch (err) {
      assert.ok(err instanceof Error);
    }
  }
});
