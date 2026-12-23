# linting/eslint

Adds ESLint linting and formatting.

## Apply

Copy to the project root:

- `eslint.config.js`

Merge into the matching files:

- `.vscode/`
- `lefthook.yml`
- `package.json`

Merge this block's TypeScript dependencies after the base block.
Keep `typescript@~6.0.3` as the JavaScript API used by `typescript-eslint`, which does not support TypeScript 7.
The `update --latest` command of the runtime block raises it to 7: set it back to the latest release of 6.0, such as with `bun add -d typescript@~6.0.3` or `pnpm add -D typescript@~6.0.3`.
The package test checks the package with `@typescript/native`, as `base/BLOCK.md` describes.
With the `runtime/pnpm` block, `@typescript/native` also provides `tsc` for the `types` script.
