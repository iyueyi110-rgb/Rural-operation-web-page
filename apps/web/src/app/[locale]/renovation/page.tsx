import type { Metadata } from "next"
import {
  ArrowLeft,
  Building2,
  Compass,
  Hammer,
  Landmark,
  Route,
  ShieldAlert,
  Sparkles,
  Sprout,
  Zap,
} from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { BackButton } from "@web/components/back-button"
import {
  PanelTitle,
  SubpageHero,
  SurfacePanel,
} from "@web/components/subpage-ui"
import { VisitorHeaderActions } from "@web/components/visitor-header-actions"
import type { Locale } from "@web/i18n/routing"
import {
  DEMO_NODES,
  type RenovationDemoNode,
} from "@web/lib/renovation-demo-data"
import { getSiteUrl } from "@web/lib/site-url"
import { PageHeader, Section } from "@ui/index"
import type { RenovationPublicStrategy } from "@zouma/contracts"

export const dynamic = "force-static"

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale }
}): Promise<Metadata> {
  const t = await getTranslations({
    locale: params.locale,
    namespace: "metadata.renovation",
  })
  const title = t("title")
  const description = t("description")

  return {
    metadataBase: getSiteUrl(),
    title,
    description,
    alternates: {
      canonical: `/${params.locale}/renovation`,
    },
    openGraph: {
      title,
      description,
      images: ["/images/renovation/ai/lychee-grove-service-station.jpg"],
    },
  }
}

function priorityTone(priority: RenovationPublicStrategy["priority"]) {
  if (priority === "critical")
    return "border-lychee/30 bg-lychee/10 text-lychee"
  if (priority === "high")
    return "border-amber-500/30 bg-amber-100 text-amber-800"
  if (priority === "medium") return "border-water/20 bg-water/10 text-water"
  return "border-line bg-rice text-ink/60"
}

function getAverageEnergyScore(nodes: RenovationDemoNode[]) {
  const scores = nodes.flatMap((node) =>
    typeof node.building?.energyScore === "number"
      ? [node.building.energyScore]
      : [],
  )
  if (scores.length === 0) return "—"
  return (
    scores.reduce((sum, score) => sum + score, 0) / scores.length
  ).toFixed(1)
}

async function RenovationDiagram({ nodes }: { nodes: RenovationDemoNode[] }) {
  const t = await getTranslations("renovation")

  return (
    <SurfacePanel className="overflow-hidden p-0">
      <div className="relative bg-[#24332b] px-8 pb-8 pt-52 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(144,188,125,0.28),transparent_32%),radial-gradient(circle_at_78%_34%,rgba(82,153,172,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0))]" />
        <div className="absolute inset-x-8 top-24 h-1 rounded-full bg-white/18" />
        <div className="absolute left-[18%] top-24 h-28 w-1 rotate-12 rounded-full bg-white/14" />
        <div className="absolute right-[22%] top-24 h-32 w-1 -rotate-12 rounded-full bg-white/14" />
        <div className="absolute bottom-6 left-6 right-6 top-6 rounded-xl border border-white/14 bg-white/7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]" />
        <div className="absolute left-6 right-6 top-6 flex items-center justify-between rounded-t-xl border-b border-white/12 bg-ink/35 px-5 py-4 backdrop-blur">
          <h2 className="text-lg font-extrabold">{t("map")}</h2>
          <Compass aria-hidden="true" className="h-6 w-6 text-white/62" />
        </div>
        <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {nodes.map((node, index) => (
            <div
              className="min-h-[7rem] rounded-lg border border-white/14 bg-white/10 p-3 backdrop-blur"
              key={node.nodeId}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs font-extrabold text-ink">
                  {index + 1}
                </span>
                <span className="rounded-full border border-white/16 px-2 py-0.5 text-[0.68rem] font-bold text-white/70">
                  {node.diagnosis
                    ? t(`urgency.${node.diagnosis.urgency}`)
                    : t("missing")}
                </span>
              </div>
              <div className="mt-3 text-sm font-extrabold leading-5">
                {t(`locations.${node.nodeId}.name`)}
              </div>
              <div className="mt-1 text-xs font-semibold text-white/58">
                {t(`realm.${node.realm}`)}
              </div>
            </div>
          ))}
        </div>
        <div className="absolute left-[18%] top-[8.5rem] grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-moss text-white shadow-lg">
          <Landmark aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="absolute left-[47%] top-[7rem] grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-water text-white shadow-lg">
          <Hammer aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="absolute right-[18%] top-[9rem] grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-lychee text-white shadow-lg">
          <Sparkles aria-hidden="true" className="h-5 w-5" />
        </div>
      </div>
    </SurfacePanel>
  )
}

