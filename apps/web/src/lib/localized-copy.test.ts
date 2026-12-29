import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { defaultLocale, locales, type Locale } from "../i18n/routing"
import { DEMO_NODES } from "./renovation-demo-data"

function messages(locale: Locale) {
  const source = new URL("../../messages/" + locale + ".json", import.meta.url)
  return JSON.parse(readFileSync(source, "utf8"))
}

function signature(value: unknown, key = ""): Record<string, string[]> {
  if (typeof value === "string") {
    assert.ok(value.trim(), "空文案 " + key)
    return { [key]: [...new Set(value.match(/\{\w+(?=[,}])/gu))].sort() }
  }
  assert.ok(value && typeof value === "object", key)
  const result = {}
  for (const [name, child] of Object.entries(value)) {
    Object.assign(result, signature(child, key ? key + "." + name : name))
  }
  return result
}

test("各语言文案非空，键名和插值参数一致", () => {
  const reference = signature(messages(defaultLocale))
  for (const locale of locales) {
    if (locale !== defaultLocale) {
      assert.deepEqual(signature(messages(locale)), reference, locale)
    }
  }
})

test("每个改造示例都有对应的建筑、方案和地块文案", () => {
  const { locations, plans, parcels } = messages(defaultLocale).renovation
  for (const node of DEMO_NODES) {
    const location = locations[node.nodeId]
    assert.ok(
      location?.name && location.alt && location.material && location.summary,
      node.nodeId,
    )
    for (const { id } of node.strategies) {
      assert.ok(plans[id]?.title && plans[id].body, id)
    }
    for (const { id } of node.sitePotentials ?? []) {
      assert.ok(parcels[id]?.name && parcels[id].use, id)
    }
  }
})
