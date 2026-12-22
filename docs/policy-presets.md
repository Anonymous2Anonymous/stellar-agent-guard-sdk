# Choosing a Policy Preset Safely

When deploying guard policies, selecting the correct policy preset is crucial for production security. This guide details each exported preset, its intended use, required edits, and expected validation results.

## Preset Overview

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-value production vaults | Review signers, adjust timelocks, confirm asset whitelists | Denies all transactions unless explicitly permitted by rule store. |
| `balanced` | Standard DAO or treasury | Define authorized callers, set rate limits, verify token contract addresses | Denies un-whitelisted contract invocations and unrecognized method selectors. |
| `permissive` | Development and testing only | **Never use in production without hardening.** Must convert to `balanced` or `strict`. | Warns on missing constraints; allows unsigned test transactions in dev mode. |

## Minimum Edits Before Production

1. **Signer Configuration**: Replace all placeholder public keys with audited production keys.
2. **Timelock Thresholds**: Ensure timelocks match institutional governance requirements.
3. **Asset Whitelists**: Explicitly declare permitted token contract addresses.

## Validation

Run `npm run typecheck` and `npm test` to verify that your chosen preset satisfies all type checks and policy constraints.
