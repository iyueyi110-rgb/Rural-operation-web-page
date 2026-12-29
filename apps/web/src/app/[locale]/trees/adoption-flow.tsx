"use client"

import Link from "next/link"
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  FileText,
  MapPin,
  ShieldCheck,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useMemo, useState } from "react"

import {
  adoptionPlanOptions,
  orchardTreeOptions,
  type AdoptionPlan,
  type OrchardTreeOption,
  type TreeAvailability,
} from "@web/lib/trees-data"
import {
  FieldLabel,
  InlineNotice,
  MetricTile,
} from "@web/components/subpage-ui"
import { MasterDetailLayout, SafeImage } from "@ui/index"
import { fetchWithAuth, rememberTouristIdentity } from "@web/lib/auth-client"
import { DemoPaymentDialog } from "@web/components/demo-payment-dialog"
import type { TreeProfile } from "@web/lib/tree-records"

const availabilityTone: Record<TreeAvailability, string> = {
  available: "bg-moss/12 text-moss border-moss/20",
  limited: "bg-lychee/10 text-lychee border-lychee/20",
  maintenance: "bg-water/10 text-water border-water/20",
}

interface TreeAdoptionOrder {
  id: string
  status: string
  orderType: string
  amount: number
  createdAt: string
}

function resolveAvailability(
  tree: OrchardTreeOption,
  liveTree?: TreeProfile,
): TreeAvailability {
  if (!liveTree) return tree.availability
  if (liveTree.adoptStatus === "available") return tree.availability
  if (liveTree.adoptStatus === "limited") return "limited"
  return "maintenance"
}

function mergeLiveTrees(trees: TreeProfile[] | undefined) {
  return orchardTreeOptions.map((tree) => {
    const liveTree = trees?.find(
      (item) =>
        item.treeCode === tree.id ||
        item.treeCode === tree.treeCode ||
        item.id === tree.id,
    )

    return {
      ...tree,
      availability: resolveAvailability(tree, liveTree),
    }
  })
}

