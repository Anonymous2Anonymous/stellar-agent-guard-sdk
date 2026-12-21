# Choosing a Policy Preset Safely

`POLICY_PRESETS` gives reviewed starting points for configuring a guarded smart account. This guide explains which preset fits which deployment, what must be changed before production use, and the validation results you should expect.

## Overview of Exported Presets

| Preset | Intended Use | Default Limits / Setup | Required Edits Before Production | Expected Deny-All Validation Failures | Reference / Cookbook |
| --- | --- | --- | --- | --- | --- |
| `singleRecipientPayer` | Payer agent sending a single approved asset to a single allowlisted address. | 250 stroops per-tx, 1,000 stroops window (24h), 1 asset, 1 recipient, `allow_any_recipient: false`. | Replace asset and recipient addresses with your production StrKey addresses. Adjust caps to task bounds. | `per_tx_cap_exceeded`, `asset_not_allowed`, `recipient_not_allowed` | [Policy Cookbook: Single-recipient payer](policy-cookbook.md#1-single-recipient-payer) |
| `hourlyCappedTradingAgent` | DEX trading agent calling allowed swap functions with rate and volume caps. | 5,000 stroops per-tx, 12,000 stroops window (1h), 1 asset, 1 recipient, 1 protocol (`swap`). | Replace asset, recipient, and DEX protocol contract addresses. Adjust call limits and caps. | `per_tx_cap_exceeded`, `protocol_not_allowed`, `function_not_allowed` | [Policy Cookbook: Hourly-capped trading agent](policy-cookbook.md#2-hourly-capped-trading-agent) |
| `stagedRollout` | Policy scheduled for a future activation window with strict limits. | 100 stroops per-tx, 500 stroops window (1h), active between explicit timestamps. | Update `active_from` and `active_until` timestamps to your rollout schedule, and set correct asset/recipient addresses. | `outside_active_window`, `per_tx_cap_exceeded` | [Policy Cookbook: Staged rollout](policy-cookbook.md#3-staged-rollout) |
| `treasuryWithPause` | Deliberately paused policy kept warm for emergency or admin stops. | 10,000 stroops per-tx, 50,000 stroops window (24h), `paused: true`. | Set target asset and treasury recipient addresses, clear `paused` when ready for live execution. | `paused`, `per_tx_cap_exceeded` | [Policy Cookbook: Treasury with pause](policy-cookbook.md#4-treasury-with-pause) |

## Deny-All Baseline & Validation Failures

Starting from `DEFAULT_GUARD_POLICY` (deny-all), any attempt to execute a transaction or transfer without widening the policy will trigger expected validation and interception failures:

- **`no_policy` or `unauthorized`**: If no policy is configured on the guard contract.
- **`asset_not_allowed`**: The target SAC token is not present in the policy's `assets` allowlist.
- **`recipient_not_allowed`**: The destination account or contract recipient is not in `recipients` and `allow_any_recipient` is `false`.
- **`per_tx_cap_exceeded`**: Transaction amount exceeds `per_tx_cap`.
- **`window_cap_exceeded`**: Cumulative rolling window spend exceeds `window_cap`.
- **`protocol_not_allowed` / `function_not_allowed`**: Contract invocation targets a contract or function not explicitly allowlisted.
- **`paused`**: The policy or guard is paused (`paused: true`).
- **`outside_active_window`**: Current ledger timestamp is outside `active_from` and `active_until` bounds.

## Minimum Edits Before Production

1. **Replace Testnet Addresses**: Swap out placeholder fixture addresses (`CAPADGE…`, `CDCYDG…`, `GAOBCR…`, `GBRPYH…`, `CAJJZT…`) for your production contract and account StrKeys.
2. **Right-Size Caps**: Review `per_tx_cap`, `window_cap`, and `window_secs` against actual operating budgets. Never deploy default caps without calculating worst-case daily drainage.
3. **Configure Dead-Man Switch**: Ensure `dms_grace_secs` is set appropriately for your heartbeat monitoring cadence (e.g., 604,800 seconds for 7 days).
4. **Run Policy Validation**: Validate your final policy using `validateGuardPolicy(policy, { guardAddress })` or `validateGuardPolicyAgainstSchema()` before broadcasting `submitSetPolicy()`.

```ts
import { validateGuardPolicy, unsafeContractAddress } from "stellar-agent-guard-sdk";
import { singleRecipientPayer } from "../examples/policy-cookbook.ts";

const guardAddress = unsafeContractAddress(
  "CAPADGEK457RHKN4RYVUMDJTFHDSG7R5HREQONKLYK7MFKC5WFENPP44"
);

const failures = validateGuardPolicy(singleRecipientPayer, { guardAddress });
if (failures.length > 0) {
  throw new Error(`Policy validation failed: ${JSON.stringify(failures)}`);
}
```
