"use client"

import { useCallback, useEffect, useState } from "react"
import { CloudRain, Droplets, Gauge, Thermometer, Waves } from "lucide-react"

import {
  adminWriteControlProps,
  useAdminAccess,
} from "@admin/components/admin-access"
import {
  adminApiBase,
  fetchAdminApi,
  fetchWithTimeout,
} from "@admin/lib/admin-api"
import { adminCopy, adminLabel } from "@admin/lib/admin-copy"

interface SensorReading {
  id: string
  sensorId: string
  type: string
  value: number
  unit: string
  nodeId?: string
  createdAt: string
}

interface ControlCommand {
  id: string
  type: string
  priority: string
  reason: string
  status: string
  triggeredBy: string
  createdAt: string
}

const sensorMeta = {
  rainfall: { label: adminCopy.infrastructure.rainfall, icon: CloudRain },
  soil_moisture: { label: adminCopy.infrastructure.soil, icon: Droplets },
  water_level: { label: adminCopy.infrastructure.water, icon: Waves },
  temperature: { label: adminCopy.infrastructure.temperature, icon: Thermometer },
  humidity: { label: adminCopy.infrastructure.humidity, icon: Gauge },
} as const

export default function InfrastructurePage() {
  const { canWrite } = useAdminAccess()
  const [sensors, setSensors] = useState<SensorReading[]>([])
  const [commands, setCommands] = useState<ControlCommand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeciding, setIsDeciding] = useState(false)
  const [message, setMessage] = useState("")
  const [manualReading, setManualReading] = useState({
    sensorId: "manual-soil-01",
    type: "soil_moisture",
    value: "28",
    unit: "%",
    nodeId: "",
  })

  const loadData = useCallback(async () => {
    setIsLoading(true)
    const [sensorResponse, commandResponse] = await Promise.all([
      fetchWithTimeout(`${adminApiBase}/infrastructure/sensors/latest`),
      fetchWithTimeout(`${adminApiBase}/infrastructure/commands`),
    ])
    const sensorPayload = (await sensorResponse.json()) as {
      data?: SensorReading[]
    }
    const commandPayload = (await commandResponse.json()) as {
      data?: ControlCommand[]
    }
    setSensors(sensorPayload.data ?? [])
    setCommands(commandPayload.data ?? [])
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  async function runDecision() {
    setIsDeciding(true)
    setMessage("")
    try {
      await fetchAdminApi("/infrastructure/decide", { method: "POST" })
      setMessage(adminCopy.infrastructure.generated)
      await loadData()
    } catch {
      setMessage(adminCopy.infrastructure.failed)
    } finally {
      setIsDeciding(false)
    }
  }

  async function updateCommand(
    id: string,
    status: "approved" | "rejected" | "executed",
  ) {
    try {
      await fetchAdminApi("/infrastructure/commands", {
        method: "PATCH",
        body: JSON.stringify({ id, status }),
      })
      setMessage(adminCopy.infrastructure.updated)
      await loadData()
    } catch {
      setMessage(adminCopy.infrastructure.updateFailed)
    }
  }

  async function submitManualReading() {
    try {
      await fetchAdminApi("/infrastructure/sensors", {
        method: "POST",
        body: JSON.stringify({
          readings: [
            {
              ...manualReading,
              value: Number(manualReading.value),
              source: "manual",
            },
          ],
        }),
      })
      setMessage(adminCopy.infrastructure.saved)
      await loadData()
    } catch {
      setMessage(adminCopy.infrastructure.saveFailed)
    }
  }

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-extrabold">
          {adminCopy.infrastructure.title}
        </h1>
      </header>

      {message ? (
        <div className="rounded-md bg-rice p-3 text-sm font-bold text-ink/70">
          {message}
        </div>
      ) : null}

      <section className="rounded-lg border border-stone bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            {adminCopy.infrastructure.sensors}
          </h2>
          <button
            className="h-10 rounded-full border border-stone px-4 text-sm font-bold"
            onClick={loadData}
            type="button"
          >
            {adminCopy.common.refresh}
          </button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {(sensors.length > 0 ? sensors : placeholderSensors()).map(
            (sensor) => {
              const meta = sensorMeta[
                sensor.type as keyof typeof sensorMeta
              ] ?? { label: sensor.type, icon: Gauge }
              const Icon = meta.icon
              const hasValue = sensors.length > 0
              return (
                <div
                  className="rounded-md bg-rice p-4"
                  key={`${sensor.sensorId}-${sensor.type}`}
                >
                  <Icon className="h-5 w-5 text-water" />
                  <div className="mt-3 text-sm font-extrabold">
                    {meta.label}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-ink/54">
                    {hasValue
                      ? new Date(sensor.createdAt).toLocaleString("zh-CN")
                      : adminCopy.infrastructure.pending}
                  </div>
                  <div
                    className={
                      hasValue
                        ? "mt-3 text-2xl font-extrabold"
                        : "mt-3 text-2xl font-extrabold text-ink/30"
                    }
                  >
                    {hasValue ? sensor.value : "--"} {sensor.unit}
                  </div>
                </div>
              )
            },
          )}
        </div>
        {sensors.length === 0 ? (
          <p className="mt-4 text-sm font-semibold leading-6 text-ink/56">
            {adminCopy.infrastructure.noSensorData}
          </p>
        ) : null}
      </section>

      <section className="rounded-lg border border-stone bg-white p-5 shadow-soft">
        <h2 className="text-lg font-extrabold">{adminCopy.infrastructure.input}</h2>
        <fieldset
          className="m-0 mt-4 grid min-w-0 gap-3 border-0 p-0 md:grid-cols-5"
          {...adminWriteControlProps(canWrite)}
        >
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setManualReading({
                ...manualReading,
                sensorId: event.target.value,
              })
            }
            placeholder={adminCopy.infrastructure.sensorId}
            value={manualReading.sensorId}
          />
          <select
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setManualReading({ ...manualReading, type: event.target.value })
            }
            value={manualReading.type}
          >
            <option value="rainfall">{adminCopy.infrastructure.rainfall}</option>
            <option value="soil_moisture">{adminCopy.infrastructure.soil}</option>
            <option value="water_level">{adminCopy.infrastructure.water}</option>
            <option value="temperature">{adminCopy.infrastructure.temperature}</option>
            <option value="humidity">{adminCopy.infrastructure.humidity}</option>
          </select>
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setManualReading({ ...manualReading, value: event.target.value })
            }
            placeholder={adminCopy.infrastructure.value}
            value={manualReading.value}
          />
          <input
            className="h-10 rounded-md border border-stone bg-rice px-3"
            onChange={(event) =>
              setManualReading({ ...manualReading, unit: event.target.value })
            }
            placeholder={adminCopy.infrastructure.unit}
            value={manualReading.unit}
          />
          <button
            className="h-10 rounded-full bg-ink px-4 text-sm font-bold text-white"
            onClick={submitManualReading}
            {...adminWriteControlProps(canWrite)}
            type="button"
          >
            {adminCopy.infrastructure.record}
          </button>
        </fieldset>
      </section>

      <section className="rounded-lg border border-stone bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            {adminCopy.infrastructure.commands}
          </h2>
          <button
            className="h-10 rounded-full bg-ink px-4 text-sm font-bold text-white disabled:bg-ink/30"
            disabled={isDeciding}
            onClick={runDecision}
            type="button"
          >
            {isDeciding ? adminCopy.infrastructure.generating : adminCopy.infrastructure.generate}
          </button>
        </div>
        <div className="mt-4 grid gap-3">
          {commands.length > 0 ? (
            commands.map((command) => (
              <article
                className="rounded-md border border-stone bg-rice p-4"
                key={command.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-extrabold">
                    {command.type} · {adminLabel(adminCopy.common.priority, command.priority)}
                  </div>
                  <div className="text-xs font-bold text-water">
                    {adminLabel(adminCopy.infrastructure.states, command.status)} · {command.triggeredBy}
                  </div>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink/66">
                  {command.reason}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {command.status === "pending" ? (
                    <>
                      <button
                        className="rounded-full bg-moss px-3 py-1 text-xs font-bold text-white"
                        onClick={() => updateCommand(command.id, "approved")}
                        {...adminWriteControlProps(canWrite)}
                        type="button"
                      >
                        {adminCopy.infrastructure.adopt}
                      </button>
                      <button
                        className="rounded-full border border-stone px-3 py-1 text-xs font-bold"
                        onClick={() => updateCommand(command.id, "rejected")}
                        {...adminWriteControlProps(canWrite)}
                        type="button"
                      >
                        {adminCopy.infrastructure.dismiss}
                      </button>
                    </>
                  ) : null}
                  {command.status === "approved" ? (
                    <button
                      className="rounded-full bg-water px-3 py-1 text-xs font-bold text-white"
                      onClick={() => updateCommand(command.id, "executed")}
                      {...adminWriteControlProps(canWrite)}
                      type="button"
                    >
                      {adminCopy.infrastructure.executed}
                    </button>
                  ) : null}
                </div>
              </article>
            ))
          ) : (
            <p className="rounded-md bg-rice p-4 text-sm font-semibold leading-6 text-ink/58">
              {adminCopy.infrastructure.noCommandData}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

function placeholderSensors(): SensorReading[] {
  return [
    {
      id: "rainfall",
      sensorId: "pending-rainfall",
      type: "rainfall",
      value: 0,
      unit: "mm",
      createdAt: "",
    },
    {
      id: "soil",
      sensorId: "pending-soil",
      type: "soil_moisture",
      value: 0,
      unit: "%",
      createdAt: "",
    },
    {
      id: "water",
      sensorId: "pending-water",
      type: "water_level",
      value: 0,
      unit: "m",
      createdAt: "",
    },
    {
      id: "temperature",
      sensorId: "pending-temperature",
      type: "temperature",
      value: 0,
      unit: "°C",
      createdAt: "",
    },
    {
      id: "humidity",
      sensorId: "pending-humidity",
      type: "humidity",
      value: 0,
      unit: "%",
      createdAt: "",
    },
  ]
}
