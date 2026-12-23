# runtime/pnpm

Adds a Node/pnpm runtime for development and testing.

## Apply

Copy to the project root:

- `tests/main.test.ts`
- `tests/package/consumer.package-test.ts`
- `tsconfig.json`
- `vite.config.ts`
- `vitest.package.config.ts`

Merge into the matching files:

- `.github/workflows/publish.yml`
- `.github/workflows/test.yml`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `mise.toml`
- `package.json`

## Review

- Replace `package-name` in `vite.config.ts`.

## Dependency updates

- After `pnpm install`, run `pnpm update --latest` to raise dependencies in `package.json` and `pnpm-lock.yaml` to their latest releases; it keeps each specifier's form.
  In an existing project, pass only the added or changed packages.
- `pnpm update --latest` also raises the alias of the minimum TypeScript version, `typescript-6`, to the latest major of `typescript`.
  Set it back to the latest release of its major, keeping the exact specifier, such as `pnpm add -D typescript-6@npm:typescript@6.0.3`; `npm view typescript@6 version --json` lists the releases.
- `pnpm update --latest` also raises `@types/node` to its latest major.
  Set it back to the major of the minimum Node.js version of `engines`, such as with `pnpm add -D @types/node@^24`.
- Run `pnpm dedupe` after every dependency update.

## Notes

- Insert each workflow fragment after `Setup mise` in the base workflow of the same name.
- Insert the Setup section of `CONTRIBUTING.md` before Scripts.
- Replace `bun run` with `pnpm run` in `bootstrap.md`.
- The test workflow fragment assumes the package is installed, built, and tested through pnpm scripts, and runs the `lint:check` script of the linting block.
