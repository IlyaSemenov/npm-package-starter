test("runs the CommonJS consumer", async () => {
  const { stdout } = await consumer.run("node", ["commonjs.cts"])
  expect(JSON.parse(stdout) as unknown).toEqual({ area: 9 })
}, 60_000)
