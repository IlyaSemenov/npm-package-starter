# base

Provides the starting package that other blocks build on.

The maintainer releases pending changesets on demand with changesets-release: it runs in a terminal, versions the package, pushes the release commit, and dispatches the publishing workflow, which publishes to npm with trusted publishing and provenance, pushes the tag, and creates a GitHub Release.

## Apply

Copy to the project root:

- `.changeset/`
- `.editorconfig`
- `.github/`
- `.gitignore`
- `.markdownlint.yaml`
- `.vscode/`
- `AGENTS.md`
- `backlog.md`
- `bootstrap.md`
- `CLAUDE.md`
- `CONTRIBUTING.md`
- `contributing/`
- `LICENSE`
- `lefthook.yml`
- `mise.toml`
- `package.json`
- `README.md`
- `src/`
- `tests/`
- `tsdown.config.ts`

## Review

- Replace `package-name` in `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `contributing/decisions/`, `package.json`, `.changeset/README.md`, `.changeset/initial-release.md`, `tests/tsconfig.json`, and `tests/package/fixtures/`.
- Replace `OWNER` and `REPO` in `package.json` only when the GitHub repository is known from a reliable source.
- Replace `YEAR` and `author` in `LICENSE`.
- Fill in `description` and `author`, including the `description` placeholder in `AGENTS.md`.
- Replace `package-name`, `author`, `description`, `NPM_USER`, `OWNER`, `REPO`, `REPOSITORY_VISIBILITY`, and `REPOSITORY_TOPICS` in `bootstrap.md`.
  `REPOSITORY_TOPICS` is a comma-separated list of topics selected for the package.
- For a private repository, keep the `npm` environment commands of `bootstrap.md` step 3 only when the owner's GitHub plan supports environments in private repositories; otherwise remove them with their paragraph.

## Notes

- The base package builds and publishes ESM only.
- Apply the `cjs` block when consumers also require CommonJS output.
- In a test workflow with several jobs, add the `if` condition of the `test` job to every job that does not depend on a conditioned one.
- Keep `npx --no changesets-release ci` with every runtime: changesets-release finds the publishing workflow by the text `changesets-release ci`.
- Keep `publish.yml` on the same `actions/checkout` and mise versions as `test.yml`.
- Pin every GitHub Action in the project's workflows to a commit as the blocks do, including actions that only the project uses.
- Add a `release:check` script only for checks that the test workflow does not run, and remove one that repeats them: changesets-release waits for the CI of the released commit before publishing.
- Keep `"commit": false` in `.changeset/config.json`, which changesets-release requires.
- `node` in `mise.toml` provides Node.js and npm, which changesets-release runs on locally and the publishing workflow publishes with.
  npm-consumer uses the same npm to pack the package.
- Set the version in the `$schema` URL of `.changeset/config.json` to the version of `@changesets/config` that the installed `@changesets/cli` resolves, as `changeset init` writes it, rather than the latest `@changesets/config`.
- `repository.url` is publish-critical metadata. If `OWNER/REPO` cannot be derived reliably, ask instead of guessing.
- The `Release status` section of `AGENTS.md` applies only to a package that has not been released; omit it from a released package.
- The rule of `.changeset/README.md` for breaking changes before 1.0 applies only to a package before 1.0; omit it from a package at 1.0 or later.
- The runtime blocks add the package test, which uses [npm-consumer](https://github.com/IlyaSemenov/npm-consumer) and the consumer fixtures of `tests/package/fixtures/`; adapt the fixtures when the package replaces the sample `square`.
  When the fixtures need an optional peer dependency of the package or an extra package, such as a database driver, list it in `dependencies` of `createConsumer`: npm-consumer adds neither by itself.
  When the declarations of a dependency have errors of their own, list it in `ignoreDependencyErrors` of the check rather than enable `skipLibCheck`, which would also skip the declarations of the package and of the consumer.
  Turn off `exactOptionalPropertyTypes` in `compilerOptions` of the check only when the types of a dependency are incompatible with it in a use that the fixtures need, and give the reason in a comment.
- When a tool of the project requires `typescript` 6.x, such as `typescript-eslint` or `vue-tsc`, also install TypeScript 7 as `@typescript/native`, with the specifier from `linting/eslint/package.json`, and replace the compiler `typescript` with `@typescript/native` in `tests/package/consumer.package-test.ts`: otherwise both of its checks run TypeScript 6.
- Tool installation and lockfile generation happen after the full block stack is assembled.
- Other blocks may extend files from this block by merging same-path fragments or by adding more files alongside the base ones.
