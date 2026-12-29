"use client"

import { useCallback, useEffect, useState } from "react"

import {
  AdminDataTable,
  type TableColumn,
} from "@admin/components/admin-data-table"
import {
  adminWriteControlProps,
  useAdminAccess,
} from "@admin/components/admin-access"
import { AdminNotice } from "@admin/components/admin-page-shell"
import {
  adminApiBase,
  fetchAdminApi,
  fetchWithTimeout,
} from "@admin/lib/admin-api"
import { adminCopy, adminLabel } from "@admin/lib/admin-copy"

interface ActivityRow extends Record<string, unknown> {
  id: string
  courtyardId: string
  activityType: string
  title: string
  maxCapacity: number
  bookedCount: number
  scheduledDate: string
  scheduledTime: string
  status: string
}

interface BookingRow extends Record<string, unknown> {
  id: string
  activityId: string
  guestName: string
  guestCount: number
  status: string
  createdAt: string
}

export default function ActivitiesAdminPage() {
  const { canWrite } = useAdminAccess()
  const [activities, setActivities] = useState<ActivityRow[]>([])
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [selectedActivityId, setSelectedActivityId] = useState("")
  const [message, setMessage] = useState("")
  const [isDemo, setIsDemo] = useState(false)
  const [form, setForm] = useState({
    courtyardId: "ridge-shared-courtyard",
    activityType: "food_class",
    title: "",
    description: "",
    maxCapacity: "12",
    price: "",
    scheduledDate: today(),
    scheduledTime: "10:00",
  })

  const loadActivities = useCallback(async () => {
    const response = await fetchWithTimeout(`${adminApiBase}/activities`)
    const payload = (await response.json()) as {
      data?: ActivityRow[]
      meta?: { degraded?: boolean; demo?: boolean }
    }
    setActivities(payload.data ?? [])
    setIsDemo(payload.meta?.degraded === true || payload.meta?.demo === true)
  }, [])

  const loadBookings = useCallback(async (activityId: string) => {
    if (!activityId) {
      setBookings([])
      return
    }
    const response = await fetchWithTimeout(
      `${adminApiBase}/activity-bookings?activityId=${activityId}`,
    )
    const payload = (await response.json()) as { data?: BookingRow[] }
    setBookings(payload.data ?? [])
  }, [])

  useEffect(() => {
    void loadActivities()
  }, [loadActivities])

  useEffect(() => {
    void loadBookings(selectedActivityId)
  }, [loadBookings, selectedActivityId])

  async function createActivity() {
    try {
      await fetchAdminApi("/activities", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          maxCapacity: Number(form.maxCapacity),
          price: form.price ? Number(form.price) : null,
        }),
      })
      setMessage(adminCopy.activities.created)
      setForm((current) => ({ ...current, title: "", description: "" }))
      await loadActivities()
    } catch {
      setMessage(adminCopy.activities.failed)
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await fetchAdminApi("/activities", {
        method: "PATCH",
        body: JSON.stringify({ id, status }),
      })
      setMessage(adminCopy.activities.updated)
      await loadActivities()
    } catch {
      setMessage(adminCopy.activities.updateFailed)
    }
  }

  const activityColumns: Array<TableColumn<ActivityRow>> = [
    { key: "title", label: adminCopy.activities.activity },
    { key: "courtyardId", label: adminCopy.activities.courtyard },
    { key: "activityType", label: adminCopy.common.type },
    { key: "scheduledDate", label: adminCopy.common.date },
    { key: "scheduledTime", label: adminCopy.common.time },
    {
      key: "bookedCount",
      label: adminCopy.activities.booked,
      render: (_value, row) => `${row.bookedCount}/${row.maxCapacity}`,
    },
    { key: "status", label: adminCopy.common.status, render: (value) => adminLabel(adminCopy.activities.states, value) },
    {
      key: "id",
      label: adminCopy.common.operation,
      render: (_value, row) => (
        <span className="flex gap-2">
          <button
            className="text-water"
            onClick={() => setSelectedActivityId(row.id)}
            type="button"
          >
            {adminCopy.activities.book}
          </button>
          <button
            className="text-lychee"
            {...adminWriteControlProps(canWrite)}
            onClick={() => updateStatus(row.id, "cancelled")}
            type="button"
          >
            {adminCopy.activities.cancel}
          </button>
        </span>
      ),
    },
  ]

  const bookingColumns: Array<TableColumn<BookingRow>> = [
    { key: "guestName", label: adminCopy.activities.name },
    { key: "guestCount", label: adminCopy.activities.count },
    { key: "status", label: adminCopy.common.status, render: (value) => adminLabel(adminCopy.activities.states, value) },
    {
      key: "createdAt",
      label: adminCopy.common.time,
      render: (value) => new Date(String(value)).toLocaleString("zh-CN"),
    },
  ]

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-extrabold">
          {adminCopy.activities.title}
        </h1>
      </header>

      {message ? (
        <div className="rounded-md bg-rice p-3 text-sm font-bold text-ink/70">
          {message}
        </div>
      ) : null}
      {isDemo ? (
        <AdminNotice>{adminCopy.activities.demo}</AdminNotice>
      ) : null}

      <section className="rounded-lg border border-stone bg-white p-5 shadow-soft">
        <h2 className="text-lg font-extrabold">
          {adminCopy.activities.create}
        </h2>
        <fieldset
          className="m-0 mt-4 grid min-w-0 gap-3 border-0 p-0 md:grid-cols-4"
          {...adminWriteControlProps(canWrite)}
        >
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
            placeholder={adminCopy.activities.heading}
            value={form.title}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, activityType: event.target.value })
            }
            placeholder={adminCopy.common.type}
            value={form.activityType}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, courtyardId: event.target.value })
            }
            placeholder={adminCopy.activities.courtyardId}
            value={form.courtyardId}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, maxCapacity: event.target.value })
            }
            placeholder={adminCopy.nodes.capacity}
            value={form.maxCapacity}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, scheduledDate: event.target.value })
            }
            type="date"
            value={form.scheduledDate}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, scheduledTime: event.target.value })
            }
            type="time"
            value={form.scheduledTime}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setForm({ ...form, price: event.target.value })
            }
            placeholder={adminCopy.products.price}
            value={form.price}
          />
          <button
            className="h-10 rounded-full bg-ink px-4 text-sm font-bold text-white"
            {...adminWriteControlProps(canWrite)}
            onClick={createActivity}
            type="button"
          >
            {adminCopy.activities.create}
          </button>
        </fieldset>
        <textarea
          className="mt-3 min-h-20 w-full rounded-md border border-stone bg-rice p-3 text-sm font-semibold"
          {...adminWriteControlProps(canWrite)}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          placeholder={adminCopy.activities.description}
          value={form.description}
        />
      </section>

      <AdminDataTable
        columns={activityColumns}
        emptyLabel={adminCopy.activities.noData}
        rows={activities}
      />

      <section className="rounded-lg border border-stone bg-white p-5 shadow-soft">
        <h2 className="text-lg font-extrabold">
          {adminCopy.activities.bookings}
        </h2>
        <div className="mt-4">
          <AdminDataTable
            columns={bookingColumns}
            emptyLabel={adminCopy.activities.noBookings}
            rows={bookings}
          />
        </div>
      </section>
    </div>
  )
}

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai" }).format(
    new Date(),
  )
}
