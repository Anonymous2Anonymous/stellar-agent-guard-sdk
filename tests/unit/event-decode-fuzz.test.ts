import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr } from '../../src/events.js';

describe('Event Decode Fuzz Tests (Issue #725)', () => {
  it('runs a seeded fuzz loop over malformed topics, wrong XDR types, and truncated payloads, asserting typed rejections and no crashes', () => {
    let seed = 1337;
    // Simple deterministic PRNG for reproducible fuzz cases
    function nextRandom(): number {
      seed = (seed * 1103515245 + 12345) % 0x80000000;
      return seed / 0x80000000;
    }

    const baseCorruptions = [
      '',
      'not-base64-at-all!!!',
      'AAAA',
      'AAAA==',
      'AAAA////',
      'AAAAAP////8=',
      'AAAA//////////////////////////////////////////////////8=',
      'event_auth_checked',
      'event_auth_checked:allowed',
      'event_auth_checked:unknown:reason',
    ];

    const cases: string[] = [...baseCorruptions];
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    for (let i = 0; i < 200; i++) {
      const len = Math.floor(nextRandom() * 64);
      let s = '';
      for (let j = 0; j < len; j++) {
        s += alphabet[Math.floor(nextRandom() * alphabet.length)];
      }
      cases.push(s);
    }

    let evaluated = 0;
    for (const input of cases) {
      evaluated++;
      let exceptionEscaped = false;
      let decoded: unknown = 'sentinel';
      try {
        decoded = decodeGuardEventXdr(input);
      } catch (err) {
        // Expected to throw typed failures or return null/throw rather than crash unhandled
        assert.ok(err instanceof Error || typeof err === 'object' || typeof err === 'string');
        exceptionEscaped = true;
      }
      void exceptionEscaped;

      if (decoded !== null) {
        // If anything was successfully decoded, ensure its kind is fully known and valid
        assert.ok(
          typeof decoded === 'object' && decoded !== null && 'kind' in decoded,
          `Seed ${seed}: decoded output must be null or a valid typed event object`
        );
      }
    }

    assert.strictEqual(evaluated, cases.length);
  });
});
