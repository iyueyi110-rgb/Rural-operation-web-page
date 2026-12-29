"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CalendarDays, CloudSun, MapPin, MoveRight, Sprout } from "lucide-react"
import { motion } from "framer-motion"
import { useTranslations } from "next-intl"

import { CountUp } from "@web/components/count-up"
import type { Locale } from "@web/i18n/routing"
import { previewStats } from "@web/lib/home-data"
import { buildAdoptionHref, buildExploreHref } from "@web/lib/home-navigation"
import type { WeatherSummary } from "@web/lib/weather"
import { SafeImage, Section } from "@ui/index"

const heroVideoUrl = process.env.NEXT_PUBLIC_HOME_HERO_VIDEO_URL?.trim()
const heroMetricValues = [1.8, 3107, 2383] as const
const activityShowcaseImages = [
  "/images/home/activity-showcase-picking.png",
  "/images/home/activity-showcase-classroom.png",
  "/images/home/activity-showcase-feast.png",
  "/images/home/activity-showcase-return.png",
] as const
const activityOverviewImage = "/images/home/activity-showcase-overview.png"

export function HeroScreen({
  locale,
  weather,
}: {
  locale: Locale
  weather: WeatherSummary
}) {
  const t = useTranslations("home")
  const videoRef = useRef<HTMLVideoElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [activeActivityIndex, setActiveActivityIndex] = useState(-1)
  const weatherIsLive =
    weather.source === "qweather" && weather.temperature !== "--℃"
  const heroTitle = t("hero.title")
  const activityHighlights = [0, 1, 2, 3].map((index) =>
    t(`hero.activityShowcase.highlights.${index}`),
  )
  const activeActivityImage =
    activeActivityIndex >= 0
      ? activityShowcaseImages[activeActivityIndex]
      : activityOverviewImage
  const activeActivityLabel =
    activeActivityIndex >= 0
      ? activityHighlights[activeActivityIndex]
      : t("hero.activityShowcase.name")

  function showServices() {
    window.dispatchEvent(new Event("zouma:home-deck-next"))
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncPreference = () => setReduceMotion(media.matches)

    syncPreference()
    media.addEventListener("change", syncPreference)
    return () => media.removeEventListener("change", syncPreference)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !heroVideoUrl) return

    if (reduceMotion) {
      video.pause()
      video.currentTime = 0
      return
    }

    void video.play().catch(() => undefined)
  }, [reduceMotion])

  return (
    <section
      className="relative min-h-[100svh] overflow-hidden bg-ink pt-16 text-white"
      id="top"
    >
      <video
        aria-label={t("hero.videoAlt")}
        autoPlay
        className={`absolute inset-0 h-full w-full object-cover ${reduceMotion ? "" : "hero-video-drift"}`}
        loop
        muted
        playsInline
        poster="/images/home/hero-fallback.webp"
        preload="metadata"
        ref={videoRef}
      >
        {heroVideoUrl ? <source src={heroVideoUrl} /> : null}
      </video>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(25,32,27,0.95),rgba(25,32,27,0.78)_42%,rgba(25,32,27,0.38)_72%,rgba(25,32,27,0.88))]" />
      <div className="terrain-grid absolute inset-0 opacity-50" />
      <div className="hero-grain absolute inset-0 opacity-25" />

      <Section className="relative z-10 grid min-h-[calc(100svh-4rem)] w-full min-w-0 items-center gap-5 pb-8 pt-8 sm:gap-8 md:pb-24 md:pt-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="w-full min-w-0 max-w-3xl">
          <motion.div
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-white/75"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
          >
            <MapPin aria-hidden="true" className="h-4 w-4 text-[#d7b56d]" />
            {t("hero.location")}
          </motion.div>
          <motion.h1
            aria-label={heroTitle}
            className="hero-serif max-w-4xl text-[clamp(1.875rem,10vw,2.5rem)] font-semibold leading-[1.1] tracking-normal text-white text-balance sm:text-6xl lg:text-[clamp(3rem,5.4vw,4.5rem)]"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span>{heroTitle}</span>
          </motion.h1>

          <motion.p
            className="mt-5 max-w-2xl break-words text-[15px] leading-7 text-white/90 [overflow-wrap:anywhere] sm:mt-6 sm:text-lg sm:leading-8"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reduceMotion ? 0 : 0.12,
              duration: reduceMotion ? 0 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {t("hero.positioning")}
          </motion.p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              className={`btn-primary h-12 px-7 focus-visible:outline-white ${reduceMotion ? "" : "cta-aura"}`}
              href={buildAdoptionHref(locale)}
            >
              <Sprout aria-hidden="true" className="h-4 w-4" />
              {t("adoption.cta")}
            </Link>
            <Link
              className="btn-ghost h-12 px-7 focus-visible:outline-white md:hidden"
              href={buildExploreHref(locale)}
            >
              {t("nav.start")}
              <MoveRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <button
              className="btn-ghost hidden h-12 px-7 focus-visible:outline-white md:inline-flex"
              onClick={showServices}
              type="button"
            >
              {t("systemModules.title")}
              <MoveRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid w-full max-w-2xl grid-cols-3 gap-1 rounded-xl border border-white/20 bg-white/[0.055] p-2 backdrop-blur-xl sm:mt-9 sm:gap-3 sm:p-3">
            {previewStats.map((stat, index) => (
              <div
                className="min-w-0 rounded-lg bg-ink/25 px-1.5 py-3 sm:px-4"
                key={stat.labelKey}
              >
                <div className="text-base font-extrabold tabular-nums text-white sm:text-2xl">
                  {index === 0 ? t("hero.metricAbout") : null}
                  <CountUp
                    decimals={index === 0 ? 1 : 0}
                    storageKey={`zouma-hero-metric-${index}`}
                    value={heroMetricValues[index]}
                  />
                  <span className="ml-1 text-xs font-bold text-white/62 sm:text-sm">
                    {t(`hero.metricUnits.${index}`)}
                  </span>
                </div>
                <div className="mt-1 text-[11px] leading-4 text-white/70 sm:text-xs">
                  {t(stat.labelKey)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-2xl py-2 sm:py-6 lg:max-w-none">
          <div className="absolute -left-10 top-16 h-64 w-64 rounded-full bg-moss/20 blur-3xl" />
          <div className="absolute -right-8 bottom-10 h-52 w-52 rounded-full bg-water/20 blur-3xl" />
          <div className="relative overflow-hidden rounded-xl border border-white/20 bg-white/[0.075] p-3 shadow-panel backdrop-blur-xl">
            <div className="relative min-h-[340px] overflow-hidden rounded-lg border border-white/10 bg-ink/45 sm:min-h-[420px]">
              <SafeImage
                alt={activeActivityLabel}
                className="object-cover transition-opacity duration-200"
                fill
                priority
                quality={92}
                sizes="(min-width: 1024px) 48vw, 100vw"
                src={activeActivityImage}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,32,27,0.12),rgba(25,32,27,0.26)_42%,rgba(25,32,27,0.82))]" />
              <div className="contour-field absolute inset-0 opacity-50" />
              <div className="terrain-grid absolute inset-0 opacity-60" />
              <div className="absolute left-5 top-5 max-w-[85%] rounded-lg border border-white/20 bg-ink/75 p-3 shadow-soft backdrop-blur-md sm:left-8 sm:top-8 sm:p-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-lg">
                  <CalendarDays
                    aria-hidden="true"
                    className="h-4 w-4 text-[#d7b56d] sm:h-5 sm:w-5"
                  />
                  {t("hero.activityShowcase.name")}
                </div>
              </div>
              <div className="absolute bottom-6 left-5 right-5 sm:bottom-8 sm:left-8 sm:right-8">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold text-white/70">
                  <span className="rounded-full bg-ink/70 px-3 py-1 text-white">
                    {t("hero.activityShowcase.date")}
                  </span>
                  <span className="rounded-full bg-ink/70 px-3 py-1 text-white">
                    {t("hero.activityShowcase.location")}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activityHighlights.map((highlight, index) => {
                    const isActive = activeActivityIndex === index

                    return (
                      <button
                        aria-pressed={isActive}
                        className={
                          isActive
                            ? "rounded-lg border border-white bg-white/16 p-3 text-left backdrop-blur transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                            : "rounded-lg border border-white/20 bg-ink/60 p-3 text-left backdrop-blur transition hover:border-white/38 hover:bg-ink/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                        }
                        key={highlight}
                        onClick={() => setActiveActivityIndex(index)}
                        type="button"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={
                              isActive
                                ? "text-[11px] font-extrabold tabular-nums text-white/72"
                                : "text-[11px] font-bold tabular-nums text-white/70"
                            }
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={
                              isActive
                                ? "h-1.5 w-1.5 rounded-full bg-white"
                                : "h-1.5 w-1.5 rounded-full bg-[#d7b56d]"
                            }
                          />
                        </div>
                        <span
                          className={
                            isActive
                              ? "mt-3 block text-xs font-extrabold leading-5 text-white"
                              : "mt-3 block text-xs font-bold leading-5 text-white/82"
                          }
                        >
                          {highlight}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {weatherIsLive ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/80">
              <CloudSun aria-hidden="true" className="h-5 w-5" />
              <span>{t("weather.eyebrow")}</span>
              <strong>{weather.temperature}</strong>
              <span>{weather.summary}</span>
            </div>
          ) : null}
        </div>
      </Section>
    </section>
  )
}
