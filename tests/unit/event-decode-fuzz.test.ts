import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEventXdr, decodeAuthDecision } from '../../src/events.js';

describe('Event Decoding Fuzz Target (#725)', () => {
  it('handles malformed topics, wrong XDR types, and truncated payloads robustly', () => {
    const seed = 1337;
    let rngState = seed;
    const nextRandom = () => {
      rngState = (rngState * 1664525 + 1013904223) & 0xffffffff;
      return rngState >>> 0;
    };

    const corpus: string[] = [
      '',
      'not-base64!!',
      'AAAA',
      'AAAAgAAAAAAAAA==',
      Buffer.from('arbitrary garbage bytes').toString('base64'),
    ];

    for (let i = 0; i < 200; i++) {
      const len = nextRandom() % 64;
      const bytes = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        bytes[j] = nextRandom() & 0xff;
      }
      corpus.push(Buffer.from(bytes).toString('base64'));
    }

    for (const item of corpus) {
      let errorThrown = false;
      let result: unknown = null;
      try {
        result = decodeGuardEventXdr(item, 'diagnostic');
      } catch {
        errorThrown = true;
      }
      assert.strictEqual(errorThrown, false);
      assert.ok(result === null || typeof result === 'object');
    }
  });

  it('rejects malformed topic lists without exceptions', () => {
    const badTopics: string[][] = [
      [],
      ['unknown_topic'],
      ['event_auth_checked'],
      ['event_auth_checked', 'invalid_result'],
      ['event_auth_checked', 'allowed', ''],
    ];
    for (const topics of badTopics) {
      const decision = decodeAuthDecision(topics, 'diagnostic');
      assert.ok(decision === null || decision.result === 'allowed' || decision.result === 'blocked');
    }
  });
});
