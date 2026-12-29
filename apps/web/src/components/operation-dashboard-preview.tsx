import { ClipboardCheck, Sprout, Users } from "lucide-react"
import { getTranslations } from "next-intl/server"

export async function OperationDashboardPreview() {
  const t = await getTranslations("home.operationFlow")
  return (
    <div className="rounded-xl bg-ink p-6 text-white sm:p-8">
      <h2 className="hero-serif text-2xl font-semibold sm:text-3xl">
        {t("title")}
      </h2>
      <dl className="mt-4 divide-y divide-white/15">
        {[Sprout, Users, ClipboardCheck].map((Icon, index) => (
          <div
            className="grid gap-2 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4"
            key={index}
          >
            <dt className="flex items-center gap-2 font-bold text-[#e3c88f]">
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              {t(`steps.${index}.label`)}
            </dt>
            <dd className="text-sm leading-6 text-white/85">
              {t(`steps.${index}.body`)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