export function AdoptionFlow({ trees }: { trees?: TreeProfile[] }) {
  const t = useTranslations("trees")
  const systemT = useTranslations("villagerSystem")
  const locale = useLocale()
  const treeOptions = useMemo(() => mergeLiveTrees(trees), [trees])
  const firstSelectableTree =
    treeOptions.find((tree) => tree.availability !== "maintenance") ??
    treeOptions[0]
  const [selectedTreeId, setSelectedTreeId] = useState(firstSelectableTree.id)
  const [selectedPlan, setSelectedPlan] = useState<AdoptionPlan>("seasonal")
  const [agreementAccepted, setAgreementAccepted] = useState(false)
  const [phone, setPhone] = useState("")
  const [order, setOrder] = useState<TreeAdoptionOrder | null>(null)
  const [submitError, setSubmitError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedTree = useMemo(
    () =>
      treeOptions.find((tree) => tree.id === selectedTreeId) ??
      firstSelectableTree,
    [firstSelectableTree, selectedTreeId, treeOptions],
  )
  const canConfirm =
    agreementAccepted &&
    selectedTree.availability !== "maintenance" &&
    /^1[3-9]\d{9}$/.test(phone.trim())

  function selectTree(tree: OrchardTreeOption) {
    setSelectedTreeId(tree.id)
    setAgreementAccepted(false)
    setOrder(null)
    setSubmitError(false)
  }

  async function handleConfirm() {
    if (!canConfirm || isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(false)

    try {
      const response = await fetchWithAuth("/api/v1/tree-adoptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          treeId: selectedTree.id,
          plan: selectedPlan,
          adopterPhone: phone.trim(),
        }),
      })

      if (!response.ok) {
        throw new Error("tree adoption request failed")
      }

      const result = (await response.json()) as { data: TreeAdoptionOrder }
      setOrder(result.data)
      rememberTouristIdentity(phone)
    } catch (caughtError) {
      console.error("Tree adoption failed:", caughtError)
      setOrder(null)
      setSubmitError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <MasterDetailLayout
      className="lg:grid-cols-[minmax(0,0.95fr)_minmax(320px,0.65fr)]"
      master={
        <div className="grid gap-4">
          {treeOptions.map((tree) => {
            const active = tree.id === selectedTree.id

            return (
              <article
                className={
                  active
                    ? "choice-card choice-card-active grid overflow-hidden p-0 md:grid-cols-[220px_1fr]"
                    : "choice-card grid overflow-hidden p-0 md:grid-cols-[220px_1fr]"
                }
                key={tree.id}
              >
                <div className="relative aspect-[4/3] md:aspect-auto">
                  <SafeImage
                    alt={t(tree.imageAltKey)}
                    className="object-cover"
                    fill
                    sizes="(min-width: 768px) 220px, 100vw"
                    src={tree.imageAsset}
                  />
                </div>
                <div className="min-w-0 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words text-xl font-extrabold">
                        {t(tree.nameKey)}
                      </h2>
                      <div className="mt-1 text-sm font-semibold text-ink/58">
                        {tree.treeCode}
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${availabilityTone[tree.availability]}`}
                    >
                      {t(`availability.${tree.availability}`)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-[1.25fr_1fr_1fr] gap-2">
                    <MetricTile
                      compact
                      label={t("list.species")}
                      tone="muted"
                      value={t(tree.species)}
                    />
                    <MetricTile
                      compact
                      label={t("list.age")}
                      tone="muted"
                      value={t("list.ageValue", { count: tree.age })}
                    />
                    <MetricTile
                      compact
                      label={t("list.health")}
                      tone="muted"
                      value={t(`health.${tree.healthStatus}`)}
                    />
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-md border border-stone p-3 text-sm text-ink/68">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-water"
                    />
                    <span>{t(tree.blurredLocation)}</span>
                  </div>

                  <button
                    className={
                      active
                        ? "btn-primary mt-5 h-10 px-5 bg-ink hover:bg-moss"
                        : "btn-secondary mt-5 h-10 px-5"
                    }
                    onClick={() => selectTree(tree)}
                    type="button"
                  >
                    {active ? t("list.selected") : t("list.select")}
                  </button>
                  <Link
                    className="btn-secondary ml-2 mt-5 h-10 px-5"
                    href={`/${locale}/trees/${tree.id}`}
                  >
                    {t("profile.eyebrow")}
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      }
      detail={
        <>
          <h2 className="break-words text-2xl font-extrabold">
            {t(selectedTree.nameKey)}
          </h2>
          <div className="mt-2 text-sm text-ink/58">
            {selectedTree.treeCode}
          </div>

          <div className="mt-5 rounded-md bg-rice p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-bold">{t("profile.planTitle")}</div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${availabilityTone[selectedTree.availability]}`}
              >
                {t(`availability.${selectedTree.availability}`)}
              </span>
            </div>
            <div className="mt-3 grid gap-2">
              {adoptionPlanOptions.map((plan) => (
                <button
                  className={
                    selectedPlan === plan.value
                      ? "rounded-lg border border-ink bg-white p-3 text-left shadow-[inset_0_0_0_1px_rgba(25,32,27,0.92)]"
                      : "rounded-lg border border-line bg-white/70 p-3 text-left transition hover:border-ink"
                  }
                  key={plan.value}
                  onClick={() => {
                    setSelectedPlan(plan.value)
                    setOrder(null)
                    setSubmitError(false)
                  }}
                  type="button"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-extrabold">
                      {t(plan.labelKey)}
                    </span>
                    <span className="text-sm font-extrabold text-lychee">
                      {t(selectedTree.planPriceKeys[plan.value])}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-ink/70">
                    {t(plan.bodyKey)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-md border border-stone p-4">
            <div className="flex items-center gap-2 text-sm font-bold">
              <BadgeCheck aria-hidden="true" className="h-4 w-4 text-moss" />
              {t("rights.title")}
            </div>
            <ul className="mt-3 grid gap-2 text-sm leading-6 text-ink/70">
              {selectedTree.rights.map((right) => (
                <li className="flex gap-2" key={right}>
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-moss" />
                  <span>{t(right)}</span>
                </li>
              ))}
            </ul>
          </div>

          <details className="mt-4 rounded-md border border-stone p-4">
            <summary className="cursor-pointer text-sm font-bold">
              <CalendarDays
                aria-hidden="true"
                className="mx-1 inline h-4 w-4 text-water"
              />
              {t("timeline.title")}
            </summary>
            <div className="mt-4 grid gap-3">
              {selectedTree.timeline.map((item) => (
                <div
                  className="border-l-2 border-stone pl-4"
                  key={item.titleKey}
                >
                  <div className="text-xs font-bold text-lychee">
                    {t(item.dateKey)}
                  </div>
                  <div className="mt-1 text-sm font-extrabold">
                    {t(item.titleKey)}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-ink/62">
                    {t(item.bodyKey)}
                  </p>
                </div>
              ))}
            </div>
          </details>

          <FieldLabel className="mt-4" label={systemT("touristIdentity.phone")}>
            <input
              className="input-control"
              inputMode="tel"
              onChange={(event) => setPhone(event.target.value)}
              placeholder={systemT("touristIdentity.phonePlaceholder")}
              value={phone}
            />
          </FieldLabel>

          <label className="mt-4 flex items-start gap-3 rounded-md bg-ink p-4 text-white">
            <input
              checked={agreementAccepted}
              className="mt-1 h-4 w-4 shrink-0 accent-[#b93835]"
              onChange={(event) => {
                setAgreementAccepted(event.target.checked)
                setOrder(null)
                setSubmitError(false)
              }}
              type="checkbox"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-bold">
                <FileText aria-hidden="true" className="h-4 w-4" />
                {t("agreement.title")}
              </span>
              <span className="mt-2 block break-words text-sm leading-6 text-white/72">
                {t("agreement.body")}
              </span>
            </span>
          </label>

          {!order &&
          !submitError &&
          selectedTree.availability === "maintenance" ? (
            <InlineNotice className="mt-4" tone="danger">
              {t("messages.unavailable")}
            </InlineNotice>
          ) : null}
          {submitError ? (
            <InlineNotice className="mt-4" tone="danger">
              {t("messages.submitFailed")}
            </InlineNotice>
          ) : null}

          <button
            className={
              canConfirm && !isSubmitting
                ? "btn-primary mt-4 w-full bg-ink hover:bg-moss"
                : "btn-primary mt-4 w-full"
            }
            disabled={!canConfirm || isSubmitting}
            onClick={handleConfirm}
            type="button"
          >
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            {isSubmitting ? t("form.confirming") : t("form.confirm")}
          </button>

          {order ? (
            <div className="mt-5 rounded-lg border border-moss/20 bg-moss/10 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-moss">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                {t("order.title")}
              </div>
              <div className="mt-4 rounded-md bg-white p-3 text-sm">
                <div className="font-bold">
                  {t("order.amount")} · ¥{order.amount}
                </div>
                <div className="mt-1 text-ink/62">
                  {order.status === "active"
                    ? t("order.activated")
                    : t("order.paymentStatus")}
                </div>
                <div className="mt-2 font-semibold">
                  {t("order.idLabel")}: {order.id}
                </div>
                <div className="mt-1 text-ink/62">
                  {t("order.createdAtLabel")}:{" "}
                  {new Date(order.createdAt).toLocaleString()}
                </div>
              </div>
              <DemoPaymentDialog
                amount={order.amount}
                orderId={order.id}
                orderTitle={t(selectedTree.nameKey)}
                orderType={order.orderType}
                onPaid={() =>
                  setOrder((current) =>
                    current ? { ...current, status: "active" } : current,
                  )
                }
              />
            </div>
          ) : null}
        </>
      }
    />
  )
}
