# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production deployment, and the expected validation outcomes.

## Preset Overview

| Preset | Intended Use | Minimum Required Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
| --- | --- | --- | --- |
| `strict` | High-security mainnet deployments | Define authorized signers, restrict allowed contract IDs | `ERR_POLICY_DENIED_UNAUTHORIZED_CALLER` |
| `balanced` | Standard dApp interactions | Configure expected asset lists, add explicit rate limiters | `ERR_POLICY_DENIED_RATE_LIMIT` |
| `permissive` | Local testing and development only | Never use in production; replace entirely with `strict` or `balanced` | None (allows all simulation calls) |

## Production Readiness Checklist

1. Replace any `permissive` policy with `balanced` or `strict`.
2. Verify all allowed contract addresses match canonical deployment IDs.
3. Run `npm run test` and verify strict type-checking passes.
