# Policy Presets Guide

This guide describes the reviewed policy presets available in `src/policy.ts`, their intended deployment contexts, required edits before production use, and the validation outcomes you should expect.

## Summary Table of Presets

| Preset | Intended Use | Validation Result on Baseline | Minimum Edits Before Production ||
|---|---|---|---||
| `strict` | High-value treasuries / mainnet production | Pass | Configure target contract allowlist, explicit admin keys ||
| `moderate` | Standard agent operations and recurring flows | Pass | Set per-transaction caps and authorised signers ||
| `permissive` | Local development and staging integration tests | Pass | Restrict caps, disable simulation bypasses ||
| `denyAll` | Lockdowns, emergency pauses, and initial test baselines | Fail (`DENY_ALL_ACTIVE`) | Add explicit permit rules for required operations ||

## Detailed Breakdown

### 1. `denyAll`
- **Intended Use**: Default secure-offline or emergency lockdown state.
- **Expected Validation**: Fails with `DENY_ALL_ACTIVE` or equivalent deny rule.
- **Production Edits**: Never use raw `denyAll` in production without appending specific allow rules for authorized agent methods.

### 2. `strict`
- **Intended Use**: High-security treasury agents managing significant value.
- **Expected Validation**: Clean pass under strict evaluation.
- **Production Edits**: Bind exact Soroban contract addresses and verify multi-sig admin credentials.

### 3. `moderate`
- **Intended Use**: General automation agents requiring standard velocity limits.
- **Expected Validation**: Clean pass.
- **Production Edits**: Tune rate limits and spending caps to match operational budgets.

### 4. `permissive`
- **Intended Use**: Local testing and testnet prototyping.
- **Expected Validation**: Clean pass.
- **Production Edits**: Upgrade to `strict` or `moderate` before deploying against mainnet.
