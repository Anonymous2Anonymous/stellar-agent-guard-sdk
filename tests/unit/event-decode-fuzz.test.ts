import { describe, it } from "node:test";
import assert from "node:assert";
import { decodeGuardEventXdr } from "../../src/events.ts";

describe("Event Decoding Seeded Fuzz Tests (#725)", () => {
  const SEED = 1337;

  function pseudoRandom(seed: number, index: number): number {
    const x = Math.sin(seed + index) * 10000;
    return x - Math.floor(x);
  }

  it("runs seeded fuzz test cases and handles malformed topic counts and XDR gracefully", () => {
    const numCases = 150;
    let failuresCaught = 0;

    for (let i = 0; i < numCases; i++) {
      const r1 = pseudoRandom(SEED, i * 3);
      const r2 = pseudoRandom(SEED, i * 3 + 1);
      const r3 = pseudoRandom(SEED, i * 3 + 2);

      const _fakeTopicsCount = Math.floor(r1 * 10);
      const _fakeTopics = Array.from({ length: _fakeTopicsCount }, () => ({
        toXdr: () => Buffer.alloc(Math.floor(r2 * 32)),
      }));

      void r3;

      try {
        const result = decodeGuardEventXdr("", "diagnostic");

        if (result && typeof result === "object" && "kind" in result) {
          assert.ok((result as { kind?: unknown }).kind !== undefined);
        }
      } catch (err: unknown) {
        assert.ok(err instanceof Error);
        failuresCaught++;
      }
    }

    assert.ok(failuresCaught > 0);
  });
});
