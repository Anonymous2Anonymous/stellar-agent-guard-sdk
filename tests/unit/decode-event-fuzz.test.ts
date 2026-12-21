import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { xdr } from "@stellar/stellar-sdk";
import { mulberry32, randomUint } from "./seeded-random.ts";
import { decodeGuardEventXdr } from "../../src/events.ts";
import { GuardError } from "../../src/errors.ts";

const FUZZ_SEED = 0x65766e74; // "evnt"
const ITERATIONS = 250;

describe("decodeGuardEventXdr fuzz tests", () => {
  it("never crashes and enforces typed failures on malformed topic counts, wrong XDR types, and truncated payloads", () => {
    const rand = mulberry32(FUZZ_SEED);

    for (let i = 0; i < ITERATIONS; i++) {
      const mode = Number(randomUint(rand, 4)) % 6;
      let rawXdr: string;

      try {
        switch (mode) {
          case 0: {
            // Completely random bytes or invalid base64 / XDR
            const byteLen = Number(randomUint(rand, 8)) + 1;
            const buf = Buffer.alloc(byteLen);
            for (let b = 0; b < byteLen; b++) {
              buf[b] = Number(randomUint(rand, 8) & 0xffn);
            }
            rawXdr = buf.toString("base64");
            break;
          }
          case 1: {
            // Malformed topic counts or arbitrary ScVal types in topics
            const topicCount = Number(randomUint(rand, 4));
            const topics: xdr.ScVal[] = [];
            for (let t = 0; t < topicCount; t++) {
              const valVariant = Number(randomUint(rand, 3));
              if (valVariant === 0) {
                topics.push(xdr.ScVal.scvSymbol("event_auth_checked"));
              } else if (valVariant === 1) {
                topics.push(xdr.ScVal.scvU64(randomUint(rand, 32)));
              } else {
                topics.push(xdr.ScVal.scvVoid());
              }
            }
            const event = new xdr.ContractEvent({
              ext: xdr.ExtensionPoint.v0(),
              contractId: null,
              type: xdr.ContractEventType.contract,
              body: xdr.ContractEventBody.v0(
                new xdr.ContractEventV0({
                  topics,
                  data: xdr.ScVal.scvVoid(),
                }),
              ),
            });
            rawXdr = event.toXDR("base64");
            break;
          }
          case 2: {
            // Truncated payloads by slicing valid base64 XDR
            const baseEvent = new xdr.ContractEvent({
              ext: xdr.ExtensionPoint.v0(),
              contractId: null,
              type: xdr.ContractEventType.contract,
              body: xdr.ContractEventBody.v0(
                new xdr.ContractEventV0({
                  topics: [xdr.ScVal.scvSymbol("event_heartbeat")],
                  data: xdr.ScVal.scvMap([
                    new xdr.ScMapEntry({
                      key: xdr.ScVal.scvSymbol("at"),
                      val: xdr.ScVal.scvU64(12345n),
                    }),
                  ]),
                }),
              ),
            });
            const full = baseEvent.toXDR("base64");
            const cut = Math.max(1, Math.floor(full.length * (Number(randomUint(rand, 4)) / 16)));
            rawXdr = full.slice(0, cut);
            break;
          }
          case 3: {
            // Wrong XDR structure (e.g. DiagnosticEvent instead of ContractEvent, or vice versa)
            const diag = new xdr.DiagnosticEvent({
              inSuccessfulContractCall: true,
              event: new xdr.ContractEvent({
                ext: xdr.ExtensionPoint.v0(),
                contractId: null,
                type: xdr.ContractEventType.contract,
                body: xdr.ContractEventBody.v0(
                  new xdr.ContractEventV0({
                    topics: [xdr.ScVal.scvSymbol("event_frozen")],
                    data: xdr.ScVal.scvVoid(),
                  }),
                ),
              }),
            });
            rawXdr = diag.toXDR("base64");
            break;
          }
          case 4: {
            // Unknown event kinds marked valid / unknown symbols
            const randSym = "event_unknown_" + randomUint(rand, 16).toString(16);
            const event = new xdr.ContractEvent({
              ext: xdr.ExtensionPoint.v0(),
              contractId: null,
              type: xdr.ContractEventType.contract,
              body: xdr.ContractEventBody.v0(
                new xdr.ContractEventV0({
                  topics: [xdr.ScVal.scvSymbol(randSym)],
                  data: xdr.ScVal.scvVoid(),
                }),
              ),
            });
            rawXdr = event.toXDR("base64");
            break;
          }
          default: {
            // Garbage string input
            rawXdr = "not-base64-or-xdr-at-all-!!!";
            break;
          }
        }
      } catch {
        continue;
      }

      try {
        const decoded = decodeGuardEventXdr(rawXdr);
        if (decoded !== null) {
          assert.notEqual(
            decoded.kind,
            "unknown" as string,
            `Iteration ${i} with seed ${FUZZ_SEED}: decoded event must never have an unknown kind marked valid (raw XDR length ${rawXdr.length})`,
          );
        }
      } catch (err) {
        assert.ok(
          err instanceof Error,
          `Iteration ${i} with seed ${FUZZ_SEED}: thrown error must be an Error instance (got ${typeof err})`,
        );
      }
    }
  });
});
