# Choosing a Policy Preset Safely

When configuring policies for your deployment, selecting the correct policy preset is crucial for balancing security and operational functionality.

## Preset Overview and Intended Use

| Preset | Intended Use | Minimum Required Edits Before Production | Expected Validation Failure (Deny-All Baseline) |
| --- | --- | --- | --- |
| `strict` | High-security financial & vault contracts | Customize admin principals, whitelist approved assets | `ERR_UNAUTHORIZED_CALLER` / `ERR_EXCEEDED_LIMIT` |
| `standard` | General-purpose business logic contracts | Adjust rate limits, define allowed cross-contract targets | `ERR_RATE_LIMIT_EXCEEDED` |
| `permissive` | Development, testing, and staging environments | Replace all placeholder keys, enable strict logging, enforce signing | `ERR_PERMISSIVE_MODE_ACTIVE` |

## Minimum Edits Before Production

1. **Replace Principal Identifiers**: Never deploy with placeholder or test contract IDs.
2. **Configure Rate Limits**: Adjust default thresholds to match your projected transaction volume.
3. **Review Whitelists**: Explicitly declare permitted cross-contract call destinations.

## Validation Results

When running the deny-all baseline validation against these presets, expect clear typed rejections (such as `ERR_UNAUTHORIZED_CALLER`) rather than uncaught exceptions.
