// Uses the modules of the consumer through their emitted declarations; each checked call stays on one line, where every version of TypeScript reports its error.

import { area } from "../declarations/area.js"

const value: number = area(3)
void value

// @ts-expect-error The side is a number.
area("3")
