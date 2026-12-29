import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { adminCopy } from "./admin-copy.ts"

const componentSource = readFileSync(
  new URL("../components/renovation-spatial-diagram.tsx", import.meta.url),
  "utf8",
)

test("renovation spatial diagram cards render schematic photos", () => {
  assert.match(componentSource, /getRenovationDemoPhoto/)
  assert.match(componentSource, /role="img"/)
  assert.match(componentSource, /node\.photoUrl/)
  assert.equal(adminCopy.renovation.nodePhoto, "空间改造节点示意照片")
  assert.match(componentSource, /adminCopy\.renovation\.nodePhoto/)
})
