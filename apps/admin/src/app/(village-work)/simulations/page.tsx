"use client"

import { adminCopy } from "@admin/lib/admin-copy"
import { Download, ShieldCheck } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import { BadCasesPanel } from "@admin/components/simulation/bad-cases-panel"
import { ComparisonPanel } from "@admin/components/simulation/comparison-panel"
import { DetailPanel } from "@admin/components/simulation/detail-panel"
import { EventsPanel } from "@admin/components/simulation/events-panel"
import { RunsPanel } from "@admin/components/simulation/runs-panel"
import {
  ActionButton,
  controlClass,
  MetaCell,
  Notice,
} from "@admin/components/simulation/shared"
import {
  exportArtifacts,
  metricsFromRun,
  normalizeRuns,
  resolveSelectedRun,
  type ComparisonResult,
  type SimulationBadCase,
  type SimulationEvent,
  type SimulationRun,
} from "@admin/components/simulation/types"
import { fetchAdminApi } from "@admin/lib/admin-api"
import {
  asRecord,
  buildSimulationFilters,
  defaultSimulationConfig,
  normalizeSimulationList,
  unwrapData,
  type EventFilters,
  type SimulationConfigForm,
} from "@admin/lib/simulation-admin"

type TabId = "runs" | "detail" | "comparison" | "events" | "badCases"

const tabs: Array<{ id: TabId; label: string; short: string }> = [
  { id: "runs", label: adminCopy.simulation.runs, short: adminCopy.simulation.shortRuns },
  { id: "detail", label: adminCopy.simulation.detail, short: adminCopy.simulation.shortDetail },
  { id: "comparison", label: adminCopy.simulation.comparison, short: adminCopy.simulation.shortComparison },
  { id: "events", label: adminCopy.simulation.events, short: adminCopy.simulation.shortEvents },
  { id: "badCases", label: adminCopy.simulation.badCases, short: adminCopy.simulation.shortReview },
]

const simulationDisclaimer = adminCopy.common.simulationDisclaimer
const emptyEventFilters: EventFilters = {
  runId: "",
  adoptionId: "",
  taskId: "",
  actorId: "",
  actorType: "",
  eventType: "",
  policyVersion: "",
  startTime: "",
  endTime: "",
}
interface SimulationApiMeta {
  degraded: boolean
  disconnected?: boolean
  backend: string
  reason: string
}

