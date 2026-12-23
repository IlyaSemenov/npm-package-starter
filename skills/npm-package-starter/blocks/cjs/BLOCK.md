# cjs

Adds CommonJS output alongside the default ESM output.

## Apply

Copy to the project root:

- `tests/package/fixtures/commonjs.cts`

Merge into the matching files:

- `package.json`
- `tests/package/consumer.package-test.ts`
- `tsdown.config.ts`

## Review

- Replace `package-name` in `tests/package/fixtures/commonjs.cts`, and adapt the fixture when the package replaces the sample `square`.
- Remove `The package is published as ESM only.` from the install section of `README.md` and, with `docs/vitepress`, of `docs/getting-started.md`.

## Remove

When migrating back to ESM-only:

- In `package.json`, restore `exports["."]` and `types` from `base/package.json`, and remove `main` and `module`.
- In `tsdown.config.ts`, restore `format` and `attw.profile` from `base/tsdown.config.ts` before building.
- Remove `tests/package/fixtures/commonjs.cts` and the test that runs it.
- Restore the sentence about ESM in the install sections of the user documentation.
- Do not rely on the base tsdown build to replace stale CommonJS package fields.

## Notes

- Apply this block after the runtime block, which adds `tests/package/consumer.package-test.ts`, and append the test from this block to that file.
- The block's tsdown config overrides the base format with dual CJS and ESM output.
- The strict attw profile validates both module formats.
