// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { spawnSync } from "node:child_process"
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { afterAll, beforeAll, describe, expect, test } from "vitest"

const root = join(import.meta.dirname, "../..")

let consumer: string

/**
 * Runs a command in `cwd` and returns its standard output, throwing with its output on failure.
 *
 * `timeout` limits a command that can hang, in milliseconds: `spawnSync` blocks the event loop, so the timeout of the calling test cannot stop it.
 */
function run(cmd: string[], cwd: string, timeout = 60_000): string {
  const [command, ...args] = cmd as [string, ...string[]]
  const result = spawnSync(command, args, { cwd, timeout, encoding: "utf8" })
  if (result.status !== 0) {
    const outcome = result.error
      ? `failed with ${result.error.message}`
      : "failed"
    throw new Error(
      `${cmd.join(" ")} ${outcome}:\n${result.stdout}${result.stderr}`,
    )
  }
  return result.stdout
}

beforeAll(async () => {
  consumer = await mkdtemp(join(tmpdir(), "package-name-consumer-"))
  // The release publishes with npm; without `--ignore-scripts`, npm runs `prepare`, which installs Git hooks.
  const [{ filename }] = JSON.parse(
    run(
      [
        "npm",
        "pack",
        "--json",
        "--ignore-scripts",
        "--pack-destination",
        consumer,
      ],
      root,
    ),
  ) as [{ filename: string }]
  const target = join(consumer, "node_modules/package-name")
  await mkdir(target, { recursive: true })
  run(
    [
      "tar",
      "-xzf",
      join(consumer, filename),
      "-C",
      target,
      "--strip-components=1",
    ],
    consumer,
  )
  // Links to the installed dependencies keep the test independent of the network.
  // Only the declared ones are linked, so that an import of an undeclared package fails.
  const manifest = JSON.parse(
    await readFile(join(root, "package.json"), "utf8"),
  ) as Partial<
    Record<"dependencies" | "peerDependencies", Record<string, string>>
  >
  for (const name of Object.keys({
    ...manifest.dependencies,
    ...manifest.peerDependencies,
  })) {
    const link = join(consumer, "node_modules", name)
    await mkdir(dirname(link), { recursive: true })
    await symlink(join(root, "node_modules", name), link)
  }
  await cp(join(import.meta.dirname, "fixtures"), consumer, { recursive: true })
  await writeFile(
    join(consumer, "package.json"),
    JSON.stringify({ type: "module" }),
  )
  await writeFile(
    join(consumer, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        target: "esnext",
        strict: true,
        exactOptionalPropertyTypes: true,
        skipLibCheck: false,
        declaration: true,
        emitDeclarationOnly: true,
        // The consumer imports its modules by their file names, as Node.js requires.
        allowImportingTsExtensions: true,
        outDir: "declarations",
        // The DOM library declares `console` of the fixtures instead of the types of Node.js, which the declarations of the package must not need.
        lib: ["esnext", "dom"],
        types: [],
      },
      include: ["*.ts"],
    }),
  )
  await writeFile(
    join(consumer, "tsconfig.declarations.json"),
    JSON.stringify({
      extends: "./tsconfig.json",
      compilerOptions: { noEmit: true, emitDeclarationOnly: false },
      include: ["declarations/**/*.d.ts", "declaration-consumer/*.ts"],
      // TypeScript excludes `outDir` by default.
      exclude: [],
    }),
  )
})

afterAll(async () => {
  await rm(consumer, { recursive: true, force: true })
})

describe.each([
  ["pinned", [join(root, "node_modules/.bin/tsc")]],
  // The minimum version that consumers need, as the install section of the user documentation states.
  [
    "minimum",
    ["node", createRequire(import.meta.url).resolve("typescript-6/lib/tsc.js")],
  ],
])("TypeScript %s", (_, tsc) => {
  test("emits declarations of the consumer and type-checks their use", async () => {
    // Declarations of another version must not pass for the ones of this version.
    await rm(join(consumer, "declarations"), { recursive: true, force: true })
    run([...tsc, "-p", "tsconfig.json"], consumer)
    run([...tsc, "-p", "tsconfig.declarations.json"], consumer)
  })
})

test("runs the consumer on Node.js", () => {
  expect(JSON.parse(run(["node", "main.ts"], consumer)) as unknown).toEqual({
    area: 9,
  })
})
