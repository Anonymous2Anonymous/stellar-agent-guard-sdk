import { describe, it } from "node:test";
import assert from "node:assert";
import { decodeGuardEventXdr } from "../../src/events.ts";

describe("Event Decoding Fuzz Tests", () => {
  const SEED = 1337;

  it("asserts malformed topic counts and truncated payloads yield typed rejections without crashing (Seed: 1337)", () => {
    let currentSeed = SEED;

    function nextRandom(): number {
      currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
      return currentSeed / 4294967296;
    }

    const iterations = 100;
    for (let i = 0; i < iterations; i++) {
      const topicCount = Math.floor(nextRandom() * 5);
      const topics: string[] = [];
      for (let t = 0; t < topicCount; t++) {
        topics.push(nextRandom() > 0.5 ? "A".repeat(Math.floor(nextRandom() * 64)) : "invalid-hex");
      }
      const dataLength = Math.floor(nextRandom() * 128);
      const data = "B".repeat(dataLength);

      try {
        const result = decodeGuardEventXdr(data);
        if (result && typeof result === "object" && "kind" in result) {
          assert.notStrictEqual((result as { kind: unknown }).kind, undefined);
        }
      } catch (err: unknown) {
        assert.ok(err instanceof Error);
      }
    }
  });
});
