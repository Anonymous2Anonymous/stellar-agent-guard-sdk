# Choosing a Policy Preset Safely

This guide outlines the available policy presets in the SDK, their intended use cases, required edits before production, and expected validation results.

## Overview of Presets

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Result (Deny-All Baseline) |
| --- | --- | --- | --- |
| `strict` | Production highest-security environments | Review and restrict specific asset allowances | Passes with zero unreviewed warnings |
| `permissive` | Local development and staging | Replace all wildcard signers and permissive rules | Fails validation with unconstrained signer warnings |
| `default` | Standard baseline deployments | Add explicit timeout and rate-limit rules | Fails validation on missing production audit log config |

## Required Edits Before Production

1. Replace any development or test signers with production hardware keys or multi-sig signers.
2. Ensure rate-limiting and maximum gas bounds are explicitly set.
3. Validate the configuration using `npm run typecheck` and the SDK validation utilities.
