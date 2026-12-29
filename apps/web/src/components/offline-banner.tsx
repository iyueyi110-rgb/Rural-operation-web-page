"use client"

import { WifiOff } from "lucide-react"
import { useTranslations } from "next-intl"

import { useOnlineStatus } from "@web/hooks/use-online-status"

export function OfflineBanner() {
  const t = useTranslations("common")
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <div
      role="status"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-[#8a5a12] px-4 py-2 text-center text-sm font-semibold text-white"
    >
      <WifiOff aria-hidden="true" className="h-4 w-4 shrink-0" />
      {t("offline")}
    </div>
  )
}
