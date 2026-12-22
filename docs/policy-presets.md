# Choosing a Policy Preset Safely

This guide outlines the available policy presets, their intended use cases, required modifications before production, and expected validation results.

## Overview of Presets

| Preset | Intended Use | Minimum Edits Required | Expected Validation Result (Deny-All Baseline) |
| :--- | :--- | :--- | :--- |
| `strict` | High-security mainnet deployments | Review signer allowlists, enable rate-limiting | Deny-all fails until specific allowed signers/actions are added. |
| `permissive` | Local development and staging testing | Replace wildcard matchers with explicit contracts | Passes default dev checks with warnings on wildcards. |
| `standard` | Balanced production default | Configure explicit contract whitelist and time bounds | Fails until contracts and time bounds are defined. |

## Required Edits Before Production

1. Remove any wildcard contract selectors.
2. Ensure strict time bounds are configured.
3. Verify signers match authorized multi-sig or key management addresses.
