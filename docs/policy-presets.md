# Choosing a Policy Preset Safely

When deploying guard policies, selecting the correct policy preset is essential for ensuring application security and correctness. This guide details each exported preset, its intended use case, the minimum required edits before production use, and the expected validation results.

## Exported Presets Overview

| Preset Name | Intended Use | Minimum Edits Before Production | Expected Validation Result (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | Production environments requiring zero-trust posture | Customize allowed signers and asset lists | Fails closed on any unlisted transaction or interaction |
| `permissive` | Local development and diagnostic testnets | Review warning thresholds, restrict target contracts | Warns and logs, but permits unlisted paths |
| `readonly` | Audit, simulation, and read-only observers | Restrict invocation methods to non-state-changing queries | Fails closed on any transaction proposing state modifications |

## Minimum Edits Before Production Use

1. **Signer Whitelisting**: Replace wildcard signers with explicit cryptographic public keys.
2. **Asset Boundary Definition**: Declare exact asset contract IDs that the policy is permitted to touch.
3. **Threshold Tuning**: Adjust rate limits and transaction value bounds to match your operational risk profile.

## Validation Results

Running `npm run check:docs` and validating against a deny-all baseline will produce expected validation rejections for any unconfigured policy vector, ensuring that safety invariants hold prior to deployment.
