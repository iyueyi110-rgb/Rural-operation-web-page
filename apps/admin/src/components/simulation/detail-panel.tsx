import { adminCopy } from "@admin/lib/admin-copy"
import { asRecord, displayDate } from "@admin/lib/simulation-admin"
import {
  CompactStat,
  EmptyPanel,
  PolicyBadge,
  SectionHeading,
  SeverityBadge,
  StatusBadge,
} from "./shared"
import {
  badCaseCategoryLabel,
  buildEvidenceCheckSummary,
  eventTypeLabels,
  metricLabel,
  runFunnels,
  scenarioLabel,
  scenarioOf,
  statusDistribution,
  translateStatus,
  type SimulationBadCase,
  type SimulationEvent,
  type SimulationMetric,
  type SimulationRun,
} from "./types"

export function DetailPanel({
  badCases,
  events,
  metrics,
  onLoadBadCases,
  onLoadEvents,
  run,
}: {
  badCases: SimulationBadCase[]
  events: SimulationEvent[]
  metrics: SimulationMetric[]
  onLoadBadCases: () => void
  onLoadEvents: () => void
  run: SimulationRun | null
}) {
  if (!run)
    return (
      <EmptyPanel
        title={adminCopy.simulation.noRun}
        detail={adminCopy.simulation.selectHint}
      />
    )
  const evidence = buildEvidenceCheckSummary(run)
  return (
    <div className="grid gap-5">
      <section className="grid gap-4 rounded-xl border border-stone bg-white p-5 shadow-soft lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <div className="flex items-center gap-2">
            <PolicyBadge version={run.policyVersion} />
            <StatusBadge status={run.status} />
          </div>
          <h2 className="mt-3 text-xl font-extrabold">
            {adminCopy.simulation.record} {run.simulationRunId ?? run.id}
          </h2>
          <p className="mt-1 break-all font-mono text-xs text-ink/42">
            {adminCopy.simulation.worldHash} {run.worldHash ?? "—"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <CompactStat
            label={adminCopy.simulation.scenes}
            value={scenarioLabel(scenarioOf(run))}
          />
          <CompactStat
            label={adminCopy.simulation.seed}
            value={String(run.seed ?? run.config?.seed ?? "—")}
          />
          <CompactStat
            label={adminCopy.simulation.revision}
            value={run.policyRevision ?? adminCopy.simulation.initial}
          />
          <CompactStat label={adminCopy.simulation.badCases} value={String(badCases.length)} />
        </div>
      </section>
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <ChartPanel
          title={adminCopy.simulation.distribution}
        >
          <BarList values={statusDistribution(run)} />
        </ChartPanel>
        <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
          <SectionHeading
            title={adminCopy.simulation.funnel}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {runFunnels(run).map((funnel) => (
              <Funnel key={funnel.label} {...funnel} />
            ))}
          </div>
        </section>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <SimulationConfigPanel run={run} />
        <EvidenceCheckPanel summary={evidence} />
      </div>
      <ChartPanel
        title={adminCopy.simulation.metric}
        description={adminCopy.simulation.noDenominator}
      >
        <MetricGrid metrics={metrics} />
      </ChartPanel>
      <div className="grid gap-5 xl:grid-cols-2">
        <TimelinePanel events={events} onMore={onLoadEvents} />
        <BadCaseSummary badCases={badCases} onMore={onLoadBadCases} />
      </div>
    </div>
  )
}

function SimulationConfigPanel({ run }: { run: SimulationRun }) {
  const config = asRecord(run.config)
  const taskRange = asRecord(config.tasksPerAdoption)
  const values: Array<[string, unknown]> = [
    [adminCopy.simulation.seed, run.seed ?? config.seed],
    [
      adminCopy.simulation.days,
      config.durationDays ? `${config.durationDays} 天` : undefined,
    ],
    [adminCopy.simulation.orders, config.adoptionCount],
    [adminCopy.simulation.trees, config.treeCount],
    [adminCopy.simulation.villagers, config.villagerCount],
    [adminCopy.simulation.reviewers, config.reviewerCount],
    [
      adminCopy.simulation.tasksPerOrder,
      `${taskRange.min ?? config.minTasksPerAdoption ?? "—"}–${taskRange.max ?? config.maxTasksPerAdoption ?? "—"}`,
    ],
    [
      adminCopy.simulation.scenes,
      scenarioLabel(
        String(config.scenario ?? config.scenarioId ?? scenarioOf(run) ?? ""),
      ),
    ],
    [
      adminCopy.simulation.start,
      config.startAt ? displayDate(String(config.startAt)) : "—",
    ],
    [
      adminCopy.simulation.weatherAndEvents,
      `${config.weatherEnabled === false ? adminCopy.simulation.off : adminCopy.simulation.on} / ${(config.anomalyEnabled ?? config.anomaliesEnabled) === false ? adminCopy.simulation.off : adminCopy.simulation.on}`,
    ],
  ]
  return (
    <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
      <SectionHeading
        title={adminCopy.simulation.configAll}
      />
      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-stone bg-stone">
        {values.map(([label, value]) => (
          <div className="bg-white p-3" key={String(label)}>
            <dt className="text-[10px] font-extrabold text-ink/40">{label}</dt>
            <dd className="mt-1 text-sm font-extrabold">
              {String(value ?? "—")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function EvidenceCheckPanel({
  summary,
}: {
  summary: ReturnType<typeof buildEvidenceCheckSummary>
}) {
  return (
    <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
      <SectionHeading
        title={adminCopy.simulation.checks}
        description={adminCopy.simulation.evidenceRules}
      />
      <div className="mt-4 grid grid-cols-3 gap-2">
        <CompactStat label={adminCopy.simulation.passed} value={String(summary.passed)} />
        <CompactStat label={adminCopy.simulation.failed} value={String(summary.failed)} />
        <CompactStat label={adminCopy.simulation.pendingCheck} value={String(summary.pending)} />
      </div>
      <div className="mt-4 max-h-48 overflow-auto rounded-lg border border-stone">
        {summary.items.map((item, index) => (
          <div
            className="flex items-center justify-between gap-3 border-b border-stone px-3 py-2 text-xs last:border-b-0"
            key={String(item.id ?? index)}
          >
            <span className="truncate font-mono text-ink/52">
              {String(item.taskId ?? item.id ?? `submission-${index + 1}`)}
            </span>
            <span
              className={`rounded-full px-2 py-1 font-extrabold ${item.precheckPassed === true ? "bg-moss/10 text-moss" : item.precheckPassed === false ? "bg-lychee/10 text-lychee" : "bg-ink/5 text-ink/45"}`}
            >
              {item.precheckPassed === true
                ? adminCopy.simulation.passed
                : item.precheckPassed === false
                  ? adminCopy.simulation.failed
                  : adminCopy.simulation.pendingCheck}
            </span>
          </div>
        ))}
        {!summary.items.length ? (
          <p className="p-5 text-center text-xs font-bold text-ink/42">
            {adminCopy.simulation.noEvidence}
          </p>
        ) : null}
      </div>
    </section>
  )
}

function MetricGrid({ metrics }: { metrics: SimulationMetric[] }) {
  if (!metrics.length)
    return (
      <div className="mt-4 rounded-lg bg-rice p-8 text-center text-sm font-bold text-ink/42">
        {adminCopy.simulation.noMetrics}
      </div>
    )
  return (
    <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-stone bg-stone sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric, index) => {
        const key = metric.key ?? metric.name ?? `metric-${index}`
        const value =
          metric.value === null
            ? "—"
            : metric.unit === "ratio"
              ? `${(metric.value * 100).toFixed(1)}%`
              : metric.unit === "hours"
                ? `${metric.value.toFixed(1)} 小时`
                : metric.value.toFixed(metric.unit === "count" ? 0 : 2)
        return (
          <div className="bg-white p-4" key={key}>
            <div className="text-xs font-extrabold text-ink/48">
              {metricLabel(key, metric)}
            </div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight">
              {value}
            </div>
            <div className="mt-2 text-[11px] font-semibold text-ink/42">
              {metric.numerator ?? "—"} / {metric.denominator ?? "—"} ·{" "}
              {metric.definition ?? adminCopy.simulation.defaultDefinition}
            </div>
          </div>
        )
      })}
    </div>
  )
}
function TimelinePanel({
  events,
  onMore,
}: {
  events: SimulationEvent[]
  onMore: () => void
}) {
  return (
    <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <SectionHeading title={adminCopy.simulation.timeline} compact />
        <button
          className="text-xs font-extrabold text-water"
          onClick={onMore}
          type="button"
        >
          {adminCopy.simulation.more}
        </button>
      </div>
      <div className="mt-4 grid gap-0">
        {events.map((event) => (
          <div className="grid grid-cols-[18px_1fr] gap-3" key={event.id}>
            <div className="flex flex-col items-center">
              <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-water" />
              <span className="h-full w-px bg-stone" />
            </div>
            <div className="pb-4">
              <div className="text-sm font-extrabold">
                {eventTypeLabels[event.eventType ?? ""] ??
                  event.eventType ??
                  adminCopy.simulation.event}
              </div>
              <div className="mt-1 text-xs font-semibold text-ink/42">
                {displayDate(event.occurredAt ?? event.timestamp)} ·{" "}
                {event.taskId ?? event.adoptionId ?? event.actorId ?? adminCopy.simulation.runLevel}
              </div>
            </div>
          </div>
        ))}
        {!events.length ? (
          <p className="rounded-lg bg-rice p-5 text-center text-sm font-bold text-ink/42">
            {adminCopy.simulation.noTimeline}
          </p>
        ) : null}
      </div>
    </section>
  )
}
function BadCaseSummary({
  badCases,
  onMore,
}: {
  badCases: SimulationBadCase[]
  onMore: () => void
}) {
  return (
    <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <SectionHeading title={adminCopy.simulation.badCases} compact />
        <button
          className="text-xs font-extrabold text-water"
          onClick={onMore}
          type="button"
        >
          {adminCopy.simulation.openReview}
        </button>
      </div>
      <div className="mt-4 grid gap-2">
        {badCases.slice(0, 6).map((item) => (
          <div
            className="flex items-center justify-between gap-3 rounded-lg border border-stone p-3"
            key={item.id}
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">
                {item.title ?? badCaseCategoryLabel(item.category)}
              </div>
              <div className="mt-1 truncate text-xs font-semibold text-ink/42">
                {badCaseCategoryLabel(item.category)} · {item.taskId ?? item.id}
              </div>
            </div>
            <SeverityBadge severity={item.severity} />
          </div>
        ))}
        {!badCases.length ? (
          <p className="rounded-lg bg-rice p-5 text-center text-sm font-bold text-ink/42">
            {adminCopy.simulation.noBadCases}
          </p>
        ) : null}
      </div>
    </section>
  )
}
function BarList({ values }: { values: Record<string, number> }) {
  const entries = Object.entries(values)
  const max = Math.max(...entries.map(([, value]) => value), 1)
  return entries.length ? (
    <div className="mt-5 grid gap-3">
      {entries.map(([label, value]) => (
        <div key={label}>
          <div className="mb-1.5 flex justify-between text-xs font-bold">
            <span>{translateStatus(label)}</span>
            <span>{value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-rice">
            <div
              className="h-full rounded-full bg-gradient-to-r from-moss to-water"
              style={{ width: `${Math.max(3, (value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-4 rounded-lg bg-rice p-8 text-center text-sm font-bold text-ink/42">
      {adminCopy.simulation.noDistribution}
    </p>
  )
}
function Funnel({
  label,
  steps,
}: {
  label: string
  steps: Array<{ label: string; value: number }>
}) {
  const max = Math.max(...steps.map((step) => step.value), 1)
  return (
    <div className="rounded-lg border border-stone bg-surface p-4">
      <div className="text-sm font-extrabold">{label}</div>
      <div className="mt-3 grid gap-2">
        {steps.map((step, index) => (
          <div
            className="grid grid-cols-[70px_1fr_42px] items-center gap-2 text-xs"
            key={`${step.label}-${index}`}
          >
            <span className="truncate font-bold text-ink/52">{step.label}</span>
            <div className="h-5 overflow-hidden rounded bg-rice">
              <div
                className="h-full bg-water/70"
                style={{ width: `${Math.max(4, (step.value / max) * 100)}%` }}
              />
            </div>
            <span className="text-right font-extrabold">{step.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
function ChartPanel({
  children,
  description,
  title,
}: {
  children: React.ReactNode
  description?: string
  title: string
}) {
  return (
    <section className="rounded-xl border border-stone bg-white p-5 shadow-soft">
      <SectionHeading
        title={title}
        description={description}
      />
      {children}
    </section>
  )
}
