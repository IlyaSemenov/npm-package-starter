// Declares `require`, because Node.js does not run the TypeScript syntax `import pkg = require("package-name")` by default.

declare function require(name: "package-name"): typeof import("package-name")

const { square } = require("package-name")

console.log(JSON.stringify({ area: square(3) }))
