# Choosing a Policy Preset Safely

This guide details the policy presets available in the SDK, their intended use cases, required edits before production deployment, and expected validation behavior.

## Overview of Presets

| Preset | Intended Use | Baseline Validation Result |
| :--- | :--- | :--- |
| `strict` | High-security mainnet deployments | Passes full verification without warnings |
| `permissive` | Local development and staging tests | Warns on wildcard permissions and missing expiry |
| `audit` | Read-only observation nodes | Fails if mutation capabilities are present |

## Minimum Edits Before Production

1. Replace any development keys with hardware security module (HSM) references.
2. Restrict allowed contract IDs to explicit production addresses.
3. Configure explicit time-to-live (TTL) limits on all signing grants.

## Validation Behavior

When running against a deny-all baseline, expect explicit rejection of all un-whitelisted function selectors and transaction types.
