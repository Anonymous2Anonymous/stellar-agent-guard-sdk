# Choosing a Policy Preset Safely

This guide outlines the available policy presets in `POLICY_PRESETS`, their intended use cases, required edits before production deployment, and expected validation results.

## Preset Overview

| Preset Name | Intended Use | Risk Profile | Minimum Edits Required | Expected Deny-All Validation Result |
| --- | --- | --- | --- | --- |
| `strict` | Production high-value contracts | Lowest | Add authorized signers, specific contract IDs | Fails on unlisted methods with explicit deny reason |
| `moderate` | Standard utility contracts | Balanced | Configure allowed callers and rate limits | Fails on wildcard callers |
| `permissive` | Development and testing only | High | Do not use in production without hardening | Fails with warning on unrestricted state mutations |

## Minimum Edits Before Production

1. Replace all wildcard selectors (`*`) with exact contract and function identifiers.
2. Configure explicit timeout and rate-limiting thresholds.
3. Validate the policy against the dry-run test suite (`npm test`).

## Validation Behavior

When evaluating a deny-all baseline or improperly configured preset, the policy engine produces a typed validation failure rather than throwing an unhandled exception.
