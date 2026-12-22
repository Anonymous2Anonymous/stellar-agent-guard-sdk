# Choosing a Policy Preset Safely

This guide outlines the policy presets available in the SDK, their intended use cases, required edits before production, and the expected validation results.

## Overview of Presets

| Preset | Intended Use | Minimum Required Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
|---|---|---|---|
| `strict` | High-security mainnet deployments | Review allowed signers and asset lists | `ERR_UNAUTHORIZED_CALLER` |
| `balanced` | Standard testnet & development | Update network passphrase, add custom guard signers | `ERR_INVALID_PASSWD` |
| `permissive` | Local debugging and sandbox tests | Restrict all wildcard rules, replace with explicit constraints | `ERR_WILDCARD_DISALLOWED` |

## Production Readiness Checklist

1. Replace all wildcard contracts and functions.
2. Ensure proper threshold configuration on multi-sig rules.
3. Run `npm run typecheck` and verify all custom rules pass validation.
