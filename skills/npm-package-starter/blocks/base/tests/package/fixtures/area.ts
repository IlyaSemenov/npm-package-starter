// A consumer module of the package: replace it with modules that export values whose inferred types come from the package, so that their declarations must name its types.

import { square } from "package-name"

export function area(side: number) {
  return square(side)
}
