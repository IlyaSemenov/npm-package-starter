import { defineConfig } from "vitest/config"

// The test of the packed package, which the `test:package` script runs after the build, apart from the tests of `vite.config.ts`.
export default defineConfig({
  test: {
    include: ["tests/package/*.package-test.ts"],
    // Packing the package and running the compilers take longer than unit tests.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
