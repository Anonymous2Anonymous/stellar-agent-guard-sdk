# API reference

<a id="reason-messages-issue-96"></a>
<a id="describing-a-policy-issue-343"></a>

The API reference is generated from `src/index.ts` with TypeDoc. Generated HTML is written to `docs/api/` and is not committed to git or included in the npm package.

## Regenerating the API reference

Run:

```bash
npm run docs:api
```

Regenerate the API reference whenever you add, remove, or change the public API exposed from `src/index.ts` (for example exported functions, types, interfaces, or their JSDoc comments). The TypeDoc build is configured to fail when an exported symbol is missing documentation, so update the JSDoc before regenerating.

The generated output is ignored by git via `docs/.gitignore` and excluded from the package via `docs/.npmignore`.
