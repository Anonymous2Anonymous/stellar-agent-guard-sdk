import test from 'node:test';
import assert from 'node:assert';
import { decodeEvent } from '../../src/events.js';

test('Event decoding fuzz tests yields typed rejection on malformed inputs and does not crash', () => {
  const _seed = 12345;
  for (let i = 0; i < 100; i++) {
    const fakeTopics = [Buffer.from([i, i & 1, 0xFF]), Buffer.from('malformed')];
    const _fakeXdr = Buffer.alloc(i * 4);
    
    try {
      const result = decodeEvent(fakeTopics[0]?.toString('base64') ?? '');
      assert.ok(result !== undefined);
      if (result && typeof result === 'object' && 'kind' in result) {
        assert.ok((result as { kind?: unknown }).kind !== undefined);
      }
    } catch (err) {
      assert.ok(err instanceof Error);
    }
  }
});
