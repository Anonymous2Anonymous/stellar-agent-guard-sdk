# Choosing a Policy Preset Safely

When deploying Stellar Agent Guard, choosing the right policy preset is crucial for balancing security and operational autonomy. This guide details each exported policy preset, its intended use case, required edits before production, and expected validation results.

## Preset Overview

| Preset Name | Intended Use | Baseline Validation Status | Minimum Edits Required Before Production |
| --- | --- | --- | --- |
| `strict` | High-value treasuries / mainnet | Denies all unsigned or unlisted calls | Add approved signers, restrict allowed contract IDs |
| `moderate` | Standard agent workflows | Allows common Stellar operations with limits | Specify strict destination accounts and rate limits |
| `permissive` | Local development / testing only | Permits arbitrary invocations | **Do not use in production**; switch to `strict` or `moderate` |

## Expected Validation Failures for a Deny-All Baseline

When evaluating a strict or unconfigured deny-all baseline preset, expect validation to reject transactions with errors such as:

```ts
import { evaluatePolicy } from "../src/policy.js";

// Example snippet checking expected deny-all behavior
const result = evaluatePolicy({
  preset: "strict",
  transaction: { operations: [] },
});

if (!result.allowed) {
  console.log("Expected validation failure:", result.reason);
}
```

## Minimum Edits Before Production

1. Replace wildcard rules with explicit contract allowlists.
2. Configure specific public keys for authorized agent signers.
3. Enable strict rate limiting and amount caps.
