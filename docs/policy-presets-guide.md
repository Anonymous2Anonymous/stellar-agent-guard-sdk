# Choosing a Policy Preset Safely

This guide outlines the intended use, baseline validation behavior, and required pre-production edits for each policy preset in the SDK.

## Preset Overview

| Preset | Intended Use | Baseline Validation Result | Minimum Edits Before Production |
|---|---|---|---|-
| `deny-all` | Secure default / locked-down staging | Fails closed on all invocations | Add explicit allow rules for permitted contracts/methods |
| `per-tx-cap` | Value-limited autonomous execution | Fails if spending exceeds the cap | Set correct threshold and token whitelist |
| `allowlist` | Controlled contract interaction | Fails if target contract is not listed | Populate target contract addresses |

## Validation Behavior

Using the `deny-all` baseline without modifications will produce validation failures on any policy evaluation request, reflecting its secure-by-default stance.
