# Choosing a Policy Preset Safely

When deploying guard policies, selecting the appropriate policy preset is critical to production safety. This guide covers the available presets, their intended use cases, required edits before production, and expected validation behavior.

## Preset Overview

| Preset | Intended Use | Required Edits Before Production | Expected Validation Behavior |
| :--- | :--- | :--- | :--- |
| `deny-all` | Initial baseline / lockdown | Configure explicit allow rules for required contracts and methods | Fails validation with deny-all violations if used without adjustments |
| `permissive-audit` | Non-blocking telemetry and migration monitoring | Elevate audit actions to block before enabling in write paths | Passes validation but logs warnings for unreviewed rules |
| `standard-guarded` | Standard production deployment | Replace placeholder signers and adjust rate limits | Passes validation once signers and thresholds are verified |

## Minimum Edits Before Production

1. Replace any placeholder administrator keys and public key lists.
2. Adjust rate limit windows and thresholds to match expected operational load.
3. Ensure that all critical transaction types are covered by explicit rules rather than relying solely on default-allow behavior.

## Validation Expectations

A deny-all baseline will produce explicit validation failures when tested against standard transactions until the necessary allow rules are added.
