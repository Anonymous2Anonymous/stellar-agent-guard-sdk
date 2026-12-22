# Choosing a Policy Preset Safely

When securing agents with Stellar Agent Guard, selecting the correct policy preset is crucial. This guide covers each exported preset, its intended use case, required edits before production, and the validation results you should expect.

## Exported Presets and Intended Use

| Preset Name | Intended Use Case |
| --- | --- |
| `STRICT` | Production environments requiring strict allow-lists and least privilege. Rejects all unknown actions. |
| `MODERATE` | Staging and controlled environments with standard monitoring and rate-limiting rules. |
| `PERMISSIVE` | Initial local development, prototyping, and testing where rapid iteration is prioritized. |
| `DENY_ALL` | Baseline testing or emergency lockdown. Blocks all incoming operations. |

## Expected Validation Failures for a Deny-All Baseline

When starting from a `DENY_ALL` or minimal baseline policy, validation checks will flag:
* Unassigned destination contracts.
* Missing rate limit configurations.
* Undefined agent execution identity bounds.

## Minimum Edits Before Production Use

1. **Replace placeholder addresses** with verified contract IDs.
2. **Restrict asset allow-lists** to explicitly required tokens.
3. **Configure strict expiration timestamps** and maximum amount limits.
