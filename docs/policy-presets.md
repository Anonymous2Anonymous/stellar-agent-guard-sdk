# Choosing a Policy Preset Safely

This guide outlines the available policy presets in `src/policy.ts`, their intended use cases, required edits before production deployment, and expected validation behavior.

## Overview of Presets

| Preset Name | Intended Use Case | Description |
|-------------|-------------------|-------------|
| `deny-all` | Baseline security / Lockdown | Rejects all transactions by default. Useful as a strict lockdown or initial integration baseline. |
| `permissive` | Local development / Testing | Allows all traffic. Never use this in production. |
| `standard` | Typical user dApps | Balanced rules for normal token transfers and contract interactions. |

## Expected Validation Failures for a Deny-All Baseline

When evaluating a transaction against a pure `deny-all` baseline, you should expect validation to fail with a typed rejection:

- Error code: `POLICY_DENIED` / `DENY_ALL_ACTIVE`
- Description: The active policy preset explicitly denies all inbound operations.

## Minimum Edits Before Production Use

1. **Replace Permissive Presets**: Ensure `permissive` is never referenced in production configuration.
2. **Customize Allowlist**: Update allowed contract IDs and method selectors in the `standard` or custom policy definitions.
3. **Validate Signatures**: Ensure correct threshold and signer policies are configured.
