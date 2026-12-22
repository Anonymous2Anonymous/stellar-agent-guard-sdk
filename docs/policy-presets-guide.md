# Choosing a Policy Preset Safely

When deploying guard policies, selecting the appropriate policy preset is critical to ensuring security and correct behavior. This guide details each preset, its intended use, the minimum required edits before production, and the expected validation results.

## Policy Presets Overview

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Result (Deny-All Baseline)
| ------ | ------------ | ------------------------------- | -------------------------------------------- |
| `strict` | High-value mainnet contracts requiring explicit allowlists and strict assertions. | Define explicit contract allowlists, configure trusted signer sets, adjust threshold parameters. | Fails with strict assertion violations if unsigned or unlisted contracts are invoked. |
| `standard` | Typical DApp and DAO deployments balancing usability and security. | Set target contract addresses, configure valid fee bounds, review rate limits. | Fails if transactions exceed default fee or rate limits. |
| `permissive` | Testnet experimentation, local development, and debugging. | None for testnet; must not be used on mainnet without upgrading to `standard` or `strict`. | Passes simulation with warnings on testnet configurations. |

## Validation Baseline

When starting from a deny-all baseline, simulation and policy validation will reject transactions until the required allowlists and constraints are populated. Ensure all adjustments are thoroughly tested using `npm test`.
