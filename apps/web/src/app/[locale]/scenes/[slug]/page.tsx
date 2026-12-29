import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  CalendarDays,
  MoveRight,
} from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { BackButton } from "@web/components/back-button"
import { VisitorHeaderActions } from "@web/components/visitor-header-actions"
import { getSceneDetail, sceneDetails } from "@web/lib/scenes-data"
import { getSiteUrl } from "@web/lib/site-url"
import type { Locale } from "@web/i18n/routing"
import { SafeImage, Section } from "@ui/index"

export function generateStaticParams() {
  return sceneDetails.map((scene) => ({ slug: scene.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale; slug: string }
}): Promise<Metadata> {
  const scene = getSceneDetail(params.slug)
  if (!scene) {
    return {}
  }

  const t = await getTranslations({
    locale: params.locale,
    namespace: "scenes",
  })

  return {
    metadataBase: getSiteUrl(),
    title: t(`${scene.titleKey}`),
    description: t(`${scene.summaryKey}`),
    openGraph: {
      title: t(`${scene.titleKey}`),
      description: t(`${scene.summaryKey}`),
      images: [scene.coverAsset],
    },
  }
}

export default async function SceneDetailPage({
  params,
}: {
  params: { locale: Locale; slug: string }
}) {
  setRequestLocale(params.locale)
  const scene = getSceneDetail(params.slug)

  if (!scene) {
    notFound()
  }

  const t = await getTranslations("scenes")
  const common = await getTranslations("common")

  return (
    <main className="min-h-screen bg-rice pb-28 text-ink md:pb-16">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/10 bg-ink/80 text-white backdrop-blur-xl">
        <Section className="flex h-16 items-center justify-between gap-3 sm:gap-4">
          <BackButton
            className="flex shrink-0 cursor-pointer items-center gap-2 border-none bg-transparent text-sm font-semibold text-white/86 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            fallbackHref={`/${params.locale}`}
            label={common("back")}
          />
          <nav className="hidden items-center gap-5 text-sm text-white/72 md:flex">
            {sceneDetails.map((item) => (
              <Link
                className={
                  item.slug === scene.slug
                    ? "text-white"
                    : "transition hover:text-white"
                }
                href={`/${params.locale}/scenes/${item.slug}`}
                key={item.slug}
              >
                {t(item.titleKey)}
              </Link>
            ))}
          </nav>
          <div className="md:hidden">
            <VisitorHeaderActions locale={params.locale} />
          </div>
        </Section>
      </header>

      <section className="relative min-h-[82svh] overflow-hidden pt-16 text-white">
        <SafeImage
          alt={t(scene.imageAltKey)}
          className="object-cover"
          fill
          priority
          sizes="100vw"
          src={scene.coverAsset}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/34 to-ink/88" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-rice to-transparent" />

        <Section className="relative z-10 flex min-h-[calc(82svh-4rem)] flex-col justify-end pb-16 pt-14">
          <div className="max-w-4xl">
            <h1 className="max-w-3xl break-words text-4xl font-extrabold leading-tight tracking-normal sm:text-6xl">
              {t(scene.titleKey)}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/84">
              {t(scene.summaryKey)}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {scene.tags.map((tag) => (
                <span
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/84 backdrop-blur"
                  key={tag}
                >
                  {t(tag)}
                </span>
              ))}
            </div>
          </div>
        </Section>
      </section>

      <Section className="relative z-10 -mt-8">
        <div className="grid gap-3 rounded-lg border border-stone bg-white/90 p-4 shadow-soft backdrop-blur sm:grid-cols-3">
          {scene.metrics.map((metric) => (
            <div className="rounded-md bg-rice p-5" key={metric.labelKey}>
              <div className="text-2xl font-extrabold">
                {t(metric.valueKey)}
              </div>
              <div className="mt-1 text-sm text-ink/64">
                {t(metric.labelKey)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section className="pt-10">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-ink/68">
          <CalendarDays aria-hidden="true" className="h-4 w-4" />
          {t("detail.ruleTitle")} · {common("updatedAt", { date: scene.updatedAt })}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {scene.blocks.map((block) => (
            <article
              className="rounded-lg border border-stone bg-white p-6 shadow-soft"
              key={block.titleKey}
            >
              <h2 className="text-2xl font-extrabold">{t(block.titleKey)}</h2>
              <p className="mt-3 text-sm leading-7 text-ink/70">
                {t(block.bodyKey)}
              </p>
            </article>
          ))}
        </div>
      </Section>

      <Section className="pt-8">
        <div className="flex flex-wrap gap-3">
          {scene.ctas.map((cta) => (
            <Link
              className={
                cta.tone === "primary"
                  ? "inline-flex h-11 items-center gap-2 rounded-full bg-lychee px-5 text-sm font-bold text-white transition hover:bg-[#a8312f]"
                  : "inline-flex h-11 items-center gap-2 rounded-full border border-stone px-5 text-sm font-bold text-ink transition hover:bg-rice"
              }
              href={`/${params.locale}${cta.href}`}
              key={cta.labelKey}
            >
              {t(cta.labelKey)}
              <MoveRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          ))}
        </div>
      </Section>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-white/10 bg-ink/95 text-white shadow-panel backdrop-blur-md md:hidden">
        <div className="flex gap-1 overflow-x-auto px-3 py-3">
          {sceneDetails.map((item) => {
            const isActive = item.slug === scene.slug

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "shrink-0 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-xs font-semibold text-white"
                    : "shrink-0 rounded-full border border-white/12 px-4 py-2 text-xs font-semibold text-white/72 transition active:bg-white/10"
                }
                href={`/${params.locale}/scenes/${item.slug}`}
                key={item.slug}
              >
                {t(item.titleKey)}
              </Link>
            )
          })}
        </div>
      </nav>
    </main>
  )
}
