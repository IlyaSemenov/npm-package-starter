// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { afterAll, beforeAll, expect, test } from "bun:test"
import { join } from "node:path"

import { type Consumer, createConsumer } from "npm-consumer"

let consumer: Consumer

beforeAll(async () => {
  consumer = await createConsumer({
    fixtures: join(import.meta.dirname, "fixtures"),
  })
}, 60_000)

afterAll(() => consumer?.dispose())

// Check the pinned TypeScript version and the minimum version stated in the install section of the user documentation.
test.each(["typescript", "typescript-6"])(
  "emits declarations of the consumer and type-checks their use with %s",
  (compiler) => consumer.checkDeclarations({ compiler }),
  60_000,
)

test.each(["node", "bun"])(
  "runs the consumer on %s",
  async (runtime) => {
    const { stdout } = await consumer.run(runtime, ["main.ts"])
    expect(JSON.parse(stdout) as unknown).toEqual({ area: 9 })
  },
  60_000,
)
