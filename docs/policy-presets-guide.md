# Choosing a Policy Preset Safely

When configuring guards, selecting the appropriate policy preset is critical for balancing security and operational requirements.

## Preset Overview

| Preset | Intended Use | Minimum Required Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-value production vaults, treasury controls | Add explicit signer authorizations and whitelist trusted contract IDs | Denies all transactions lacking explicit whitelist match |
| `balanced` | Standard applications, user-facing dApps | Configure rate limits and approved method selectors | Denies unlisted selectors and un-throttled burst calls |
| `permissive` | Local development, testing sandboxes | Not recommended for production; restrict all keys before deployment | Warns on unrestricted access and wildcard signers |

## Minimum Edits Before Production

1. Replace any wildcard signers with exact public keys.
2. Bind rate limits to realistic network throughput.
3. Verify that all expected event topics and payload schemas match the target contract deployments.
