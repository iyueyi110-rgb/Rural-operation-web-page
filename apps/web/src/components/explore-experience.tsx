import Link from "next/link"
import { CalendarDays, CloudSun, Map, MoveRight, Sprout } from "lucide-react"
import type { ComponentType } from "react"
import { getTranslations } from "next-intl/server"

import { HistoryScroll } from "@web/components/history-scroll"
import { RealmMapGateway } from "@web/components/realm-map-gateway"
import type { Locale } from "@web/i18n/routing"
import { featuredPlayCards } from "@web/lib/home-data"
import type { WeatherSummary } from "@web/lib/weather"
import { Section } from "@ui/index"

const iconMap: Record<
  (typeof featuredPlayCards)[number]["icon"],
  ComponentType<{ className?: string }>
> = {
  CalendarDays,
  Map,
  Sprout,
}

export async function ExploreExperience({
  locale,
  weather,
}: {
  locale: Locale
  weather: WeatherSummary
}) {
  const t = await getTranslations({ locale, namespace: "home" })
  const weatherIsLive =
    weather.source === "qweather" && weather.temperature !== "--℃"

  return (
    <>
      <HistoryScroll />

      <Section className="relative z-20 -mt-6">
        <div
          className="grid gap-4 rounded-lg border border-stone bg-white/88 p-4 shadow-soft backdrop-blur lg:grid-cols-[1fr_3fr]"
          id="weather"
        >
          <div className="rounded-md bg-ink p-5 text-white">
            <div className="flex items-center gap-2 text-sm text-white/76">
              <CloudSun aria-hidden="true" className="h-4 w-4" />
              {t("weather.eyebrow")}
            </div>
            {weatherIsLive ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <strong className="text-3xl">{weather.temperature}</strong>
                <span>{weather.summary}</span>
              </div>
            ) : (
              <div className="mt-4 text-sm text-white/75" role="status">
                {t("weather.pending")}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {featuredPlayCards.map((card) => {
              const Icon = iconMap[card.icon]
              return (
                <article className="rounded-md bg-rice p-5" key={card.titleKey}>
                  <Icon className="h-5 w-5 text-water" />
                  <h2 className="mt-4 text-base font-bold">
                    {t(card.titleKey)}
                  </h2>
                  {card.href ? (
                    <Link
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-water"
                      href={`/${locale}${card.href}`}
                    >
                      {t(card.linkKey)}
                      <MoveRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  ) : null}
                </article>
              )
            })}
          </div>
        </div>
      </Section>

      <RealmMapGateway />
    </>
  )
}