export default async function RenovationPage({
  params,
}: {
  params: { locale: Locale }
}) {
  setRequestLocale(params.locale)
  const common = await getTranslations("common")
  const nodes = DEMO_NODES
  const t = await getTranslations("renovation")
  const strategyCount = nodes.reduce(
    (sum, node) => sum + node.strategies.length,
    0,
  )
  const siteCount = nodes.reduce(
    (sum, node) => sum + (node.sitePotentials?.length ?? 0),
    0,
  )

  return (
    <main className="min-h-screen bg-rice pb-16 text-ink">
      <PageHeader
        backElement={
          <BackButton
            fallbackHref={`/${params.locale}`}
            label={common("back")}
          />
        }
        backHref={`/${params.locale}`}
        backLabel={common("backHome")}
        icon={<ArrowLeft aria-hidden="true" className="h-4 w-4" />}
        rightElement={<VisitorHeaderActions locale={params.locale} />}
      />

      <SubpageHero
        eyebrow={t("demo")}
        icon={<Building2 aria-hidden="true" className="h-4 w-4" />}
        title={t("title")}
      />

      <Section className="pt-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <SurfacePanel>
            <PanelTitle
              icon={<Building2 aria-hidden="true" className="h-4 w-4" />}
            >
              {t("nodes")}
            </PanelTitle>
            <div className="mt-3 text-3xl font-extrabold">{nodes.length}</div>
          </SurfacePanel>
          <SurfacePanel>
            <PanelTitle
              icon={<Hammer aria-hidden="true" className="h-4 w-4" />}
            >
              {t("strategies")}
            </PanelTitle>
            <div className="mt-3 text-3xl font-extrabold">{strategyCount}</div>
          </SurfacePanel>
          <SurfacePanel>
            <PanelTitle icon={<Zap aria-hidden="true" className="h-4 w-4" />}>
              {t("avgEnergy")}
            </PanelTitle>
            <div className="mt-3 text-3xl font-extrabold">
              {getAverageEnergyScore(nodes)}
            </div>
          </SurfacePanel>
          <SurfacePanel>
            <PanelTitle icon={<Route aria-hidden="true" className="h-4 w-4" />}>
              {t("sites")}
            </PanelTitle>
            <div className="mt-3 text-3xl font-extrabold">{siteCount}</div>
          </SurfacePanel>
        </div>
      </Section>

      <Section className="pt-8">
        <RenovationDiagram nodes={nodes} />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {nodes.map((node) => (
            <SurfacePanel
              className="flex min-h-full flex-col"
              key={node.nodeId}
            >
              <div
                aria-label={t(`locations.${node.nodeId}.alt`)}
                className="-mx-5 -mt-5 mb-5 min-h-48 rounded-t-xl bg-cover bg-center"
                role="img"
                style={{ backgroundImage: `url(${node.photoUrl})` }}
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words text-2xl font-extrabold tracking-normal">
                      {t(`locations.${node.nodeId}.name`)}
                    </h2>
                    <span className="rounded-full border border-line bg-rice px-2.5 py-1 text-xs font-bold text-ink/58">
                      {t(`realm.${node.realm}`)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink/52">
                    {t(`locations.${node.nodeId}.material`)} ·{" "}
                    {node.building?.area
                      ? `${node.building.area} m²`
                      : t("noArea")}
                    {node.building?.age ? (
                      <> · {t("age", { years: node.building.age })}</>
                    ) : null}
                  </p>
                </div>
                <span className="rounded-full border border-water/20 bg-water/10 px-3 py-1 text-sm font-bold text-water">
                  {node.diagnosis
                    ? t(`urgency.${node.diagnosis.urgency}`)
                    : t("missing")}
                </span>
              </div>

              <div className="mt-4 rounded-lg border border-line bg-rice/65 p-4">
                <PanelTitle
                  icon={<ShieldAlert aria-hidden="true" className="h-4 w-4" />}
                  tone="lychee"
                >
                  {t("overview")}
                </PanelTitle>
                <p className="mt-3 text-sm leading-7 text-ink/66">
                  {t(`locations.${node.nodeId}.summary`)}
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-rice p-3">
                  <div className="text-xs font-bold text-ink/45">
                    {t("condition.label")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold">
                    {node.building?.structuralCondition
                      ? t(`condition.${node.building.structuralCondition}`)
                      : t("missing")}
                  </div>
                </div>
                <div className="rounded-lg bg-rice p-3">
                  <div className="text-xs font-bold text-ink/45">
                    {t("energy")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold">
                    {node.building?.energyScore ?? "—"}
                  </div>
                </div>
                <div className="rounded-lg bg-rice p-3">
                  <div className="text-xs font-bold text-ink/45">
                    {t("strategies")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold">
                    {node.strategies.length}
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {node.strategies.map((strategy) => (
                  <div
                    className="rounded-lg border border-line bg-white/72 p-4"
                    key={strategy.id}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="break-words text-base font-extrabold">
                        {t(`plans.${strategy.id}.title`)}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-bold ${priorityTone(strategy.priority)}`}
                      >
                        {t(`priority.${strategy.priority}`)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-ink/62">
                      {t(`plans.${strategy.id}.body`)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-ink/54">
                      {strategy.interventionType ? (
                        <span className="rounded-full bg-rice px-2.5 py-1">
                          {t(`types.${strategy.interventionType}`)}
                        </span>
                      ) : null}
                      <span className="rounded-full bg-rice px-2.5 py-1">
                        {strategy.estimatedDuration?.replace(
                          /周$/,
                          t("weeks"),
                        ) ?? t("duration")}
                      </span>
                      <span className="rounded-full bg-rice px-2.5 py-1">
                        {strategy.estimatedCostRange ?? t("cost")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {node.sitePotentials?.length ? (
                <div className="mt-5 rounded-lg border border-moss/20 bg-moss/10 p-4">
                  <PanelTitle
                    icon={<Sprout aria-hidden="true" className="h-4 w-4" />}
                    tone="moss"
                  >
                    {t("sites")}
                  </PanelTitle>
                  <div className="mt-3 grid gap-3">
                    {node.sitePotentials.map((site) => (
                      <div className="rounded-lg bg-white/70 p-3" key={site.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-extrabold">
                            {t(`parcels.${site.id}.name`)}
                          </div>
                          <div className="text-sm font-bold text-moss">
                            {t("suitability", { score: site.suitabilityScore })}
                          </div>
                        </div>
                        <div className="mt-1 text-sm text-ink/58">
                          {t(`parcels.${site.id}.use`)} · {site.siteArea} m² ·{" "}
                          {t("ecology", { score: site.ecologyImpactScore })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </SurfacePanel>
          ))}
        </div>
      </Section>
    </main>
  )
}
