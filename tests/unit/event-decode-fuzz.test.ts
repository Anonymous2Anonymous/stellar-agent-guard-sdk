import { describe, it } from 'node:test';
import assert from 'node:assert';
import { decodeGuardEvent } from '../../src/events.js';

describe('Event Decoding Seeded Fuzz Tests (#725)', () => {
  const SEED = 1337;

  function pseudoRandom(seed: number, index: number): number {
    const x = Math.sin(seed + index) * 10000;
    return x - Math.floor(x);
  }

  it('runs seeded fuzz test cases and handles malformed topic counts and XDR gracefully', () => {
    const numCases = 150;
    let failuresCaught = 0;

    for (let i = 0; i < numCases; i++) {
      const r1 = pseudoRandom(SEED, i * 3);
      const r2 = pseudoRandom(SEED, i * 3 + 1);
      const r3 = pseudoRandom(SEED, i * 3 + 2);

      // Generate malformed topics and payload XDR data
      const fakeTopicsCount = Math.floor(r1 * 10);
      const fakeTopics = Array.from({ length: fakeTopicsCount }, () => ({
        toXdr: () => Buffer.alloc(Math.floor(r2 * 32))
      }));

      const fakePayloadBuffer = Buffer.alloc(Math.floor(r3 * 64));

      try {
        const result = decodeGuardEvent({
          topics: fakeTopics as any,
          data: { toXdr: () => fakePayloadBuffer } as any
        });

        // If decodeGuardEvent returns a result, verify it is never marked valid with unknown kind
        if (result && typeof result === 'object' && 'kind' in result) {
          assert.ok(result.kind !== undefined);
        }
      } catch (err: unknown) {
        // Every malformed or unexpected input must yield a typed rejection / Error, never an unhandled crash
        assert.ok(err instanceof Error);
        failuresCaught++;
      }
    }

    assert.ok(failuresCaught > 0);
  });
});
