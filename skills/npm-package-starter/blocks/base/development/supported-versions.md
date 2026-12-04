# Supported versions

How to change the supported versions of the runtimes.

- Declare the minimum versions of Node.js and Bun in `engines` of `package.json` and in the install section of the user documentation.
  tsdown builds for the minimum Node.js version of `engines`: it lowers newer syntax but not newer APIs, so use only the APIs of that version, or check that the runtime has a newer one before calling it.
  Do not test the minimum versions of the runtimes: CI runs the versions of `mise.toml`.
