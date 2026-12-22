# Choosing a Policy Preset Safely

When configuring governance guard policies, selecting the appropriate preset is critical for ensuring runtime safety while avoiding unnecessary deployment friction. This guide details each exported policy preset, its intended use, required edits before production, and expected validation results.

## Preset Overview

| Preset Name | Intended Use | Baseline Validation Failure | Minimum Edits Before Production | Expected Validation Result |
| :--- | :--- | :--- | :--- | :--- |
| `DEFAULT_POLICY` | General development and local testing | Denies unsigned transactions and loose assertions | Add explicit signer whitelist, enable strict TTL bounds | Pass with valid production keys and bounds |
| `STRICT_POLICY` | High-value mainnet deployments and treasury guards | Denies all arbitrary invocations and unverified contracts | Configure authorized contract allowlist and time locks | Pass with verified multi-sig and locked parameters |
| `PERMISSIVE_POLICY` | Staging environments, debugging, and migration tests | Denies production safety invariants | Replace testnet network passphrase, tighten rate limits | Pass under designated staging boundaries |

## Detailed Breakdown

### 1. `DEFAULT_POLICY`
- **Intended Use**: Designed for rapid prototyping, CI testing, and local network verification.
- **Required Edits**: 
  - Replace development seed phrases with production HSM key references.
  - Enforce explicit contract method invocation allowlists.
  - Set concrete expiry block heights.
- **Validation Behavior**: Running a deny-all baseline validation against this preset without edits will trigger failures on loose signatures and unconstrained transaction lifetimes.

### 2. `STRICT_POLICY`
- **Intended Use**: Production deployments controlling treasury funds, token minting, or privileged role management.
- **Required Edits**:
  - Populate the `authorizedCallers` array with audited contract hashes.
  - Configure quorum thresholds for multi-signature verification.
- **Validation Behavior**: Fails immediately if any field permits wildcard matching or lacks a validated cryptographic signature.

### 3. `PERMISSIVE_POLICY`
- **Intended Use**: Pre-production staging and integration environments where diagnostic logging and relaxed gas ceilings are required.
- **Required Edits**:
- **Validation Behavior**: Acts as a transitional guardrail; must be promoted to `STRICT_POLICY` before mainnet release.

## Verification

Ensure all custom policy configurations type-check correctly by running:

```bash
npm run check:docs
```
