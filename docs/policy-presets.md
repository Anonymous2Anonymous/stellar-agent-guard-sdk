# Choosing a Policy Preset Safely

This guide outlines the available policy presets in `src/policy.ts`, their intended use cases, minimum required edits before production deployment, and the validation outcomes you should expect.

## Available Presets

| Preset | Intended Use | Minimum Edits Before Production | Expected Baseline Validation Result |
|---|---|---|---|
| `denyAll` | Strict baseline / testing | Add explicit allow rules for required contracts and methods | Deny all calls with `policy_denied` |
| `permissive` | Development / local testing | Replace wildcard allow rules with explicit signer/contract permissions | Pass with warnings about unconstrained scopes |
| `standard` | Production standard agent | Configure specific per-tx and per-interval caps, approve trusted caller accounts | Pass when within authorized caps and caller lists |

## Minimum Edits Before Production

1. **Review and replace wildcards**: Never deploy `permissive` or unmodified baseline templates without bounding contract IDs.
2. **Configure rate and value caps**: Ensure numerical thresholds match operational risk tolerances.
3. **Test with strict validation**: Run `npm run typecheck` and verify simulation outcomes locally.
