# docs/vitepress

Adds a VitePress documentation site published to GitHub Pages.

## Apply

Copy to the project root:

- `.github/workflows/docs.yml`
- `docs/`

Merge into the matching files:

- `.github/workflows/test.yml`
- `.gitignore`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `contributing/conventions/documentation/user-documentation.md`
- `package.json`
- `tsconfig.json`

## Review

- Replace `package-name`, `description`, `OWNER`, and `REPO` in `docs/` and `package.json` under the same rules as in `base`.
  Write `OWNER` in lowercase in `github.io` URLs.
- After the title of `README.md`, add a paragraph `See the [documentation](https://OWNER.github.io/REPO/).`
- In `bootstrap.md`, step 3:
  - set `--homepage` of `gh repo edit` to `https://OWNER.github.io/REPO/`;
  - at the end of the step, add `gh api --method POST repos/OWNER/REPO/pages -f build_type=workflow` to enable GitHub Pages before the first push.
- GitHub Pages requires a public repository or a paid plan; for another private repository, ask the user before applying this block.

## Notes

- Append the `tsconfig.json` `include` entry to the runtime block's list.
- In `AGENTS.md`, replace the Overview sentence about reading `README.md` with the fragment's sentence, put the Documentation bullet at the start of that section, write "public documentation" instead of "public README" in its other bullets, and append the Checks bullet.
- In `CONTRIBUTING.md`, append the items of the fragment's Scripts section to that section.
- In `contributing/conventions/documentation/user-documentation.md`, insert the fragment's Site section before Content.
- Insert the test workflow fragment after `Test package`.
- With `runtime/pnpm`, replace `bun install --frozen-lockfile` with `pnpm install --frozen-lockfile` in `docs.yml`, and `bun run docs:build` with `pnpm run docs:build` in `docs.yml` and the test workflow.
- With `runtime/pnpm`, add `pnpm-workspace.yaml` with `esbuild: false` under `allowBuilds`, or merge the entry into an existing one.
  pnpm fails the installation while the build script of `esbuild`, a dependency of VitePress, is neither allowed nor denied, and VitePress works without running it.
- With `runtime/pnpm` and `linting/eslint`, also add `vite@5.4.21` under `trustPolicyExclude` of `pnpm-workspace.yaml`.
  The ESLint config adds `trustPolicy: no-downgrade` to this file.
  Under this policy, pnpm rejects this version of Vite, a dependency of VitePress.
  Its provenance shows that the publishing workflow of Vite built it from the tag `v5.4.21`.
- Keep `docs.yml` on the same `actions/checkout` and mise versions as `test.yml`.
