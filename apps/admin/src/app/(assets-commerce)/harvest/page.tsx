"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import {
  adminWriteControlProps,
  useAdminAccess,
} from "@admin/components/admin-access"
import {
  AdminDataTable,
  type TableColumn,
} from "@admin/components/admin-data-table"
import { adminApiBase, fetchAdminApi } from "@admin/lib/admin-api"
import { adminCopy, adminLabel } from "@admin/lib/admin-copy"

interface ShipmentRow {
  id: string
  harvestBookingId: string
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  courier?: string
  trackingNumber?: string
  status: "pending" | "picking" | "shipping" | "delivered"
}

interface HarvestRow extends Record<string, unknown> {
  id: string
  treeId: string
  scheduledDate: string
  timeSlot: string
  guestCount: number
  guestName?: string
  guestPhone?: string
  fruitDestination?: string
  destinationNote?: string
  status: string
  createdAt: string
  shipment?: ShipmentRow
}

const shipmentStatuses: ShipmentRow["status"][] = [
  "pending",
  "picking",
  "shipping",
  "delivered",
]

function getNextShipmentStatus(status?: ShipmentRow["status"]) {
  if (!status) return "pending"
  const index = shipmentStatuses.indexOf(status)
  return shipmentStatuses[Math.min(index + 1, shipmentStatuses.length - 1)]
}

