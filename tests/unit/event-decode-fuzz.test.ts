import { describe, it } from "node:test";
import assert from "node:assert";
import { guardEventsFromDiagnostics } from "../../src/telemetry.ts";
import { mulberry32, randomUint } from "./seeded-random.ts";

describe("event decode fuzz", () => {
  it("handles malformed topic counts, wrong XDR types and truncated payloads with typed failures", () => {
    const rand = mulberry32(725);
    const rng = {
      nextInt: (min: number, max: number) => min + Math.floor(rand() * (max - min + 1)),
      nextBool: () => rand() > 0.5,
      nextUint: (bits: number) => randomUint(rand, bits)
    };
    const guard = "CAPADGEK457RHKN4RYVUMDJTFHDSG7R5HREQONKLYK7MFKC5WFENPP44";

    for (let i = 0; i < 200; i++) {
      const malformedTopicCount = rng.nextInt(0, 5);
      const topics: string[] = [];
      for (let j = 0; j < malformedTopicCount; j++) {
        topics.push(rng.nextBool() ? "AAAAAP//////" : "not-base64-or-junk!");
      }

      const payload = {
        event: {
          body: {
            v0: {
              topics,
            },
          },
        },
      };

      try {
        const events = guardEventsFromDiagnostics([payload], guard);
        for (const ev of events) {
          assert.ok(ev, "decoded event must be present if returned");
          assert.notStrictEqual(ev.kind, undefined);
        }
      } catch (err) {
        assert.ok(err instanceof Error, "any escaped failure must be a typed Error instance");
      }
    }
  });
});
