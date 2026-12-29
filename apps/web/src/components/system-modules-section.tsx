import {
  ClipboardList,
  Home,
  Map,
  MessageSquare,
  Route,
  Sprout,
} from "lucide-react"
import { getTranslations } from "next-intl/server"

import { SectionHeader } from "@web/components/section-header"
import { SystemModuleCard } from "@web/components/system-module-card"
import type { Locale } from "@web/i18n/routing"
import { buildAdoptionHref, buildExploreHref } from "@web/lib/home-navigation"
import { SafeImage, Section } from "@ui/index"

export async function SystemModulesSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("home")
  const services = [
    { title: t("nav.adoption"), href: buildAdoptionHref(locale), icon: Sprout },
    { title: t("nav.routes"), href: `/${locale}/routes`, icon: Route },
    { title: t("nav.booking"), href: `/${locale}/booking`, icon: Home },
    {
      title: t("nav.villager"),
      href: `/${locale}/villager/login`,
      icon: ClipboardList,
    },
    {
      title: t("nav.feedback"),
      href: `/${locale}/feedback`,
      icon: MessageSquare,
    },
    {
      title: t("nav.realms"),
      href: buildExploreHref(locale, "realms"),
      icon: Map,
    },
  ]

  return (
    <section className="bg-rice pb-10 pt-14 md:pt-24" id="system-modules">
      <Section>
        <SectionHeader title={t("systemModules.title")} />
        <div className="mt-8 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="relative min-h-[240px] overflow-hidden rounded-xl bg-ink shadow-soft max-lg:order-last">
            <SafeImage
              alt={t("systemModules.imageAlt")}
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              src="/images/home/village-operations-ai.jpg"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <SystemModuleCard key={service.href} {...service} />
            ))}
          </div>
        </div>
      </Section>
    </section>
  )
}