export default function SimulationsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("runs")
  const [config, setConfig] = useState<SimulationConfigForm>({
    ...defaultSimulationConfig,
  })
  const [runs, setRuns] = useState<SimulationRun[]>([])
  const [selectedRun, setSelectedRun] = useState<SimulationRun | null>(null)
  const [events, setEvents] = useState<SimulationEvent[]>([])
  const [badCases, setBadCases] = useState<SimulationBadCase[]>([])
  const [comparison, setComparison] = useState<ComparisonResult | null>(null)
  const [comparisonIds, setComparisonIds] = useState({
    v0RunId: "",
    v1RunId: "",
  })
  const [eventFilters, setEventFilters] = useState<EventFilters>({
    ...emptyEventFilters,
  })
  const [selectedArtifact, setSelectedArtifact] = useState(
    exportArtifacts.at(-1) ?? "simulation_report.md",
  )
  const [isLoading, setIsLoading] = useState(true)
  const [busyAction, setBusyAction] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [meta, setMeta] = useState<SimulationApiMeta>({
    degraded: false,
    backend: adminCopy.simulation.unknownBackend,
    reason: "",
  })

  const loadRuns = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const payload = await fetchAdminApi<unknown>(
        "/simulations/runs?page=1&pageSize=50",
      )
      captureMeta(payload)
      const nextRuns = normalizeRuns(payload)
      setRuns(nextRuns)
      setSelectedRun((current) => resolveSelectedRun(current, nextRuns))
      const v0 = nextRuns.find(
        (run) => run.policyVersion === "V0" && !run.archivedAt,
      )
      const v1 = nextRuns.find(
        (run) =>
          run.policyVersion === "V1" &&
          !run.archivedAt &&
          (!v0?.worldHash || run.worldHash === v0.worldHash),
      )
      setComparisonIds((current) => ({
        v0RunId: nextRuns.some(
          (run) => run.id === current.v0RunId && run.policyVersion === "V0",
        )
          ? current.v0RunId
          : (v0?.id ?? ""),
        v1RunId: nextRuns.some(
          (run) => run.id === current.v1RunId && run.policyVersion === "V1",
        )
          ? current.v1RunId
          : (v1?.id ?? ""),
      }))
    } catch (caughtError) {
      console.warn("Simulation run data load failed", caughtError)
      setRuns([])
      setMeta({
        degraded: true,
        disconnected: true,
        backend: adminCopy.simulation.unavailableBackend,
        reason: "",
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRuns()
  }, [loadRuns])

  async function createRuns() {
    setBusyAction("create")
    clearNotices()
    try {
      const startAt = new Date(Date.UTC(2026, 6, 1)).toISOString()
      const apiConfig = {
        seed: config.seed,
        durationDays: config.durationDays,
        adoptionCount: config.adoptionCount,
        treeCount: config.treeCount,
        villagerCount: config.villagerCount,
        reviewerCount: config.reviewerCount,
        tasksPerAdoption: {
          min: config.minTasksPerAdoption,
          max: config.maxTasksPerAdoption,
        },
        scenario: config.scenarioId,
        startAt,
        weatherEnabled: config.weatherEnabled,
        anomalyEnabled: config.anomaliesEnabled,
      }
      const payload = await fetchAdminApi<unknown>("/simulations/runs", {
        method: "POST",
        body: JSON.stringify({
          config: apiConfig,
          policyVersions: ["V0", "V1"],
        }),
      })
      captureMeta(payload)
      const created = normalizeRuns(payload)
      setMessage(
        created.length
          ? adminCopy.simulation.created(created.map(runLabel).join(" / "))
          : adminCopy.simulation.queued,
      )
      await loadRuns()
    } catch (caughtError) {
      setError(errorMessage(caughtError, adminCopy.simulation.createFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function openRun(run: SimulationRun) {
    setBusyAction(`detail:${run.id}`)
    clearNotices()
    try {
      const payload = await fetchAdminApi<unknown>(
        `/simulations/runs/${run.id}`,
      )
      captureMeta(payload)
      const detail = normalizeRuns(payload)[0] ?? run
      setSelectedRun(detail)
      setEventFilters((current) => ({ ...current, runId: run.id }))
      setActiveTab("detail")
      await Promise.all([
        loadEvents({ ...eventFilters, runId: run.id }, false),
        loadBadCases(run.id, false),
      ])
    } catch (caughtError) {
      setSelectedRun(run)
      setActiveTab("detail")
      setError(
        errorMessage(caughtError, adminCopy.simulation.summaryOnly),
      )
    } finally {
      setBusyAction("")
    }
  }

  async function archiveRun(run: SimulationRun) {
    if (!window.confirm(adminCopy.simulation.confirmArchive(runLabel(run))))
      return
    setBusyAction(`archive:${run.id}`)
    clearNotices()
    try {
      const payload = await fetchAdminApi<unknown>(
        `/simulations/runs/${run.id}`,
        { method: "DELETE" },
      )
      captureMeta(payload)
      setMessage(adminCopy.simulation.archived)
      await loadRuns()
    } catch (caughtError) {
      setError(errorMessage(caughtError, adminCopy.simulation.archiveFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function cloneRun(run: SimulationRun) {
    setBusyAction(`clone:${run.id}`)
    clearNotices()
    try {
      const payload = await fetchAdminApi<unknown>(
        `/simulations/runs/${run.id}/clone`,
        { method: "POST" },
      )
      captureMeta(payload)
      setMessage(adminCopy.simulation.copied)
      await loadRuns()
    } catch (caughtError) {
      setError(errorMessage(caughtError, adminCopy.simulation.cloneFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function compareRuns() {
    if (!comparisonIds.v0RunId || !comparisonIds.v1RunId) {
      setError(adminCopy.simulation.choose)
      return
    }
    setBusyAction("compare")
    clearNotices()
    try {
      const [v0Payload, v1Payload, payload] = await Promise.all([
        fetchAdminApi<unknown>(`/simulations/runs/${comparisonIds.v0RunId}`),
        fetchAdminApi<unknown>(`/simulations/runs/${comparisonIds.v1RunId}`),
        fetchAdminApi<unknown>("/simulations/comparisons", {
          method: "POST",
          body: JSON.stringify(comparisonIds),
        }),
      ])
      const detailedPair = [
        ...normalizeRuns(v0Payload),
        ...normalizeRuns(v1Payload),
      ]
      setRuns((current) =>
        current.map(
          (run) => detailedPair.find((detail) => detail.id === run.id) ?? run,
        ),
      )
      captureMeta(payload)
      setComparison(unwrapData<ComparisonResult>(payload))
      setActiveTab("comparison")
    } catch (caughtError) {
      setError(
        errorMessage(
          caughtError,
          adminCopy.simulation.compareFailed,
        ),
      )
    } finally {
      setBusyAction("")
    }
  }

  async function loadEvents(filters = eventFilters, switchTab = true) {
    setBusyAction("events")
    clearNotices()
    try {
      const query = buildSimulationFilters(filters)
      const payload = await fetchAdminApi<unknown>(
        `/simulations/events?${query}`,
      )
      captureMeta(payload)
      setEvents(normalizeSimulationList<SimulationEvent>(payload))
      if (switchTab) setActiveTab("events")
    } catch (caughtError) {
      setEvents([])
      setError(errorMessage(caughtError, adminCopy.simulation.eventsFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function loadBadCases(runId = eventFilters.runId, switchTab = true) {
    setBusyAction("bad-cases")
    clearNotices()
    try {
      const query = new URLSearchParams(runId ? { runId } : {})
      const payload = await fetchAdminApi<unknown>(
        `/simulations/bad-cases?${query}`,
      )
      captureMeta(payload)
      setBadCases(normalizeSimulationList<SimulationBadCase>(payload))
      if (switchTab) setActiveTab("badCases")
    } catch (caughtError) {
      setBadCases([])
      setError(errorMessage(caughtError, adminCopy.simulation.casesFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function saveBadCase(item: SimulationBadCase) {
    setBusyAction(`bad-case:${item.id}`)
    clearNotices()
    try {
      const payload = await fetchAdminApi<unknown>("/simulations/bad-cases", {
        method: "PATCH",
        body: JSON.stringify({
          id: item.id,
          rootCause: item.rootCause ?? "",
          improvementAction: item.improvementAction ?? "",
        }),
      })
      captureMeta(payload)
      setMessage(adminCopy.simulation.saved)
    } catch (caughtError) {
      setError(errorMessage(caughtError, adminCopy.simulation.saveFailed))
    } finally {
      setBusyAction("")
    }
  }

  async function exportArtifact(artifact: string) {
    setBusyAction("export")
    clearNotices()
    const query = new URLSearchParams({
      ...(comparisonIds.v0RunId ? { v0RunId: comparisonIds.v0RunId } : {}),
      ...(comparisonIds.v1RunId ? { v1RunId: comparisonIds.v1RunId } : {}),
    })
    try {
      const payload = await fetchAdminApi<unknown>(
        `/simulations/exports/${artifact}?${query}`,
      )
      captureMeta(payload)
      downloadPayload(artifact, payload)
      setMessage(adminCopy.simulation.exported(artifact))
    } catch (caughtError) {
      setError(errorMessage(caughtError, adminCopy.simulation.exportFailed))
    } finally {
      setBusyAction("")
    }
  }

  function clearNotices() {
    setError("")
    setMessage("")
  }
  function captureMeta(payload: unknown) {
    const apiMeta = asRecord(asRecord(payload).meta)
    if (!Object.keys(apiMeta).length) return
    setMeta({
      degraded: apiMeta.degraded === true,
      backend: typeof apiMeta.backend === "string" ? apiMeta.backend : adminCopy.simulation.unknownBackend,
      reason: typeof apiMeta.reason === "string" ? apiMeta.reason : "",
    })
  }

  const selectedEvents = useMemo(
    () =>
      events
        .filter(
          (event) =>
            !selectedRun ||
            (event.runId ?? event.simulationRunId) === selectedRun.id,
        )
        .slice(0, 12),
    [events, selectedRun],
  )
  const selectedBadCases = useMemo(
    () =>
      badCases.filter(
        (item) =>
          !selectedRun ||
          (item.runId ?? item.simulationRunId) === selectedRun.id,
      ),
    [badCases, selectedRun],
  )

  return (
    <main className="simulation-workbench grid min-w-0 grid-cols-1 gap-5">
      <header className="overflow-hidden rounded-2xl border border-canopy/20 bg-canopy text-white shadow-panel">
        <div className="admin-console-grid grid gap-6 px-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:px-7">
          <h1 className="self-center text-2xl font-extrabold tracking-tight sm:text-3xl">
            {adminCopy.simulation.title}
          </h1>
          <div className="grid min-w-0 grid-cols-3 md:min-w-[320px] gap-px self-stretch overflow-hidden rounded-xl border border-white/12 bg-white/12">
            <MetaCell label={adminCopy.simulation.source} value={adminCopy.simulation.simulated} />
            <MetaCell
              label={adminCopy.simulation.days}
              value={`${selectedRun?.config?.durationDays ?? config.durationDays} 天`}
            />
            <MetaCell
              label={adminCopy.simulation.seed}
              value={String(
                selectedRun?.seed ?? selectedRun?.config?.seed ?? config.seed,
              )}
            />
            <MetaCell
              label={adminCopy.simulation.runId}
              value={
                selectedRun?.simulationRunId ?? selectedRun?.id ?? adminCopy.simulation.notSelected
              }
            />
            <MetaCell
              label={adminCopy.simulation.version}
              value={selectedRun?.policyVersion ?? "V0 / V1"}
            />
            <MetaCell label={adminCopy.simulation.backend} value={meta.backend} />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-white/10 bg-black/10 px-5 py-3 text-xs font-bold text-[#f6d8a7] md:px-7">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          {simulationDisclaimer}
        </div>
      </header>
      {meta.degraded ? (
        <Notice
          tone="error"
          text={
            meta.disconnected
              ? adminCopy.simulation.unavailable
              : adminCopy.simulation.degraded(meta.backend, meta.reason || adminCopy.simulation.unknownReason)
          }
        />
      ) : null}
      <nav
        aria-label={adminCopy.simulation.page}
        className="flex gap-1 overflow-x-auto rounded-xl border border-stone bg-white p-1.5 shadow-soft"
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            aria-controls={`simulation-panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            className={
              activeTab === tab.id
                ? "min-w-fit flex-1 rounded-lg bg-ink px-4 py-2.5 text-sm font-extrabold text-white"
                : "min-w-fit flex-1 rounded-lg px-4 py-2.5 text-sm font-bold text-ink/52 transition hover:bg-rice hover:text-ink"
            }
            id={`simulation-tab-${tab.id}`}
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id)
              if (tab.id === "badCases") {
                setEventFilters((current) => ({ ...current, runId: "" }))
                void loadBadCases("", false)
              }
            }}
            role="tab"
            type="button"
          >
            <span className="hidden md:inline">{tab.label}</span>
            <span className="md:hidden">{tab.short}</span>
          </button>
        ))}
      </nav>
      {error ? <Notice tone="error" text={error} /> : null}
      {message ? <Notice tone="success" text={message} /> : null}
      <section
        aria-labelledby={`simulation-tab-${activeTab}`}
        id={`simulation-panel-${activeTab}`}
        role="tabpanel"
        tabIndex={0}
      >
        {activeTab === "runs" ? (
          <RunsPanel
            busyAction={busyAction}
            config={config}
            disconnected={meta.disconnected}
            isLoading={isLoading}
            onArchive={archiveRun}
            onChange={setConfig}
            onClone={cloneRun}
            onCreate={createRuns}
            onOpen={openRun}
            onRefresh={loadRuns}
            runs={runs}
          />
        ) : null}
        {activeTab === "detail" ? (
          <DetailPanel
            badCases={selectedBadCases}
            events={selectedEvents}
            metrics={metricsFromRun(selectedRun)}
            onLoadBadCases={() => loadBadCases(selectedRun?.id)}
            onLoadEvents={() =>
              loadEvents({ ...eventFilters, runId: selectedRun?.id ?? "" })
            }
            run={selectedRun}
          />
        ) : null}
        {activeTab === "comparison" ? (
          <ComparisonPanel
            busy={busyAction === "compare"}
            comparison={comparison}
            ids={comparisonIds}
            onChange={setComparisonIds}
            onCompare={compareRuns}
            runs={runs}
          />
        ) : null}
        {activeTab === "events" ? (
          <EventsPanel
            busy={busyAction === "events"}
            events={events}
            filters={eventFilters}
            onChange={setEventFilters}
            onLoad={() => loadEvents()}
            runs={runs}
          />
        ) : null}
        {activeTab === "badCases" ? (
          <BadCasesPanel
            badCases={badCases}
            busyAction={busyAction}
            onChange={setBadCases}
            onLoad={() => loadBadCases()}
            onSave={saveBadCase}
            runId={eventFilters.runId}
            runs={runs}
            setRunId={(runId) =>
              setEventFilters((current) => ({ ...current, runId }))
            }
          />
        ) : null}
      </section>
      <section className="flex flex-col gap-3 rounded-xl border border-stone bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm font-extrabold">{adminCopy.simulation.exportTitle}</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            aria-label={adminCopy.simulation.exportFile}
            className={controlClass}
            onChange={(event) => setSelectedArtifact(event.target.value)}
            value={selectedArtifact}
          >
            {exportArtifacts.map((artifact) => (
              <option key={artifact}>{artifact}</option>
            ))}
          </select>
          <ActionButton
            disabled={busyAction === "export"}
            icon={<Download className="h-4 w-4" />}
            label={adminCopy.simulation.export}
            onClick={() => exportArtifact(selectedArtifact)}
          />
        </div>
      </section>
    </main>
  )
}

function runLabel(run: SimulationRun) {
  return `${run.policyVersion} · ${run.simulationRunId ?? run.id}`
}
function errorMessage(error: unknown, prefix: string) {
  return `${prefix}：${error instanceof Error ? error.message : adminCopy.simulation.unknownError}`
}
function downloadPayload(filename: string, payload: unknown) {
  const record = asRecord(payload)
  const data = "data" in record ? record.data : payload
  const content =
    typeof data === "string" ? data : JSON.stringify(data, null, 2)
  const blob = new Blob([content], {
    type: filename.endsWith(".csv")
      ? "text/csv;charset=utf-8"
      : filename.endsWith(".md")
        ? "text/markdown;charset=utf-8"
        : "application/json;charset=utf-8",
  })
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = href
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(href)
}
