"use client"

import { adminCopy } from "@admin/lib/admin-copy"
import { useCallback, useEffect, useState } from "react"

import { AdminDataTable, type TableColumn } from "@admin/components/admin-data-table"
import { AdminNotice, AdminPageShell, AdminPanel } from "@admin/components/admin-page-shell"
import { fetchAdminApi, nodeDisplayName } from "@admin/lib/admin-api"
import { demoBuildingAssessments, getRenovationDemoPhoto } from "@admin/lib/renovation-demo-data"

interface AssessmentRow extends Record<string, unknown> {
  id: string
  nodeId: string
  assessedAt: string
  structuralScore: number
  aestheticScore: number
  functionalScore: number
  safetyScore: number
  energyScore: number
  ecologicalScore: number
  photo?: string
  demolitionRecommendation?: string | null
  reusePotential?: string | null
  source: string
  node?: { slug?: string | null; nameKey?: string | null; realm?: string | null }
}

function applyAssessmentFallback(rows: AssessmentRow[]) {
  return rows.length > 0 ? rows : demoBuildingAssessments
}

function AssessmentPhotoThumb({ row }: { row: AssessmentRow }) {
  const photo = getRenovationDemoPhoto(row.node?.slug)
  return (
    <div
      aria-label={photo?.alt ?? adminCopy.renovation.assessmentPhoto}
      className="h-10 w-16 rounded-md bg-rice bg-cover bg-center"
      role="img"
      style={{ backgroundImage: photo ? `url(${photo.url})` : undefined }}
    />
  )
}

const demolitionLabel: Record<string, string> = {
  none: adminCopy.renovation.preserve,
  partial: adminCopy.renovation.partial,
  full: adminCopy.renovation.full,
  conditional: adminCopy.renovation.conditional,
}

export default function AssessmentsPage() {
  const [rows, setRows] = useState<AssessmentRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"error" | "neutral">("error")

  const loadRows = useCallback(async () => {
    setIsLoading(true)
    setMessage("")
    try {
      const payload = await fetchAdminApi<{ data: AssessmentRow[] }>("/renovation/assessments")
      const nextRows = applyAssessmentFallback(payload.data ?? [])
      setRows(nextRows)
      if (!payload.data?.length) {
        setMessageTone("neutral")
        setMessage(adminCopy.renovation.emptyAssessments)
      }
    } catch {
      setRows(demoBuildingAssessments)
      setMessageTone("neutral")
      setMessage(adminCopy.renovation.failedAssessments)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const columns: Array<TableColumn<AssessmentRow>> = [
    { key: "photo", label: adminCopy.renovation.preview, render: (_value, row) => <AssessmentPhotoThumb row={row} /> },
    { key: "node", label: adminCopy.nodes.title, render: (_value, row) => nodeDisplayName(row.node?.slug, row.node?.nameKey) },
    { key: "assessedAt", label: adminCopy.renovation.time, render: (value) => new Date(String(value)).toLocaleString("zh-CN") },
    { key: "structuralScore", label: adminCopy.renovation.structure },
    { key: "safetyScore", label: adminCopy.renovation.safety },
    { key: "energyScore", label: adminCopy.renovation.energyLabel },
    { key: "ecologicalScore", label: adminCopy.renovation.ecologyLabel },
    {
      key: "demolitionRecommendation",
      label: adminCopy.renovation.demolition,
      render: (value) => demolitionLabel[String(value)] ?? String(value ?? "-"),
    },
    { key: "reusePotential", label: adminCopy.renovation.reuse, render: (value) => String(value ?? "-") },
  ]

  return (
    <AdminPageShell title={adminCopy.renovation.assessments}>
      {message ? <AdminNotice tone={messageTone}>{message}</AdminNotice> : null}
      <AdminPanel className="min-w-0">
        <AdminDataTable columns={columns} emptyLabel={adminCopy.renovation.noAssessments} isLoading={isLoading} rows={rows} />
      </AdminPanel>
    </AdminPageShell>
  )
}
