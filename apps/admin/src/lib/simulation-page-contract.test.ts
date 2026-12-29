import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { adminCopy } from "./admin-copy"
import { getAdminNavItem } from "./admin-navigation"

const pageSource = readFileSync(
  new URL("../app/(village-work)/simulations/page.tsx", import.meta.url),
  "utf8",
)
const detailSource = readFileSync(
  new URL("../components/simulation/detail-panel.tsx", import.meta.url),
  "utf8",
)
const eventsSource = readFileSync(
  new URL("../components/simulation/events-panel.tsx", import.meta.url),
  "utf8",
)
const badCasesSource = readFileSync(
  new URL("../components/simulation/bad-cases-panel.tsx", import.meta.url),
  "utf8",
)
const comparisonSource = readFileSync(
  new URL("../components/simulation/comparison-panel.tsx", import.meta.url),
  "utf8",
)
const sharedSource = readFileSync(
  new URL("../components/simulation/shared.tsx", import.meta.url),
  "utf8",
)
const simulationTypesSource = readFileSync(
  new URL("../components/simulation/types.ts", import.meta.url),
  "utf8",
)

test("adds the rule simulation module to village collaboration navigation", () => {
  const item = getAdminNavItem("/simulations")
  assert.equal(item?.label, "规则模拟")
  assert.equal(item?.group, "villageWork")
  assert.equal(item?.href, "/simulations")
})

test("covers all simulation workflows with authenticated admin API calls", () => {
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\(\s*"\/simulations\/runs\?page=1&pageSize=50"/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\(\s*`\/simulations\/runs\/\$\{[^}]+\}`/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\(\s*`\/simulations\/runs\/\$\{[^}]+\}\/clone`/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\("\/simulations\/comparisons"/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\(\s*`\/simulations\/events\?/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\("\/simulations\/bad-cases"/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\s*\(\s*`\/simulations\/bad-cases\?/,
  )
  assert.match(pageSource, /\/simulations\/exports\/\$\{artifact\}/)
})

test("loads full paired details on demand before rendering comparison breakdowns", () => {
  assert.match(
    pageSource,
    /Promise\.all\(\[\s*fetchAdminApi<[^>]+>\(\s*`\/simulations\/runs\/\$\{comparisonIds\.v0RunId\}`/,
  )
  assert.match(
    pageSource,
    /fetchAdminApi<[^>]+>\(\s*`\/simulations\/runs\/\$\{comparisonIds\.v1RunId\}`/,
  )
  assert.match(pageSource, /setRuns\(\(current\)\s*=>/)
})

test("keeps the simulation evidence boundary visible and handles unavailable APIs", () => {
  assert.equal(adminCopy.common.simulationDisclaimer, "模拟运营数据，不代表真实业务结果")
  assert.match(pageSource, /const simulationDisclaimer = adminCopy\.common\.simulationDisclaimer/)
  assert.match(pageSource, /\{simulationDisclaimer\}/)
  assert.equal(adminCopy.simulation.source, "数据来源")
  assert.equal(adminCopy.simulation.simulated, "模拟")
  assert.match(pageSource, /label=\{adminCopy\.simulation\.source\}\s+value=\{adminCopy\.simulation\.simulated\}/)
  assert.match(pageSource, /simulationRunId/)
  assert.match(pageSource, /policyVersion/)
  assert.equal(adminCopy.simulation.seed, "模拟种子")
  assert.match(pageSource, /adminCopy\.simulation\.seed/)
  assert.match(pageSource, /meta\.degraded/)
  assert.match(pageSource, /meta\.backend/)
  assert.match(pageSource, /meta\.reason/)
  assert.match(pageSource, /catch \(caughtError\)/)
})

test("shows complete configuration, rule evidence checks, and four comparison breakdowns", () => {
  assert.equal(adminCopy.simulation.configAll, "完整配置")
  assert.match(detailSource, /adminCopy\.simulation\.configAll/)
  assert.equal(adminCopy.simulation.checks, "模拟材料预检")
  assert.match(detailSource, /adminCopy\.simulation\.checks/)
  assert.equal(adminCopy.simulation.passed, "模拟通过")
  assert.match(detailSource, /adminCopy\.simulation\.passed/)
  assert.equal(adminCopy.simulation.failed, "模拟失败")
  assert.match(detailSource, /adminCopy\.simulation\.failed/)
  assert.equal(adminCopy.simulation.pendingCheck, "模拟待检查")
  assert.match(detailSource, /adminCopy\.simulation\.pendingCheck/)
  const comparisonContract = `${comparisonSource}\n${simulationTypesSource}`
  assert.match(comparisonContract, /模拟任务类型分解/)
  assert.match(comparisonContract, /模拟区域分解/)
  assert.match(comparisonContract, /模拟当前场景效果/)
  assert.match(comparisonContract, /模拟执行者负荷分解/)
  assert.equal(adminCopy.simulation.categories, "V0/V1 异常数量对比")
  assert.match(badCasesSource, /adminCopy\.simulation\.categories/)
})

test("labels filters and exports and exposes live notice semantics", () => {
  assert.doesNotMatch(
    eventsSource,
    /<input className=\{controlClass\} (?!aria-label)/,
  )
  assert.equal(adminCopy.simulation.exportFile, "模拟导出文件")
  assert.match(pageSource, /aria-label=\{adminCopy\.simulation\.exportFile\}/)
  assert.equal(adminCopy.simulation.runFilter, "按模拟运行筛选异常案例")
  assert.match(badCasesSource, /aria-label=\{adminCopy\.simulation\.runFilter\}/)
  assert.match(sharedSource, /role=\{tone === "error" \? "alert" : "status"\}/)
  assert.match(sharedSource, /aria-live=/)
})

test("connects tabs and tab panels with accessible semantics", () => {
  assert.match(pageSource, /role="tablist"/)
  assert.match(pageSource, /role="tab"/)
  assert.match(pageSource, /aria-selected=/)
  assert.match(pageSource, /aria-controls=/)
  assert.match(pageSource, /role="tabpanel"/)
  assert.match(pageSource, /aria-labelledby=/)
})
