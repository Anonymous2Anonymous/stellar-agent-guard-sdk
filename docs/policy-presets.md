# Choosing a Policy Preset Safely

This guide outlines the available policy presets, their intended use cases, required edits before production, and expected validation behavior.

## Preset Overview

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Behavior |
| --- | --- | --- | --- |
| `strict` | High-security mainnet deployments | Review allowed signers and asset lists | Denies unlisted assets and unsigned transactions |
| `moderate` | Standard commercial apps | Configure rate limits and trusted accounts | Rejects high-value calls without secondary confirmation |
| `permissive` | Local development and staging | Replace wildcard rules with explicit allowlists | Warns on unconstrained routing |

## Deny-All Baseline Validation

When starting from a strict or deny-all baseline, expect validation failures such as `ERR_POLICY_DENIED` on any unconfigured contract invocation or asset transfer. Ensure you explicitly permit required interactions.
