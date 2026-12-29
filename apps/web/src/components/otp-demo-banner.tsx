"use client"

import { useTranslations } from "next-intl"

import { InlineNotice } from "@web/components/subpage-ui"

export function OtpDemoBanner({ otpCode }: { otpCode: string }) {
  const t = useTranslations("villagerSystem.login")
  if (process.env.NODE_ENV !== "development" || !otpCode) return null

  return (
    <InlineNotice className="mt-4" tone="info">
      {t("developmentOtp", { otp: otpCode })}
    </InlineNotice>
  )
}
