"use client"

import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

import { fetchWithAuth, getAuthToken } from "@web/lib/auth-client"
import { consentItems } from "@web/lib/privacy-data"
import { SurfacePanel } from "@web/components/subpage-ui"

interface ConsentRow {
  consentType: string
  granted: boolean
  updatedAt: string | null
}

const consentTypeById: Record<string, string> = {
  "privacy-policy": "privacy_policy",
  "data-collection": "data_collection",
  "ai-processing": "ai_processing",
  location: "location",
}

export function PrivacyConsentsClient({ labels }: { labels: Record<string, { title: string; body: string }> }) {
  const t = useTranslations("privacy")
  const [records, setRecords] = useState<ConsentRow[]>([])
  const [busy, setBusy] = useState("")
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    const token = getAuthToken()
    setLoggedIn(!!token)
    if (!token) return
    fetchWithAuth("/api/v1/privacy/consents")
      .then((response) => response.ok ? response.json() : { data: [] })
      .then((payload) => setRecords(Array.isArray(payload.data) ? payload.data : []))
      .catch(() => setRecords([]))
  }, [])

  async function toggle(consentType: string, granted: boolean) {
    setBusy(consentType)
    try {
      const response = await fetchWithAuth("/api/v1/privacy/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consentType, granted }),
      })
      const payload = await response.json()
      if (response.ok && payload.data) {
        setRecords((current) => [
          ...current.filter((record) => record.consentType !== consentType),
          payload.data,
        ])
      }
    } finally {
      setBusy("")
    }
  }

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      {!loggedIn ? (
        <div className="text-sm text-ink/68 lg:col-span-2">{t("loginRequired")}</div>
      ) : null}
      {consentItems.map((item) => {
        const consentType = consentTypeById[item.id] ?? item.id
        const record = records.find((entry) => entry.consentType === consentType)
        const granted = record?.granted ?? false
        const label = labels[item.id]

        return (
          <SurfacePanel key={item.id}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">{label.title}</h2>
              {loggedIn ? (
                <button
                  aria-label={t(granted ? "revokeLabel" : "grantLabel", { item: label.title })}
                  className={granted ? "shrink-0 rounded-full border border-moss/20 bg-moss/10 px-3 py-1 text-xs font-bold text-moss" : "shrink-0 rounded-full border border-ink/10 bg-ink/5 px-3 py-1 text-xs font-bold text-ink/55"}
                  disabled={busy === consentType}
                  onClick={() => toggle(consentType, !granted)}
                  type="button"
                >
                  {busy === consentType ? t("saving") : t(granted ? "revoke" : "grant")}
                </button>
              ) : null}
            </div>
            <p className="mt-4 text-sm leading-7 text-ink/66">{label.body}</p>
            {record?.updatedAt ? (
              <p className="mt-4 text-xs font-semibold text-ink/60">
                {t(granted ? "grantedAt" : "revokedAt", {
                  date: new Date(record.updatedAt).toLocaleString(),
                })}
              </p>
            ) : null}
          </SurfacePanel>
        )
      })}
    </div>
  )
}
