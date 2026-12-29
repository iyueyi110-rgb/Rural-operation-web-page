"use client"

import { adminCopy, adminLabel } from "@admin/lib/admin-copy"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Building2, CheckCircle2, CircleAlert, LoaderCircle, RefreshCw, Sparkles, X } from "lucide-react"

import { AdminDataTable, type TableColumn } from "@admin/components/admin-data-table"
import { AdminNotice, AdminPageShell, AdminPanel } from "@admin/components/admin-page-shell"
import { AdminStatCard } from "@admin/components/admin-stat-card"
import { RenovationSpatialDiagram } from "@admin/components/renovation-spatial-diagram"
import { fetchAdminApi, nodeDisplayName } from "@admin/lib/admin-api"
import { demoRenovationStrategies, getRenovationDemoPhoto } from "@admin/lib/renovation-demo-data"
import {
  buildRenovationDiagramNodes,
  getDimensionLabel,
  getInterventionLabel,
  getRealmLabel,
} from "@admin/lib/renovation-diagram"

interface StrategyRow extends Record<string, unknown> {
  id: string
  nodeId: string
  title: string
  dimension: string
  interventionType?: string | null
  priority: string
  status: string
  photo?: string
  estimatedDuration?: string | null
  estimatedCostRange?: string | null
  createdAt: string
  node?: { slug?: string | null; nameKey?: string | null; realm?: string | null }
}

function applyStrategyFallback(rows: StrategyRow[]) {
  return rows.length > 0 ? rows : demoRenovationStrategies
}

function StrategyPhotoThumb({ row }: { row: StrategyRow }) {
  const photo = getRenovationDemoPhoto(row.node?.slug)
  return (
    <div
      aria-label={photo?.alt ?? adminCopy.renovation.photo}
      className="h-10 w-16 rounded-md bg-rice bg-cover bg-center"
      role="img"
      style={{ backgroundImage: photo ? `url(${photo.url})` : undefined }}
    />
  )
}

