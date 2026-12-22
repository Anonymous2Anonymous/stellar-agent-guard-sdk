# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production deployment, and the expected validation outcomes.

## Overview of Presets

| Preset | Intended Use | Minimum Required Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | Production environments requiring zero-trust defaults. | Define authorized signers, restrict allowed contract methods. | Fails if any wildcard permissions or unauthenticated callers are present. |
| `permissive` | Local development and testing only. | Replace all permissive wildcard rules with explicit rules. | Fails in CI / production audit checks due to wildcard bindings. |
| `balanced` | Staging environments and standard DApp rollouts. | Specify contract allowlists and tighten rate limits. | Fails if high-value operations lack explicit multi-sig requirements. |

## Minimum Edits Before Production

1. **Replace Wildcards**: Ensure no policy uses `*` for contract IDs or function selectors.
2. **Configure Signers**: Bind policies to specific cryptographic keypairs or hardware module signers.
3. **Set Thresholds**: Adjust transaction value and rate-limiting limits to match operational risk profiles.

## Validation

Run the SDK validator via `npm run typecheck` and policy audit commands to verify compliance against the chosen preset before deploying to mainnet.
