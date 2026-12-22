# Choosing a Policy Preset Safely

When configuring the Stellar Agent Guard SDK, choosing the right policy preset is crucial for production security and operational stability. This guide outlines the available policy presets defined in `src/policy.ts`, their intended use cases, required edits before production, and expected validation results.

## Preset Overview

| Preset Name | Intended Use | Baseline Validation Failure | Minimum Required Edits | Expected Production Validation |
| --- | --- | --- | --- | --- |
| `DEFAULT` | General purpose balanced security guardrails | None / Standard rules | Review allowed contracts against your application scope | Passes all standard checks |
| `STRICT` | High-value vaults, treasury protocols, and administrative agents | Strict audit/signature failures if unconfigured | Define explicit multi-sig thresholds and strict signers | Passes strict compliance verification |
| `DEVELOPMENT` | Local sandbox testing and CI pipelines | Loose checks, warnings instead of hard blocks | Must be replaced with `DEFAULT` or `STRICT` prior to deployment | Fails production readiness check if deployed as-is |
| `DENY_ALL` | Maximum security lockdown / Emergency circuit breaker | Fails all general transaction evaluations due to zero allowlists | Populate explicit allowlists for authorized contracts and methods | Passes once permitted operations are explicitly added |

## Detailed Breakdown

### 1. `DEVELOPMENT`
- **Intended Use:** Local sandboxes, testnets, and ephemeral CI runs.
- **Required Edits:** Never deploy to mainnet. Swap out for `DEFAULT` or `STRICT` before releasing.

### 2. `DEFAULT`
- **Intended Use:** Standard dApps and agent architectures needing balanced protection.
- **Required Edits:** Inspect the default allowed contract addresses and ensure your specific contract interactions are included.

### 3. `STRICT`
- **Intended Use:** Autonomous agents holding significant assets or exercising high privileges.
- **Required Edits:** Configure mandatory signer lists, strict rate limits, and custom assertions.

### 4. `DENY_ALL`
- **Intended Use:** Emergency locks or starting points for building custom allowlists from scratch.
- **Expected Validation Failures:** Evaluating any transaction will trigger immediate policy denial because no operations are permitted by default.
- **Required Edits:** Explicitly specify allowed contract IDs and method selectors before enabling in production.
