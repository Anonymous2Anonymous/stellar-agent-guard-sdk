# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production deployment, and the validation results you should expect.

## Overview of Presets

| Preset | Intended Use | Required Edits Before Production | Expected Validation Result (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-value production mainnet contracts | Review and scope authorized signers, tighten time bounds, verify target contract whitelists | Fails with strict assertion errors if any untrusted hook or wildcard signer is present |
| `balanced` | Standard production deployments and dApps | Define explicit resource limits, update allowed callers, remove default testnet keys | Fails unless explicit contract allowances and fee caps are provided |
| `permissive` | Local development, sandbox testing, prototyping | Complete rewrite or migration to `balanced` / `strict` before staging/production | Fails production readiness checks with warnings on open wildcards |

## Minimum Edits Before Production

1. **Signer Whitelists**: Replace any wildcard or testnet public keys with hardened operational keys.
2. **Resource & Time Bounds**: Set strict expiration windows and tight resource consumption caps.
3. **Target Validation**: Explicitly enumerate allowed contract IDs; never rely on open routing presets in production environments.
