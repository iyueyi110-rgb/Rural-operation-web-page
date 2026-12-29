"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import {
  AdminDataTable,
  type TableColumn,
} from "@admin/components/admin-data-table"
import {
  AdminNotice,
  AdminPageShell,
  AdminPanel,
} from "@admin/components/admin-page-shell"
import { adminApiBase, fetchWithTimeout } from "@admin/lib/admin-api"
import { adminCopy } from "@admin/lib/admin-copy"

interface CrossRow extends Record<string, unknown> {
  nodeId: string
  nodeName: string
  peopleCount: number
  revenue: number
  orderCount: number
  conversionRate: number | null
  roi: number | null
  note?: string
}

interface RouteRankingRow extends Record<string, unknown> {
  routeId: string
  generationCount: number
  providers: Record<string, number>
}

type SortKey = "conversionRate" | "revenue" | "peopleCount"

export default function AnalyticsPage() {
  const [rows, setRows] = useState<CrossRow[]>([])
  const [routeRows, setRouteRows] = useState<RouteRankingRow[]>([])
  const [date, setDate] = useState(today())
  const [sortKey, setSortKey] = useState<SortKey>("conversionRate")
  const [isLoading, setIsLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  const loadRows = useCallback(async () => {
    setIsLoading(true)
    const [response, routeResponse] = await Promise.all([
      fetchWithTimeout(
        `${adminApiBase}/analytics/cross/flow-vs-spend?date=${date}`,
      ),
      fetchWithTimeout(`${adminApiBase}/analytics/routes/ranking?days=30`),
    ])
    const payload = (await response.json()) as {
      data?: CrossRow[]
      meta?: { degraded?: boolean }
    }
    const routePayload = (await routeResponse.json()) as {
      data?: RouteRankingRow[]
    }
    setRows(payload.data ?? [])
    setRouteRows(routePayload.data ?? [])
    setIsDemo(payload.meta?.degraded === true)
    setIsLoading(false)
  }, [date])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const sortedRows = [...rows].sort(
    (a, b) => Number(b[sortKey] ?? -1) - Number(a[sortKey] ?? -1),
  )
  const columns = useMemo<Array<TableColumn<CrossRow>>>(
    () => [
      { key: "nodeName", label: adminCopy.common.node },
      { key: "peopleCount", label: adminCopy.analytics.peopleCount },
      {
        key: "revenue",
        label: adminCopy.analytics.revenue,
        render: (value) => `¥${value}`,
      },
      { key: "orderCount", label: adminCopy.analytics.orderCount },
      {
        key: "conversionRate",
        label: adminCopy.analytics.conversionRate,
        render: (value) =>
          value == null ? adminCopy.analytics.noTraffic : `${(Number(value) * 100).toFixed(1)}%`,
      },
      {
        key: "roi",
        label: adminCopy.analytics.roi,
        render: (value) =>
          value == null ? adminCopy.analytics.noTraffic : `¥${Number(value).toFixed(2)}`,
      },
    ],
    [],
  )
  const routeColumns = useMemo<Array<TableColumn<RouteRankingRow>>>(
    () => [
      { key: "routeId", label: adminCopy.analytics.route },
      { key: "generationCount", label: adminCopy.analytics.times },
      {
        key: "providers",
        label: adminCopy.common.source,
        render: (value) =>
          Object.entries(value as Record<string, number>)
            .map(([provider, count]) => `${provider}:${count}`)
            .join(" / ") || "-",
      },
    ],
    [],
  )

  return (
    <AdminPageShell title={adminCopy.analytics.title}>
      <AdminPanel className="grid gap-3 p-4 md:grid-cols-2">
        <input
          className="h-10 rounded-md border border-line bg-rice px-3 outline-none transition focus:border-water focus:bg-white"
          onChange={(event) => setDate(event.target.value)}
          type="date"
          value={date}
        />
        <select
          className="h-10 rounded-md border border-line bg-rice px-3 outline-none transition focus:border-water focus:bg-white"
          onChange={(event) => setSortKey(event.target.value as SortKey)}
          value={sortKey}
        >
          <option value="conversionRate">{adminCopy.analytics.conversion}</option>
          <option value="revenue">{adminCopy.analytics.amount}</option>
          <option value="peopleCount">{adminCopy.analytics.traffic}</option>
        </select>
      </AdminPanel>
      {isDemo ? (
        <AdminNotice>{adminCopy.analytics.demo}</AdminNotice>
      ) : null}
      <AdminDataTable
        columns={columns}
        emptyLabel={adminCopy.analytics.noData}
        isLoading={isLoading}
        rows={sortedRows}
      />
      <AdminPanel>
        <h2 className="text-lg font-extrabold">{adminCopy.analytics.routes}</h2>
        <div className="mt-4">
          <AdminDataTable
            columns={routeColumns}
            emptyLabel={adminCopy.analytics.noRoutes}
            isLoading={isLoading}
            rows={routeRows}
          />
        </div>
      </AdminPanel>
    </AdminPageShell>
  )
}

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai" }).format(
    new Date(),
  )
}
