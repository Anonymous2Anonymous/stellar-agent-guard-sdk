import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decode Fuzz Tests', () => {
  it('handles malformed topic counts, invalid XDR, and truncated payloads deterministically', () => {
    const seed = 1337;
    const seedCases = [
      '',
      'not-base64-at-all!!!',
      'AAAA==',
      'AAAAAP////8=',
      'AAAA//////////////////////////////////////////////////8=',
      'event_auth_checked',
      'event_auth_checked:allowed',
      'event_auth_checked:unknown:reason',
    ];

    for (const input of seedCases) {
      let errorOccurred = false;
      let result: unknown;
      try {
        result = decodeGuardEventXdr(input, 'diagnostic');
      } catch {
        errorOccurred = true;
      }

      assert.strictEqual(errorOccurred, false);
      assert.strictEqual(result, null);
    }
  });
});
