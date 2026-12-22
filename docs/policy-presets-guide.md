# Choosing a Policy Preset Safely

When configuring policy guards, selecting the correct preset is critical for deployment safety. This guide outlines each exported policy preset, its intended use case, required edits before production, and expected validation behavior.

## Preset Overview

| Preset Name | Intended Use Case | Required Edits Before Production | Expected Validation Result | Status |
| --- | --- | --- | --- | --- |
| `strict` | Production environments requiring zero-trust posture | Customize allowed signers and asset lists | Passes strict validation; denies all unlisted operations | Reviewed |
| `permissive` | Local development and bootstrapping | Replace wildcard permissions with explicit rules | Fails strict audit; warns on open wildcards | Reviewed |
| `readonly` | Audit nodes and telemetry collectors | Restrict to query-only method invocations | Denies state-mutating transactions | Reviewed |

## Minimum Edits Before Production

1. **Replace Wildcards**: Ensure no wildcard (`*`) contract IDs or method selectors remain in production configurations.
2. **Configure Signers**: Bind policies to explicit cryptographic public keys rather than test stubs.
3. **Set Thresholds**: Adjust gas and value limits to match expected operational bounds.

## Baseline Validation Behavior

A deny-all baseline configuration will produce typed validation failures such as `PolicyViolationError: action explicitly denied by baseline preset` when tested against standard transactions until rules are refined.