export default function RenovationPage() {
  const router = useRouter()
  const [rows, setRows] = useState<StrategyRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"error" | "success" | "neutral">("error")
  const [selectedNodeId, setSelectedNodeId] = useState("")
  const [filters, setFilters] = useState({ interventionType: "", priority: "", status: "", realm: "" })

  const loadRows = useCallback(async () => {
    setIsLoading(true)
    setMessage("")
    try {
      const payload = await fetchAdminApi<{ data: StrategyRow[] }>("/renovation/strategies")
      const nextRows = applyStrategyFallback(payload.data ?? [])
      setRows(nextRows)
      if (!payload.data?.length) {
        setMessageTone("neutral")
        setMessage(adminCopy.renovation.empty)
      }
    } catch {
      setRows(demoRenovationStrategies)
      setMessageTone("neutral")
      setMessage(adminCopy.renovation.failed)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const runDiagnosis = useCallback(async () => {
    setIsGenerating(true)
    setMessage("")
    try {
      const payload = await fetchAdminApi<{ data: { nodeCount: number; results: Array<{ strategies?: unknown[] }> } }>(
        "/renovation/run-weekly",
        { method: "POST", body: JSON.stringify({}) },
      )
      const strategyCount = payload.data.results.reduce((sum, result) => sum + (Array.isArray(result.strategies) ? result.strategies.length : 0), 0)
      await loadRows()
      setMessageTone("success")
      setMessage(adminCopy.renovation.result(payload.data.nodeCount, strategyCount))
    } catch {
      setRows(demoRenovationStrategies)
      setMessageTone("neutral")
      setMessage(adminCopy.renovation.generationFailed)
    } finally {
      setIsGenerating(false)
    }
  }, [loadRows])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const stats = useMemo(
    () => ({
      total: rows.length,
      critical: rows.filter((row) => row.priority === "critical").length,
      active: rows.filter((row) => row.status === "approved" || row.status === "in_progress").length,
      completed: rows.filter((row) => row.status === "completed" || row.status === "verified").length,
    }),
    [rows],
  )

  const diagramNodes = useMemo(() => buildRenovationDiagramNodes(rows), [rows])
  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (selectedNodeId && row.nodeId !== selectedNodeId) return false
        if (filters.interventionType && row.interventionType !== filters.interventionType) return false
        if (filters.priority && row.priority !== filters.priority) return false
        if (filters.status && row.status !== filters.status) return false
        if (filters.realm && row.node?.realm !== filters.realm) return false
        return true
      }),
    [filters, rows, selectedNodeId],
  )

  const filterOptions = useMemo(
    () => ({
      interventionType: unique(rows.map((row) => row.interventionType).filter(isString)),
      priority: unique(rows.map((row) => row.priority).filter(isString)),
      status: unique(rows.map((row) => row.status).filter(isString)),
      realm: unique(rows.map((row) => row.node?.realm).filter(isString)),
    }),
    [rows],
  )

  const hasActiveFilters = Boolean(
    selectedNodeId || filters.interventionType || filters.priority || filters.status || filters.realm,
  )

  const clearFilters = () => {
    setSelectedNodeId("")
    setFilters({ interventionType: "", priority: "", status: "", realm: "" })
  }

  const columns: Array<TableColumn<StrategyRow>> = [
    { key: "photo", label: adminCopy.renovation.preview, render: (_value, row) => <StrategyPhotoThumb row={row} /> },
    { key: "node", label: adminCopy.nodes.title, render: (_value, row) => nodeDisplayName(row.node?.slug, row.node?.nameKey) },
    { key: "title", label: adminCopy.renovation.strategy },
    { key: "interventionType", label: adminCopy.renovation.interventionLabel, render: (value) => getInterventionLabel(isString(value) ? value : undefined) },
    { key: "dimension", label: adminCopy.renovation.dimension, render: (value) => getDimensionLabel(isString(value) ? value : undefined) },
    { key: "priority", label: adminCopy.renovation.priority, render: (value) => adminLabel(adminCopy.common.priority, value) },
    { key: "status", label: adminCopy.common.status, render: (value) => adminLabel(adminCopy.renovation.states, value) },
    { key: "estimatedDuration", label: adminCopy.renovation.duration, render: (value) => String(value ?? "-") },
    { key: "estimatedCostRange", label: adminCopy.renovation.cost, render: (value) => String(value ?? "-") },
  ]

  return (
    <AdminPageShell
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold text-ink disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isGenerating}
            onClick={loadRows}
            type="button"
          >
            <RefreshCw className="h-4 w-4" />
            {adminCopy.common.refresh}
          </button>
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-rice disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isGenerating}
            onClick={runDiagnosis}
            type="button"
          >
            {isGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {isGenerating ? adminCopy.renovation.generating : adminCopy.renovation.generate}
          </button>
        </div>
      }
      title={adminCopy.renovation.title}
    >
      {message ? <AdminNotice tone={messageTone}>{message}</AdminNotice> : null}
      <div className="grid gap-3 md:grid-cols-4">
        <AdminStatCard icon={<Building2 className="h-4 w-4" />} label={adminCopy.renovation.total} value={stats.total} />
        <AdminStatCard icon={<CircleAlert className="h-4 w-4" />} label={adminCopy.renovation.critical} value={stats.critical} />
        <AdminStatCard icon={<LoaderCircle className="h-4 w-4" />} label={adminCopy.common.active} value={stats.active} />
        <AdminStatCard icon={<CheckCircle2 className="h-4 w-4" />} label={adminCopy.common.completed} value={stats.completed} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <div className="grid min-w-0 gap-4">
          <AdminPanel>
            <div className="flex flex-wrap items-end gap-3">
              <FilterSelect
                label={adminCopy.renovation.intervention}
                onChange={(value) => setFilters((current) => ({ ...current, interventionType: value }))}
                options={filterOptions.interventionType.map((value) => ({ label: getInterventionLabel(value), value }))}
                value={filters.interventionType}
              />
              <FilterSelect
                label={adminCopy.renovation.priority}
                onChange={(value) => setFilters((current) => ({ ...current, priority: value }))}
                options={filterOptions.priority.map((value) => ({ label: adminLabel(adminCopy.common.priority, value), value }))}
                value={filters.priority}
              />
              <FilterSelect
                label={adminCopy.common.status}
                onChange={(value) => setFilters((current) => ({ ...current, status: value }))}
                options={filterOptions.status.map((value) => ({ label: adminLabel(adminCopy.renovation.states, value), value }))}
                value={filters.status}
              />
              <FilterSelect
                label={adminCopy.renovation.region}
                onChange={(value) => setFilters((current) => ({ ...current, realm: value }))}
                options={filterOptions.realm.map((value) => ({ label: getRealmLabel(value), value }))}
                value={filters.realm}
              />
              {hasActiveFilters ? (
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-rice px-4 text-sm font-bold text-ink/62"
                  onClick={clearFilters}
                  type="button"
                >
                  <X className="h-4 w-4" />
                  {adminCopy.renovation.clear}
                </button>
              ) : null}
            </div>
            <div className="mt-3 text-xs font-bold text-ink/42">
              {filteredRows.length} / {rows.length} {adminCopy.renovation.strategyCount}
            </div>
          </AdminPanel>

          <AdminDataTable
            columns={columns}
            emptyLabel={adminCopy.renovation.noResults}
            isLoading={isLoading}
            onRowClick={(row) => router.push(`/renovation/${row.id}`)}
            rows={filteredRows}
          />
        </div>

        <AdminPanel>
          <RenovationSpatialDiagram
            nodes={diagramNodes}
            onSelectNode={(nodeId) => setSelectedNodeId((current) => (current === nodeId ? "" : nodeId))}
            selectedNodeId={selectedNodeId}
          />
        </AdminPanel>
      </div>
    </AdminPageShell>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Array<{ label: string; value: string }>
  onChange: (value: string) => void
}) {
  return (
    <label className="grid min-w-36 gap-1 text-xs font-bold text-ink/52">
      {label}
      <select
        className="h-10 rounded-lg border border-line bg-rice px-3 text-sm font-bold text-ink"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option value="">{adminCopy.common.all}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function unique(values: string[]) {
  return Array.from(new Set(values)).sort((left, right) => left.localeCompare(right, "zh-CN"))
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}
