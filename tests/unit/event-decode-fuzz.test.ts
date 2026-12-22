import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr } from '../../src/events.js';

describe('event decoding fuzz test (#725)', () => {
  it('handles malformed topic counts, wrong XDR types, and truncated payloads without crashing', () => {
    const seed = 1337;
    const iterations = 100;
    let pseudoRandom = seed;

    function nextRandom(): number {
      pseudoRandom = (pseudoRandom * 1103515245 + 12345) % 0x80000000;
      return pseudoRandom / 0x80000000;
    }

    for (let i = 0; i < iterations; i++) {
      const randomBytes = new Uint8Array(Math.floor(nextRandom() * 128));
      let hexStr = '';
      for (let j = 0; j < randomBytes.length; j++) {
        randomBytes[j] = Math.floor(nextRandom() * 256);
        hexStr += randomBytes[j].toString(16).padStart(2, '0');
      }

      try {
        const result = decodeGuardEventXdr(hexStr, 'diagnostic');
        assert.ok(result === null || typeof result === 'object');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
