# Scaffold Workflow

Assemble a new package from the starter blocks.
Use the package name from the user request; if it is missing and cannot be derived from the target directory, ask before filling package metadata.

## Default stack

1. `blocks/base/`
2. `blocks/runtime/bun/`
3. `blocks/linting/oxc/`

The default package publishes ESM only, and the maintainer releases it from a terminal.
Apply `blocks/cjs/` immediately after the runtime block when the package must also publish CommonJS output.
Apply `blocks/ci/postgres/` after the default stack when the package tests need PostgreSQL in CI.
Apply `blocks/docs/vitepress/` last when the package needs a documentation site.

## Workflow

1. Confirm the target directory. Default: current working directory.
2. If the target directory is not a git repository yet, run `git init .`.
3. Apply the blocks in order, copying full files and merging same-path fragments.
4. Normalize merged configuration files after the complete selected block stack is assembled:
   - In `.vscode/*.json`, merge arrays without duplicates, sort string arrays alphabetically, and recursively sort object keys alphabetically.
   - In `mise.toml`, order tables as `[settings]`, its subtables, and then `[tools]`, and sort keys alphabetically within each table.
   - In `package.json`, insert `packageManager`, followed by `devEngines` with `runtime/pnpm`, immediately after `version`; skip this with `linting/oxc`, because oxfmt orders all `package.json` fields.
5. Resolve project and user metadata from explicit user input or reliable authenticated sources:
   - package name, author, and description
   - current year for the license notice
   - npm username
   - GitHub `OWNER/REPO`
   - repository visibility
   - repository topics
6. Replace the `package-name`, `author`, `description`, `YEAR`, `NPM_USER`, `OWNER`, `REPO`, `REPOSITORY_VISIBILITY`, and `REPOSITORY_TOPICS` placeholders.
7. Resolve publish-critical metadata:
   - If the repository owner can be derived from a reliable source, replace `OWNER`.
   - Otherwise ask the user before filling `repository.url` or any other publish-critical field.
8. Customize `bootstrap.md` for the resolved project, user, runtime, repository state, and repository visibility.
   - Leave no unresolved or example placeholders.
   - Add `/bootstrap.md` to `.git/info/exclude`, never to the committed `.gitignore`; the checklist removes this rule during its final cleanup.
   - Verify that `git check-ignore bootstrap.md` succeeds.
   - If the GitHub repository or remote already exists, replace the repository-creation command with commands matching the actual state.
9. Run `mise trust`.
10. Run `mise install`.
11. Install the dependencies with the package manager of the runtime block, then update and deduplicate them as described in its `BLOCK.md`.
12. Run `mise lock`.
13. Run the `test`, `types`, `lint`, `build`, and `test:package` scripts; when `docs/vitepress` is applied, also run `docs:build`.

## Report

Always tell the user:

- which blocks were applied
- which versions were resolved newer than the block versions
- whether `git init` was needed
- which placeholders or publish-critical fields still need review
- whether `bootstrap.md` was fully customized and remains ignored by Git
- that all remaining repository and npm setup continues from `bootstrap.md`
- whether `mise trust`, `mise install`, the installation of dependencies, `mise lock`, test, types, lint, build, and the package test passed
- whether the docs build passed, when `docs/vitepress` is applied

## Constraints

- Never guess repository owners or publish URLs.
- Stop if a required block or fragment is missing.
