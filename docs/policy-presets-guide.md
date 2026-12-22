# Choosing a Policy Preset Safely

`POLICY_PRESETS` gives reviewed starting points for configuring agent guardrails. This page covers which preset fits which deployment and the mandatory edits required before production use.

## Available Presets

| Preset Name | Intended Use | Baseline Validation Failures | Minimum Edits Before Production | Expected Validation Result |
| --- | --- | --- | --- | --- |
| `denyAll` | Watch-only or inert accounts | None (already strict) | Add asset allowlists if permitting observation | Clean validate |
| `standardPayer` | Single-recipient payment agent | `empty_vector_noop` if unconfigured | Configure allowlisted recipients and asset address | Clean validate |
| `tradingAgent` | DEX and swap interactions | `empty_vector_noop`, missing protocol rules | Add target DEX contract addresses and trading caps | Clean validate |

## Deny-All Baseline Validation Failures

Starting from a deny-all baseline without specifying required assets or recipients triggers schema and rule validation errors such as `empty_vector_noop` or `asset_not_allowed`.

## Minimum Production Edits

1. Replace all placeholder fixture StrKey addresses with your actual contract and account addresses.
2. Adjust transaction and rolling window caps to match operational risk appetite.
3. Verify policy compliance via `npm run typecheck` and `npm test`.
