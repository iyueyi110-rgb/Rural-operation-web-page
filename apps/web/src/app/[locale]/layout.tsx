import type { ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { OfflineBanner } from "@web/components/offline-banner"
import { NotificationBell } from "@web/components/notification-bell"
import { locales, type Locale } from "@web/i18n/routing"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: { locale: Locale }
}) {
  if (!locales.includes(params.locale)) {
    notFound()
  }

  setRequestLocale(params.locale)
  const messages = await getMessages()
  const t = await getTranslations("common")

  return (
    <NextIntlClientProvider messages={messages}>
      <noscript>
        <div className="bg-lychee p-4 text-center text-sm font-semibold text-white">
          {t("noScript")}
        </div>
      </noscript>
      <OfflineBanner />
      {children}
      <NotificationBell />
    </NextIntlClientProvider>
  )
}
