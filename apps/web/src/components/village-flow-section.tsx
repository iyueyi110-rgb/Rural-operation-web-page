import { getTranslations } from "next-intl/server"

import { SafeImage, Section } from "@ui/index"
import { OperationDashboardPreview } from "@web/components/operation-dashboard-preview"

export async function VillageFlowSection() {
  const t = await getTranslations("home.operationFlow")

  return (
    <section className="bg-rice pb-16 md:pb-24">
      <Section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <OperationDashboardPreview />
        <div className="relative min-h-[240px] overflow-hidden rounded-xl bg-ink shadow-soft">
          <SafeImage
            alt={t("imageAlt")}
            className="object-cover"
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            src="/images/home/village-renovation-ai.jpg"
          />
        </div>
      </Section>
    </section>
  )
}
