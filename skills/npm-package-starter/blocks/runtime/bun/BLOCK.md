# runtime/bun

Adds a Bun runtime for development and testing.

## Apply

Copy to the project root:

- `tests/main.test.ts`
- `tests/package/consumer.package-test.ts`
- `tsconfig.json`

Merge into the matching files:

- `.github/workflows/publish.yml`
- `.github/workflows/test.yml`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `mise.toml`
- `package.json`

## Review

- Replace `package-name` in `tests/package/consumer.package-test.ts`.

## Dependency updates

- After `bun install`, run `bun update --latest` to raise dependencies in `package.json` and `bun.lock` to their latest releases; it keeps each specifier's form.
  In an existing project, pass only the added or changed packages.
- `bun update --latest` also raises the alias of the minimum TypeScript version, `typescript-6`, to the latest major of `typescript`.
  Set it back to the latest release of its major, keeping the exact specifier, such as `bun add -d typescript-6@npm:typescript@6.0.3`; `npm view typescript@6 version --json` lists the releases.
- Run `bun dedupe` after every dependency update.

## Notes

- The `types` script replaces the base script that runs `tsc`.
  Keep `typescript` in `devDependencies`, because tsdown uses it to generate declarations.
- When the project runs `vue-tsc` or `nuxt typecheck`, use the latest `typescript` 6.x and keep `bun check` for the other type checks.
  `typescript` 7 does not provide the JavaScript API of `typescript` 6, which `vue-tsc` requires.
- Insert each workflow fragment after `Setup mise` in the base workflow of the same name.
- Insert the Setup section of `CONTRIBUTING.md` before Scripts.
- The test workflow fragment runs the `lint:check` script of the linting block.
- Keep `paths` in `tests/tsconfig.json` itself, even when the project declares them in the `tsconfig.json` that it extends.
  Bun reads `paths` only from the nearest config, not from an extended one, and otherwise resolves an import of the package by name to its build through `exports`, so tests run against a stale `dist`.
