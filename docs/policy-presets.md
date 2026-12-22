# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production deployment, and the validation results you should expect.

## Preset Overview

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Result (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-value mainnet contracts / treasury deployments | None if fully specified; restrict signers and explicit allowed callers. | Pass when fully configured; rejects unlisted entrypoints. |
| `standard` | Typical application smart contracts | Define allowed methods, configure rate limits, specify trusted callers. | Pass with standard rules; warns on loose parameter bounds. |
| `permissive` | Local testing, CI environments, and sandbox exploration | Disable for any public network; restrict all scopes and add explicit authorization checks. | Fails production strict checks; passes development checks. |

## Detailed Guidelines

### 1. `strict` Preset
- **Intended Use**: Designed for production mainnet deployments where capital or critical state is at risk.
- **Required Edits**: Verify that all entrypoints are explicitly whitelisted and that fallback or wildcard matchers are removed. Ensure multi-signature or governance constraints are enforced.
- **Validation**: Running `npm run check:docs` or policy validation will succeed only when all strict constraints are satisfied.

### 2. `standard` Preset
- **Intended Use**: Suitable for general-purpose decentralized applications with standard operational flows.
- **Required Edits**: Adjust rate limiting thresholds, configure specific contract identifiers, and review trusted caller lists.
- **Validation**: Yields valid checks for standard application flows but flags any unconstrained parameter types.

### 3. `permissive` Preset
- **Intended Use**: Strictly for local development, unit testing, and sandbox experimentation.
- **Required Edits**: Must never be deployed to production. Transition to `standard` or `strict` prior to any network deployment.
- **Validation**: Will fail production readiness gates and strict policy validation suites.
