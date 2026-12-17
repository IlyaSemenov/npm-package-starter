# Supported versions

- State the minimum TypeScript version for consumers in the install section of the user documentation, and keep it in `devDependencies` as `typescript-6`, renamed after its major version: the package test type-checks its consumer with it and with the pinned `typescript`.
- Declare the minimum versions of Node.js and Bun in `engines` of `package.json` and in the install section of the user documentation.
- Use only the APIs of the minimum Node.js version of `engines`, or check that the runtime has a newer one before calling it: tsdown builds for that version and lowers newer syntax but not newer APIs.
- Do not test the minimum versions of the runtimes: CI runs the versions of `mise.toml`.
