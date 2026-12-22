# Choosing a Policy Preset Safely

When deploying guard policies, selecting the correct policy preset is critical for ensuring security and correctness. This guide outlines the available policy presets, their intended use cases, required edits before production, and expected validation behavior.

## Preset Overview

| Preset | Intended Use | Minimum Production Edits | Expected Validation (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-value vaults, production gateways | Customize allowed signers, narrow asset bounds | Denies all transactions by default unless explicit rules permit |
| `permissive` | Development, local testing, staging mocks | Replace wildcard addresses, enforce strict thresholds | Allows unverified flows with warnings until rules are tightened |
| `readOnly` | Monitoring nodes, auditors, telemetry services | Lock down telemetry endpoints, disable state modifications | Rejects any state-changing invocation or transaction |

## Minimum Edits Before Production

1. **Replace Wildcards**: Ensure no `*` or zero-address wildcards remain in signer lists or asset filters.
2. **Enforce Thresholds**: Set explicit multi-signature or approval thresholds appropriate for the deployment risk profile.
3. **Validate Rules**: Run `npm run typecheck` and verify that all policy rules validate correctly against the expected baseline.
