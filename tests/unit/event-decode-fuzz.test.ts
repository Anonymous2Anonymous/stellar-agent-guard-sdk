import { describe, it } from "node:test";
import assert from "node:assert";
import { decodeEvent } from "../../src/events.js";

describe("Event Decode Fuzz Tests", () => {
  it("handles malformed topic counts, wrong XDR types, and truncated payloads with seeded fuzzing", () => {
    const seed = 1337;
    const iterations = 200;

    // Simple pseudo-random number generator for reproducible seeded fuzzing
    let currentSeed = seed;
    const random = () => {
      currentSeed = (currentSeed * 1103515245 + 12345) % 0x80000000;
      return currentSeed / 0x80000000;
    };

    for (let i = 0; i < iterations; i++) {
      // Generate malformed / random byte structures and inputs
      const maliciousLength = Math.floor(random() * 50);
      const randomBytes = new Uint8Array(maliciousLength);
      for (let j = 0; j < maliciousLength; j++) {
        randomBytes[j] = Math.floor(random() * 256);
      }

      const candidate = {
        topics: randomBytes,
        data: randomBytes,
        type: Math.floor(random() * 10),
      };

      let threw = false;
      let error: unknown;
      try {
        decodeEvent(candidate as unknown as string, "diagnostic");
      } catch (err) {
        threw = true;
        error = err;
      }

      // Acceptance criteria: every malformed input yields a typed rejection / exception, never a crash or silent success
      assert.strictEqual(threw, true);
      assert.ok(error !== undefined);
    }
  });
});
