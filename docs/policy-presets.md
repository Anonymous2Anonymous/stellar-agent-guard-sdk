# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production deployment, and expected validation behavior.

## Preset Overview

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Result (Deny-All Baseline) |
| --- | --- | --- | --- |
| `strict` | High-value mainnet contracts | Review and restrict all allowlists; set explicit multisig signers. | Passes strict static checks; fails if any wildcard or unpinned address is present. |
| `standard` | Typical DApp deployments | Configure token contract allowlists; verify rate-limit parameters. | Warns on wildcard signers; requires explicit resource bounds. |
| `permissive` | Local development and testnets only | Do **not** use in production. Must replace with `standard` or `strict`. | Fails production readiness check with unpinned target warnings. |

## Production Readiness Checklist

1. Replace any `permissive` preset usage with `standard` or `strict`.
2. Ensure all contract addresses are explicitly pinned rather than using wildcards.
3. Validate the configuration via `npm run typecheck` and test suites.
