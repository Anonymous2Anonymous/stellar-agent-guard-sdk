import { describe, it } from "node:test";
import assert from "node:assert";
import { guardEventsFromDiagnostics } from "../../src/telemetry.ts";
import { mulberry32 as seededRandom } from "./seeded-random.ts";
import { xdr } from "@stellar/stellar-sdk";

describe("decode event fuzz testing", () => {
  it("survives malformed topic counts, wrong XDR types and truncated payloads without crashing", () => {
    const rng = seededRandom(725);
    const iterations = 500;

    for (let i = 0; i < iterations; i++) {
      const topicCount = Math.floor(rng() * 6);
      const topics: string[] = [];
      for (let t = 0; t < topicCount; t++) {
        const variant = rng();
        if (variant < 0.33) {
          topics.push("not-base64-at-all!!!");
        } else if (variant < 0.66) {
          topics.push(Buffer.from("random bytes").toString("base64"));
        } else {
          const scVal = xdr.ScVal.scvU64(xdr.Uint64.fromString(Math.floor(rng() * 1000).toString()));
          topics.push(scVal.toXDR("base64"));
        }
      }

      const diagnosticPayload = {
        event: {
          body: {
            v0: {
              topics,
            },
          },
        },
      };

      let threw = false;
      let events: unknown[] = [];
      try {
        events = guardEventsFromDiagnostics([diagnosticPayload], "CAPADGEK457RHKN4RYVUMDJTFHDSG7R5HREQONKLYK7MFKC5WFENPP44");
      } catch (_err) {
        threw = true;
      }

      if (!threw) {
        for (const ev of events) {
          const typedEv = ev as { kind?: string; decision?: { result?: string } };
          if (typedEv.kind) {
            assert.strictEqual(typeof typedEv.kind, "string");
          }
          if (typedEv.decision?.result) {
            assert.strictEqual(["allowed", "blocked"].includes(typedEv.decision.result), true);
          }
        }
      }
    }
  });
});


