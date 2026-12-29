import { adminCopy } from "@admin/lib/admin-copy"
import {
  Archive,
  ChevronRight,
  Copy,
  LoaderCircle,
  Play,
  RefreshCw,
} from "lucide-react"

import {
  displayDate,
  scenarioOptions,
  type SimulationConfigForm,
} from "@admin/lib/simulation-admin"
import {
  adminWriteControlProps,
  useAdminAccess,
} from "@admin/components/admin-access"
import {
  controlClass,
  IconButton,
  labelClass,
  PolicyBadge,
  SectionHeading,
  StatusBadge,
  tdClass,
  thClass,
} from "./shared"
import {
  runLabel,
  scenarioLabel,
  scenarioOf,
  type SimulationRun,
} from "./types"

export function RunsPanel({
  busyAction,
  config,
  disconnected,
  isLoading,
  onArchive,
  onChange,
  onClone,
  onCreate,
  onOpen,
  onRefresh,
  runs,
}: {
  busyAction: string
  config: SimulationConfigForm
  disconnected?: boolean
  isLoading: boolean
  onArchive: (run: SimulationRun) => void
  onChange: (config: SimulationConfigForm) => void
  onClone: (run: SimulationRun) => void
  onCreate: () => void
  onOpen: (run: SimulationRun) => void
  onRefresh: () => void
  runs: SimulationRun[]
}) {
  const { canWrite } = useAdminAccess()

  return (
    <div className="grid gap-5 2xl:grid-cols-[400px_minmax(0,1fr)]">
      <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
        <SectionHeading
          title={adminCopy.simulation.config}
        />
        <fieldset
          className="m-0 min-w-0 border-0 p-0"
          {...adminWriteControlProps(canWrite)}
        >
        <div className="mt-5 grid grid-cols-2 gap-3">
          <NumberField
            label={adminCopy.simulation.seed}
            value={config.seed}
            onChange={(seed) => onChange({ ...config, seed })}
          />
          <NumberField
            label={adminCopy.simulation.duration}
            min={1}
            value={config.durationDays}
            onChange={(durationDays) => onChange({ ...config, durationDays })}
          />
          <NumberField
            label={adminCopy.simulation.orders}
            min={1}
            value={config.adoptionCount}
            onChange={(adoptionCount) => onChange({ ...config, adoptionCount })}
          />
          <NumberField
            label={adminCopy.simulation.trees}
            min={1}
            value={config.treeCount}
            onChange={(treeCount) => onChange({ ...config, treeCount })}
          />
          <NumberField
            label={adminCopy.simulation.villagers}
            min={1}
            value={config.villagerCount}
            onChange={(villagerCount) => onChange({ ...config, villagerCount })}
          />
          <NumberField
            label={adminCopy.simulation.reviewers}
            min={1}
            value={config.reviewerCount}
            onChange={(reviewerCount) => onChange({ ...config, reviewerCount })}
          />
          <NumberField
            label={adminCopy.simulation.min}
            min={1}
            value={config.minTasksPerAdoption}
            onChange={(minTasksPerAdoption) =>
              onChange({ ...config, minTasksPerAdoption })
            }
          />
          <NumberField
            label={adminCopy.simulation.max}
            min={config.minTasksPerAdoption}
            value={config.maxTasksPerAdoption}
            onChange={(maxTasksPerAdoption) =>
              onChange({ ...config, maxTasksPerAdoption })
            }
          />
        </div>
        <label className="mt-3 block">
          <span className={labelClass}>{adminCopy.simulation.scenes}</span>
          <select
            className={`${controlClass} mt-1.5 w-full`}
            onChange={(event) =>
              onChange({
                ...config,
                scenarioId: event.target
                  .value as SimulationConfigForm["scenarioId"],
              })
            }
            value={config.scenarioId}
          >
            {scenarioOptions.map((scenario) => (
              <option key={scenario.value} value={scenario.value}>
                {scenario.label} · {scenario.description}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Toggle
            checked={config.weatherEnabled}
            label={adminCopy.simulation.weather}
            onChange={(weatherEnabled) =>
              onChange({ ...config, weatherEnabled })
            }
          />
          <Toggle
            checked={config.anomaliesEnabled}
            label={adminCopy.simulation.anomalies}
            onChange={(anomaliesEnabled) =>
              onChange({ ...config, anomaliesEnabled })
            }
          />
        </div>
        <button
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-lychee px-5 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(185,56,53,0.2)] disabled:opacity-50"
          {...adminWriteControlProps(canWrite, busyAction === "create")}
          onClick={onCreate}
          type="button"
        >
          {busyAction === "create" ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {adminCopy.simulation.run}
        </button>
        </fieldset>
      </section>
      <section className="min-w-0 rounded-xl border border-stone bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-stone px-5 py-4">
          <SectionHeading
            title={adminCopy.simulation.runList}
            description={disconnected || isLoading ? undefined : adminCopy.simulation.runCount(runs.length)}
            compact
          />
          <button
            aria-label={adminCopy.simulation.refresh}
            className="rounded-full border border-stone p-2.5 text-ink/58 hover:bg-rice"
            onClick={onRefresh}
            type="button"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead className="bg-rice/80 text-xs font-extrabold text-ink/48">
              <tr>
                <th className={thClass}>{adminCopy.simulation.record}</th>
                <th className={thClass}>{adminCopy.simulation.policy}</th>
                <th className={thClass}>{adminCopy.simulation.sceneSeed}</th>
                <th className={thClass}>{adminCopy.simulation.worldHash}</th>
                <th className={thClass}>{adminCopy.common.status}</th>
                <th className={thClass}>{adminCopy.common.operation}</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr
                  className="border-t border-stone/70 hover:bg-rice/45"
                  key={run.id}
                >
                  <td className={tdClass}>
                    <button
                      className="font-extrabold text-water hover:underline"
                      onClick={() => onOpen(run)}
                      type="button"
                    >
                      {run.simulationRunId ?? run.id}
                    </button>
                    <div className="mt-1 text-xs font-semibold text-ink/42">
                      {displayDate(run.startedAt ?? run.createdAt)}
                    </div>
                  </td>
                  <td className={tdClass}>
                    <PolicyBadge version={run.policyVersion} />
                    <div className="mt-1 text-xs font-semibold text-ink/42">
                      {run.policyRevision ?? adminCopy.simulation.first}
                    </div>
                  </td>
                  <td className={tdClass}>
                    <div className="font-bold">
                      {scenarioLabel(scenarioOf(run))}
                    </div>
                    <div className="mt-1 text-xs text-ink/46">
                      seed {run.seed ?? run.config?.seed ?? "—"}
                    </div>
                  </td>
                  <td
                    className={`${tdClass} max-w-[150px] truncate font-mono text-xs`}
                    title={run.worldHash}
                  >
                    {run.worldHash?.slice(0, 12) ?? "—"}
                  </td>
                  <td className={tdClass}>
                    <StatusBadge
                      status={run.archivedAt ? "archived" : run.status}
                    />
                  </td>
                  <td className={tdClass}>
                    <div className="flex gap-1">
                      <IconButton
                        label={adminCopy.simulation.view}
                        onClick={() => onOpen(run)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </IconButton>
                      <fieldset
                        className="m-0 flex min-w-0 gap-1 border-0 p-0"
                        {...adminWriteControlProps(canWrite)}
                      >
                        <IconButton
                          label={adminCopy.simulation.clone}
                          onClick={() => onClone(run)}
                        >
                          <Copy className="h-4 w-4" />
                        </IconButton>
                        <IconButton
                          label={adminCopy.simulation.archive}
                          onClick={() => onArchive(run)}
                          tone="danger"
                        >
                          <Archive className="h-4 w-4" />
                        </IconButton>
                      </fieldset>
                    </div>
                  </td>
                </tr>
              ))}
              {!runs.length && !disconnected ? (
                <tr>
                  <td
                    className="px-5 py-16 text-center text-sm font-bold text-ink/42"
                    colSpan={6}
                  >
                    {isLoading
                      ? adminCopy.common.loading
                      : adminCopy.simulation.noRuns}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function NumberField({
  label,
  min,
  onChange,
  value,
}: {
  label: string
  min?: number
  onChange: (value: number) => void
  value: number
}) {
  return (
    <label>
      <span className={labelClass}>{label}</span>
      <input
        className={`${controlClass} mt-1.5 w-full`}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        type="number"
        value={value}
      />
    </label>
  )
}
function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone bg-rice px-3 py-2.5 text-xs font-extrabold">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      {label}
    </label>
  )
}
