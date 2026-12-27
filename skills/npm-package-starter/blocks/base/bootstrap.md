# Bootstrap package-name

This local checklist creates the GitHub repository for `package-name` and sets up its publishing in two phases:

1. Initial publication: the maintainer publishes the first version with `bun run release`, which publishes a new package from their machine.
2. First update: configure npm trusted publishing, so that the same command publishes this and later versions from GitHub Actions with provenance.

npm trusts a publishing workflow only for a package that already exists, so changesets-release publishes the first version from the machine it runs on, and GitHub Actions creates only its tag and GitHub Release.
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
bun run release --dry-run
```

The preview must show, without warnings, that `package-name@1.0.0` is published to npm from this machine as a new package.
Fix the cause of any warning and repeat the preview.

### 7. Report to the user

Keep this file and its exclude rule for phase 2.
Send the user the message below, and stop.

````markdown
The GitHub repository `OWNER/REPO` is created, and the test workflow passes.

To publish `package-name@1.0.0` to npm and GitHub Releases, run in this directory:

```sh
bun run release
```

It shows the release and asks for confirmation; npm then asks for authentication in the terminal or browser.
If it stops with an error after the release commit, fix the cause and finish the release with `bun run release --resume`.

npm trusts a publishing workflow only for an existing package, so this first version is published from your machine without provenance. Later versions are published from GitHub Actions once npm trusts the workflow, which is configured right before the first update because it expires if unused for two days.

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

If the preview reports that the release `Release package-name@1.0.0` is incomplete, stop and tell the user to finish it with `bun run release --resume`.
Otherwise, if npm does not have `package-name@1.0.0`, stop and tell the user to publish it as in step 7.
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

Check the state of the newest release commit on npm, in the tags, and in GitHub Releases.

```sh
bun run release --resume --dry-run
```

- If it reports that a release newer than `package-name@1.0.0` is completely released, continue with step 12.
- If it reports that `Release package-name@1.0.0` is completely released, the first update stopped before its release commit: find out from the user why, tell them to fix the cause and release it again as the message of step 10 describes, and stop.
- If it reports that the publishing workflow is already running, wait for the run that it links with `gh run watch RUN_ID --exit-status`, and repeat this step.
- Otherwise, the release is incomplete; find the run of the publishing workflow at its release commit:

  ```sh
  release_commit=$(git log -1 --format=%H --grep='^Release ')
  run_id=$(gh run list --workflow publish.yml --commit "$release_commit" --json databaseId --jq '.[0].databaseId')
  echo "$run_id"
  ```

  If `gh run list` fails, fix its cause and repeat this step.
  If it prints no run, wait a minute and run it again once, since GitHub may list a dispatched run late.

  - If there is still no run, GitHub lists no run of the workflow for this release, for example because pushing the release commit failed.
    Tell the user the output of `bun run release --resume --dry-run` and that `bun run release --resume` finishes the release once the cause is fixed, unless that output advises another way; then they send `Finish phase 2 of bootstrap.md.` to an agent.
    Stop.
  - Otherwise, check the run with `gh run view "$run_id" --json status,conclusion`.
    If it has not completed, wait for it with `gh run watch "$run_id" --exit-status` and repeat this step; if it has succeeded, repeat this step.
    Otherwise, read the log of the failed run with `gh run view "$run_id" --log-failed`.
    If publishing failed with `ENEEDAUTH`, repeat step 9 and send the message of step 10 with the command below instead of `bun run release`.
    Otherwise, tell the user the cause, the command below that finishes the release once the cause is fixed, and that they then send `Finish phase 2 of bootstrap.md.` to an agent.
    The command is `gh run rerun RUN_ID`: a re-run publishes at the release commit even when `main` has moved past it, and skips what is done.
    GitHub re-runs only runs from the last 30 days; for an older run, the command is `bun run release --resume`, unless the output of `bun run release --resume --dry-run` advises another way.
    Stop.

### 12. Remove this checklist

```sh
sed -i.bak -e '/^\/bootstrap\.md$/d' .git/info/exclude
rm .git/info/exclude.bak

rm bootstrap.md
```

Tell the user that the first update is published from GitHub Actions, publishing setup is complete, and `bootstrap.md` is removed.
