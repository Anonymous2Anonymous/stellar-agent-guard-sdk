# Choosing a Policy Preset Safely

This guide outlines the intended use cases, required edits, and expected validation results for each policy preset provided by the SDK.

## Overview of Presets

| Preset | Intended Use | Minimum Edits Required | Expected Deny-All Baseline Validation ||
|---|---|---|---||
| `deny-all` | Initial sandbox baseline, test harnesses | None (rejects everything) | Fails closed on all incoming transaction evaluations with `policy_violation` ||
| `permissive-dev` | Local development, testing without gas constraints | Add authorized signer keys, configure per-transaction limits | Allows transactions meeting signature criteria; rejects malformed intents ||
| `production-standard` | Mainnet production deployments | Set strict rate limits, whitelist authorized contract addresses, define explicit multi-sig thresholds | Enforces strict block validation, failing on any unlisted contract interaction ||

## Minimum Edits Before Production

1. Replace test keys with verified ledger signers.
2. Configure explicit transaction value caps.
3. Verify that audit logging is active.
