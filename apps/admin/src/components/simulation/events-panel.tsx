import { adminCopy } from "@admin/lib/admin-copy"
import { RefreshCw } from "lucide-react"

import { displayDate, type EventFilters } from "@admin/lib/simulation-admin"
import {
  ActionButton,
  controlClass,
  PolicyBadge,
  SectionHeading,
  tdClass,
  thClass,
} from "./shared"
import {
  actorTypeLabel,
  eventTypeLabels,
  runLabel,
  type SimulationEvent,
  type SimulationRun,
} from "./types"

export function EventsPanel({
  busy,
  events,
  filters,
  onChange,
  onLoad,
  runs,
}: {
  busy: boolean
  events: SimulationEvent[]
  filters: EventFilters
  onChange: (filters: EventFilters) => void
  onLoad: () => void
  runs: SimulationRun[]
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone bg-white shadow-soft">
      <div className="border-b border-stone p-5">
        <SectionHeading
          title={adminCopy.simulation.events}
        />
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <select
            aria-label={adminCopy.simulation.filter}
            className={controlClass}
            value={filters.runId}
            onChange={(event) =>
              onChange({ ...filters, runId: event.target.value })
            }
          >
            <option value="">{adminCopy.simulation.allRuns}</option>
            {runs.map((run) => (
              <option key={run.id} value={run.id}>
                {runLabel(run)}
              </option>
            ))}
          </select>
          <input
            aria-label={adminCopy.simulation.adoptionFilter}
            className={controlClass}
            placeholder={adminCopy.simulation.adoption}
            value={filters.adoptionId}
            onChange={(event) =>
              onChange({ ...filters, adoptionId: event.target.value })
            }
          />
          <input
            aria-label={adminCopy.simulation.taskFilter}
            className={controlClass}
            placeholder={adminCopy.simulation.task}
            value={filters.taskId}
            onChange={(event) =>
              onChange({ ...filters, taskId: event.target.value })
            }
          />
          <input
            aria-label={adminCopy.simulation.actorFilter}
            className={controlClass}
            placeholder={adminCopy.simulation.actor}
            value={filters.actorId}
            onChange={(event) =>
              onChange({ ...filters, actorId: event.target.value })
            }
          />
          <select
            aria-label={adminCopy.simulation.roleFilter}
            className={controlClass}
            value={filters.actorType}
            onChange={(event) =>
              onChange({ ...filters, actorType: event.target.value })
            }
          >
            <option value="">{adminCopy.simulation.allRoles}</option>
            <option value="villager">{adminCopy.simulation.villager}</option>
            <option value="reviewer">{adminCopy.simulation.reviewer}</option>
            <option value="operator">{adminCopy.simulation.operator}</option>
            <option value="system">{adminCopy.simulation.system}</option>
          </select>
          <input
            aria-label={adminCopy.simulation.eventFilter}
            className={controlClass}
            placeholder={adminCopy.simulation.eventType}
            value={filters.eventType}
            onChange={(event) =>
              onChange({ ...filters, eventType: event.target.value })
            }
          />
          <select
            aria-label={adminCopy.simulation.versionFilter}
            className={controlClass}
            value={filters.policyVersion}
            onChange={(event) =>
              onChange({ ...filters, policyVersion: event.target.value })
            }
          >
            <option value="">{adminCopy.simulation.allVersions}</option>
            <option>V0</option>
            <option>V1</option>
          </select>
          <input
            aria-label={adminCopy.simulation.from}
            className={controlClass}
            type="datetime-local"
            value={filters.startTime}
            onChange={(event) =>
              onChange({ ...filters, startTime: event.target.value })
            }
          />
          <input
            aria-label={adminCopy.simulation.to}
            className={controlClass}
            type="datetime-local"
            value={filters.endTime}
            onChange={(event) =>
              onChange({ ...filters, endTime: event.target.value })
            }
          />
          <div className="flex justify-end xl:col-span-4">
            <ActionButton
              disabled={busy}
              icon={
                <RefreshCw
                  className={`h-4 w-4 ${busy ? "animate-spin" : ""}`}
                />
              }
              label={adminCopy.simulation.find}
              onClick={onLoad}
              compact
            />
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-rice/80 text-xs font-extrabold text-ink/48">
            <tr>
              <th className={thClass}>{adminCopy.simulation.time}</th>
              <th className={thClass}>{adminCopy.simulation.event}</th>
              <th className={thClass}>{adminCopy.renovation.strategy}</th>
              <th className={thClass}>{adminCopy.simulation.orderTask}</th>
              <th className={thClass}>{adminCopy.simulation.person}</th>
              <th className={thClass}>{adminCopy.simulation.statusChange}</th>
              <th className={thClass}>{adminCopy.simulation.eventData}</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr className="border-t border-stone/70 align-top" key={event.id}>
                <td className={`${tdClass} whitespace-nowrap`}>
                  {displayDate(event.occurredAt ?? event.timestamp)}
                </td>
                <td className={`${tdClass} font-extrabold`}>
                  {eventTypeLabels[event.eventType ?? ""] ??
                    event.eventType ??
                    adminCopy.simulation.unknownEvent}
                  <div className="mt-1 font-mono text-[10px] font-normal text-ink/35">
                    {event.id}
                  </div>
                </td>
                <td className={tdClass}>
                  {event.policyVersion ? (
                    <PolicyBadge version={event.policyVersion} />
                  ) : (
                    "—"
                  )}
                </td>
                <td className={`${tdClass} text-xs`}>
                  <div>{event.adoptionId ?? "—"}</div>
                  <div className="mt-1 text-ink/45">{event.taskId ?? "—"}</div>
                </td>
                <td className={`${tdClass} text-xs`}>
                  {actorTypeLabel(event.actorType)}
                  <div className="mt-1 text-ink/45">{event.actorId ?? "—"}</div>
                </td>
                <td className={tdClass}>
                  {event.fromStatus ||
                  event.toStatus ||
                  event.fromState ||
                  event.toState ? (
                    <span className="font-mono text-xs">
                      {event.fromStatus ?? event.fromState ?? "∅"} →{" "}
                      {event.toStatus ?? event.toState ?? "∅"}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={`${tdClass} max-w-xs`}>
                  <pre className="max-h-24 overflow-auto whitespace-pre-wrap text-[10px] text-ink/48">
                    {event.payload
                      ? JSON.stringify(event.payload, null, 2)
                      : "—"}
                  </pre>
                </td>
              </tr>
            ))}
            {!events.length ? (
              <tr>
                <td
                  className="px-5 py-16 text-center font-bold text-ink/42"
                  colSpan={7}
                >
                  {adminCopy.simulation.noEvents}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
