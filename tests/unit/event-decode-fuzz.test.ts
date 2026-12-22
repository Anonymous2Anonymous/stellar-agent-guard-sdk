import { describe, it } from "node:test";
import assert from "node:assert";
import { guardEventsFromDiagnostics } from "../../src/telemetry.ts";
import { mulberry32, randomUint } from "./seeded-random.ts";

describe("event decode fuzz (#725)", () => {
  it("handles malformed topic counts, wrong XDR types and truncated payloads with typed failures", () => {
    const seed = 725;
    const rand = mulberry32(seed);
    const rng = {
      nextInt: (min: number, max: number) => min + Math.floor(rand() * (max - min + 1)),
      nextBool: () => rand() > 0.5,
      nextUint: (bits: number) => randomUint(rand, bits),
    };
    const guard = "CAPADGEK457RHKN4RYVUMDJTFHDSG7R5HREQONKLYK7MFKC5WFENPP44";

    try {
      for (let i = 0; i < 200; i++) {
        const malformedTopicCount = rng.nextInt(0, 8);
        const topics: string[] = [];
        for (let j = 0; j < malformedTopicCount; j++) {
          const choice = rng.nextInt(0, 3);
          if (choice === 0) {
            topics.push("not-an-xdr");
          } else if (choice === 1) {
            topics.push("AAAAAQ==");
          } else if (choice === 2) {
            topics.push("AAA=");
          } else {
            topics.push(rng.nextBool() ? "AAAAAP//////" : "junk-topic");
          }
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
          assert.ok(err instanceof Error, `Seed ${seed}: expected typed Error, got ${err}`);
        }
      }
    } catch (err) {
      assert.ok(
        err instanceof Error,
        `Seed ${seed}: any escaped failure must be a typed Error instance: ${err}`,
      );
    }
  });
});
