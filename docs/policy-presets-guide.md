# Choosing a Policy Preset Safely

This guide outlines the available policy presets, their intended use cases, required edits before production deployment, and expected validation behavior.

## Overview of Policy Presets

| Preset | Intended Use | Minimum Edits Before Production | Expected Validation Behavior (Deny-All Baseline) |
| --- | --- | --- | --- |
| `strict` | Maximum security, minimal attack surface | Define specific allowed contract IDs and method selectors | Fails validation on any broad wildcard; requires explicit whitelisting |
| `permissive` | Local development and prototyping | Replace all wildcards with scoped rules; remove test signers | Passes initial dev checks but triggers security warnings in CI |
| `audit` | Monitoring and dry-run environments | Restrict logging sinks and tighten signer verification | Reports untrusted origins as audit alerts |

## Minimum Production Edits

1. Remove all placeholder signers and broad wildcard selectors.
2. Ensure explicit contract identifiers are configured for every allowed action.
3. Validate the policy configuration against the strict baseline schema using `npm run check:docs`.