export default function HarvestPage() {
  const { canWrite } = useAdminAccess()
  const [rows, setRows] = useState<HarvestRow[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [message, setMessage] = useState("")
  const [shipmentDraft, setShipmentDraft] = useState({
    recipientName: "",
    recipientPhone: "",
    recipientAddress: "",
    courier: "",
    trackingNumber: "",
    status: "pending" as ShipmentRow["status"],
  })

  const selectedRow = useMemo(
    () => rows.find((row) => row.id === selectedId) ?? rows[0],
    [rows, selectedId],
  )

  const loadRows = useCallback(async () => {
    setIsLoading(true)
    setLoadFailed(false)
    try {
      const payload = await fetchAdminApi<{ data?: HarvestRow[] }>(
        "/harvest-bookings",
      )
      const nextRows = payload.data ?? []
      setRows(nextRows)
      setSelectedId((current) =>
        current && nextRows.some((row) => row.id === current)
          ? current
          : (nextRows[0]?.id ?? ""),
      )
    } catch {
      setLoadFailed(true)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  useEffect(() => {
    if (!selectedRow) return
    setShipmentDraft({
      recipientName:
        selectedRow.shipment?.recipientName ?? selectedRow.guestName ?? "",
      recipientPhone:
        selectedRow.shipment?.recipientPhone ?? selectedRow.guestPhone ?? "",
      recipientAddress: selectedRow.shipment?.recipientAddress ?? "",
      courier: selectedRow.shipment?.courier ?? "",
      trackingNumber: selectedRow.shipment?.trackingNumber ?? "",
      status: selectedRow.shipment
        ? getNextShipmentStatus(selectedRow.shipment.status)
        : "pending",
    })
  }, [selectedRow])

  async function updateStatus(id: string, status: string) {
    try {
      await fetchAdminApi("/harvest-bookings", {
        method: "PATCH",
        body: JSON.stringify({ id, status }),
      })
      setMessage(adminCopy.harvest.updated)
      await loadRows()
    } catch {
      setMessage(adminCopy.harvest.updateFailed)
    }
  }

  async function updateDestination(row: HarvestRow, fruitDestination: string) {
    try {
      await fetchAdminApi("/harvest-bookings", {
        method: "PATCH",
        body: JSON.stringify({
          id: row.id,
          status: row.status,
          fruitDestination,
          destinationNote: row.destinationNote ?? "",
        }),
      })
      setMessage(adminCopy.harvest.destinationUpdated)
      await loadRows()
    } catch {
      setMessage(adminCopy.harvest.destinationFailed)
    }
  }

  async function saveShipment() {
    if (!selectedRow) return

    const payload = {
      harvestBookingId: selectedRow.id,
      recipientName: shipmentDraft.recipientName,
      recipientPhone: shipmentDraft.recipientPhone,
      recipientAddress: shipmentDraft.recipientAddress,
      courier: shipmentDraft.courier,
      trackingNumber: shipmentDraft.trackingNumber,
      status: shipmentDraft.status,
    }

    try {
      await fetchAdminApi("/harvest-shipments", {
        method: selectedRow.shipment ? "PATCH" : "POST",
        body: JSON.stringify(
          selectedRow.shipment
            ? { id: selectedRow.shipment.id, ...payload }
            : payload,
        ),
      })

      setMessage(adminCopy.harvest.saved)
      await loadRows()
    } catch {
      setMessage(adminCopy.harvest.failed)
    }
  }

  const columns: Array<TableColumn<HarvestRow>> = [
    { key: "treeId", label: adminCopy.harvest.tree },
    { key: "scheduledDate", label: adminCopy.harvest.date },
    { key: "timeSlot", label: adminCopy.harvest.timeSlot },
    { key: "guestCount", label: adminCopy.harvest.guestCount },
    {
      key: "fruitDestination",
      label: adminCopy.harvest.destination,
      render: (value) => String(value ?? adminCopy.harvest.unset),
    },
    {
      key: "status",
      label: adminCopy.harvest.status,
      render: (value) => adminLabel(adminCopy.harvest.states, value),
    },
    {
      key: "shipment",
      label: adminCopy.harvest.shipment,
      render: (_value, row) =>
        row.shipment
          ? adminLabel(adminCopy.harvest.shipping, row.shipment.status)
          : adminCopy.harvest.notCreated,
    },
    {
      key: "id",
      label: adminCopy.common.operation,
      render: (_value, row) => (
        <span className="flex flex-wrap gap-2">
          <button
            className="text-moss"
            {...adminWriteControlProps(canWrite)}
            onClick={() => updateStatus(row.id, "confirmed")}
            type="button"
          >
            {adminCopy.common.confirm}
          </button>
          <button
            className="text-water"
            {...adminWriteControlProps(canWrite)}
            onClick={() => updateStatus(row.id, "completed")}
            type="button"
          >
            {adminCopy.harvest.done}
          </button>
          <button
            className="text-lychee"
            {...adminWriteControlProps(canWrite)}
            onClick={() => updateDestination(row, "加工")}
            type="button"
          >
            {adminCopy.harvest.process}
          </button>
          <button
            className="text-ink/70"
            {...adminWriteControlProps(canWrite)}
            onClick={() => updateDestination(row, "销售")}
            type="button"
          >
            {adminCopy.harvest.sell}
          </button>
          <button
            className="font-bold text-water"
            onClick={() => setSelectedId(row.id)}
            type="button"
          >
            {adminCopy.harvest.shipment}
          </button>
        </span>
      ),
    },
  ]

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-extrabold">{adminCopy.harvest.title}</h1>
      </header>
      {message ? (
        <div className="rounded-md bg-rice p-3 text-sm font-bold text-ink/70">
          {message}
        </div>
      ) : null}
      {loadFailed ? (
        <div role="alert" className="font-semibold text-lychee">
          {adminCopy.common.error}
        </div>
      ) : null}
      {!loadFailed || rows.length > 0 ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <AdminDataTable
            columns={columns}
            emptyLabel={adminCopy.harvest.noData}
            isLoading={isLoading}
            rows={rows}
          />
          <aside className="rounded-lg border border-stone bg-white p-5 shadow-soft">
            <p className="text-sm font-bold text-water">
              {adminCopy.harvest.forward}
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              {selectedRow
                ? `${selectedRow.treeId} / ${selectedRow.scheduledDate}`
                : adminCopy.harvest.select}
            </h2>
            <fieldset
              className="m-0 mt-4 grid min-w-0 gap-3 border-0 p-0"
              {...adminWriteControlProps(canWrite)}
            >
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.recipient}
                <input
                  className="h-10 rounded-md border border-stone px-3"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      recipientName: event.target.value,
                    }))
                  }
                  value={shipmentDraft.recipientName}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.phone}
                <input
                  className="h-10 rounded-md border border-stone px-3"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      recipientPhone: event.target.value,
                    }))
                  }
                  value={shipmentDraft.recipientPhone}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.address}
                <textarea
                  className="min-h-20 rounded-md border border-stone px-3 py-2"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      recipientAddress: event.target.value,
                    }))
                  }
                  value={shipmentDraft.recipientAddress}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.carrier}
                <input
                  className="h-10 rounded-md border border-stone px-3"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      courier: event.target.value,
                    }))
                  }
                  value={shipmentDraft.courier}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.tracking}
                <input
                  className="h-10 rounded-md border border-stone px-3"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      trackingNumber: event.target.value,
                    }))
                  }
                  value={shipmentDraft.trackingNumber}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-ink/70">
                {adminCopy.harvest.next}
                <select
                  className="h-10 rounded-md border border-stone px-3"
                  onChange={(event) =>
                    setShipmentDraft((draft) => ({
                      ...draft,
                      status: event.target.value as ShipmentRow["status"],
                    }))
                  }
                  value={shipmentDraft.status}
                >
                  {shipmentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {adminCopy.harvest.shipping[status]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="mt-2 h-11 rounded-full bg-ink px-5 text-sm font-bold text-white disabled:opacity-50"
                {...adminWriteControlProps(canWrite, !selectedRow)}
                onClick={saveShipment}
                type="button"
              >
                {adminCopy.harvest.save}
              </button>
            </fieldset>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
