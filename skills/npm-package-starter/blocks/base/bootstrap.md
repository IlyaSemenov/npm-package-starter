# Bootstrap package-name

This local checklist creates the GitHub repository for `package-name` and sets up its publishing in two phases:

1. Initial publication: the maintainer publishes the first version from a terminal with `bun run release --publish=local`.
2. First update: configure npm trusted publishing, so that `bun run release` publishes this and later versions from GitHub Actions with provenance.

npm trusts a publishing workflow only for a package that already exists, so the first version is published from a terminal.
Run phase 2 only when the first update is ready to release, even if that is years after phase 1.
A new trusted publisher expires unless it publishes within two days, so it cannot be configured in advance.

Do not commit this file.
It is excluded by `.git/info/exclude` until the final cleanup.

- Author: author
- npm account: `NPM_USER`
- npm package: `package-name`
- GitHub repository: `OWNER/REPO`

## Phase 1: Initial publication

### 1. Check authentication

The commands below must show the expected GitHub and npm accounts.

```sh
gh auth status
npm whoami
```

Expected npm account: `NPM_USER`.

### 2. Create the initial commit

`bootstrap.md` must not appear in the staged files.

```sh
git check-ignore bootstrap.md
git branch -M main
git add .
git status --short
git commit -m "Initial commit"
```

### 3. Create and configure the GitHub repository

```sh
gh repo create OWNER/REPO \
  --REPOSITORY_VISIBILITY \
  --source=. \
  --remote=origin

gh repo edit OWNER/REPO \
  --description "description" \
  --homepage "https://www.npmjs.com/package/package-name" \
  --add-topic REPOSITORY_TOPICS
```

Limit the `npm` environment of the publishing workflow to `main`, so that a workflow run on another branch cannot publish.

```sh
gh api --method PUT repos/OWNER/REPO/environments/npm \
  -F 'deployment_branch_policy[protected_branches]=false' \
  -F 'deployment_branch_policy[custom_branch_policies]=true'

gh api --method POST repos/OWNER/REPO/environments/npm/deployment-branch-policies \
  -f name=main \
  -f type=branch
```

### 4. Push the initial commit

Push the initial commit and wait for the test workflow to pass.
`gh run watch` needs the ID of the run outside an interactive terminal; the run appears a few seconds after the push, so repeat the command of `run_id` while it is empty.

```sh
git push -u origin main
run_id=$(gh run list --commit "$(git rev-parse HEAD)" --workflow test.yml --json databaseId --jq '.[0].databaseId')
gh run watch "$run_id" --exit-status
```

### 5. Remove the release status

The `Release status` section of `AGENTS.md` keeps the history to the amended initial commit while the package has no users; after the initial release, every change needs a commit of its own, and a change that needs a release also needs a changeset, as `.changeset/README.md` describes.
The initial release is `package-name@1.0.0`, so the rule of `.changeset/README.md` for breaking changes before 1.0 no longer applies either.
If the user wants to keep amending the initial commit before publishing, stop and tell them to resume `bootstrap.md` at this step when they are ready to publish.

Remove the section and the rule, amend the initial commit, push it, and wait for the test workflow as in step 4.

```sh
git commit --amend --no-edit AGENTS.md .changeset/README.md
git push --force-with-lease origin main
run_id=$(gh run list --commit "$(git rev-parse HEAD)" --workflow test.yml --json databaseId --jq '.[0].databaseId')
gh run watch "$run_id" --exit-status
```

### 6. Preview the initial release

```sh
bun run release --dry-run --publish=local
```

The preview must show the release of `package-name@1.0.0` without warnings.
Fix the cause of any warning and repeat the preview.

### 7. Report to the user

Keep this file and its exclude rule for phase 2.
Send the user the message below, and stop.

````markdown
The GitHub repository `OWNER/REPO` is created, and the test workflow passes.

To publish `package-name@1.0.0` to npm and GitHub Releases, run in this directory:

```sh
bun run release --publish=local
```

It shows the release and asks for confirmation; npm then asks for authentication in the terminal or browser.

npm trusts a publishing workflow only for an existing package, so this first version is published from your terminal without provenance. Later versions are published from GitHub Actions once npm trusts the workflow, which is configured right before the first update because it expires if unused for two days.

Keep `bootstrap.md`. When the first update is ready to release, start an agent in this directory and send:

```text
Prepare the first update following phase 2 of bootstrap.md.
```
````

## Phase 2: First update

### 8. Check readiness

Run the authentication check from step 1, then check that npm has the initial version and preview the release of the first update.

```sh
npm view package-name@1.0.0 version --prefer-online
bun run release --dry-run
```

If npm does not have `package-name@1.0.0`, stop and tell the user to publish it as in step 7.
If the preview shows no release, stop and tell the user to commit the update with its changesets to `main` and push it.
Otherwise, the preview must show publishing from GitHub Actions without warnings.

### 9. Configure trusted publishing

Run the command below, confirm the operation, and complete browser-based two-factor authentication.

```sh
npm trust github package-name \
  --repo OWNER/REPO \
  --file publish.yml \
  --env npm \
  --allow-publish

npm trust list package-name
```

[The configuration expires unless it publishes within two days](https://docs.npmjs.com/trusted-publishers/#trusted-publisher-configuration-expiry); `npm trust list` still shows an expired configuration, and publishing fails with `ENEEDAUTH`.
In that case, revoke it by the ID that `npm trust list` shows, and repeat this step:

```sh
npm trust revoke package-name --id TRUST_ID
```

### 10. Report to the user

Keep this file and its exclude rule until the first update is published.
Send the user the message below, and stop.

````markdown
npm now trusts the publishing workflow of `OWNER/REPO`.

Within two days, before the trust expires unused, release the first update by running in this directory:

```sh
bun run release
```

It shows the release, asks for confirmation, and publishes it from GitHub Actions with provenance.

Keep `bootstrap.md` until the update is published: if the trust expires first, publishing fails with `ENEEDAUTH`, and the checklist configures it again. When the release finishes, or if it fails, start an agent in this directory and send:

```text
Finish phase 2 of bootstrap.md.
```
````

### 11. Check the first update

Check that npm has a version newer than `package-name@1.0.0`.

```sh
npm view package-name version --prefer-online
```

If npm still has only `package-name@1.0.0`, find out from the user why the release failed.
If publishing failed with `ENEEDAUTH`, repeat steps 9 and 10.

### 12. Remove this checklist

```sh
sed -i.bak -e '/^\/bootstrap\.md$/d' .git/info/exclude
rm .git/info/exclude.bak

rm bootstrap.md
```

Tell the user that the first update is published from GitHub Actions, publishing setup is complete, and `bootstrap.md` is removed.
