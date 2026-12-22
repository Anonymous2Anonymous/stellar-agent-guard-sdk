# Choosing a Policy Preset Safely

When configuring Stellar Agent Guard, selecting the correct policy preset is crucial for balancing security and operational flexibility. This guide details each exported preset, its intended use cases, the minimum edits required before deploying to production, and the validation results you should expect.

## Overview of Exported Presets

| Preset Name | Intended Use | Baseline Deny-All Behavior | Minimum Edits Required Before Production | Expected Validation Results |
| --- | --- | --- | --- | --- |
| `strict` | Production high-value agents & financial vaults | Rejects all transactions and external calls by default. | Explicitly whitelist approved contract IDs and permitted function selectors. | Fails validation with explicit DENY rules until specific whitelists are added. |
| `standard` | Typical automated agents & routine workflows | Allows standard token transfers with strict rate limits. | Define trusted destination addresses and review rate limit thresholds. | Passes with warnings if rate limits or limits are set to default placeholders. |
| `permissive` | Local development, debugging, and testnets only | Permits most operations with logging only. | Must not be used in production; switch to `strict` or `standard`. | Emits severe security warnings during validation checks. |

## Using the Presets in Code

```ts
import { createPolicy, POLICY_PRESETS } from '@stellar-agent-guard/sdk';

// Load the strict preset for secure environments
const policy = createPolicy(POLICY_PRESETS.strict, {
  allowedContracts: ['CC42...'],
});
```

## Expected Validation Failures for a Deny-All Baseline

When using a strict or unconfigured deny-all baseline, expect validation to report:
- `ERR_POLICY_DENIED`: Action matches no allowlists.
- `ERR_MISSING_WHITELIST`: Required target contract is absent.
