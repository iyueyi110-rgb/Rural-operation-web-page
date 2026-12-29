"use client"

import { useEffect } from "react"

import messages from "../../messages/zh-CN.json"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Global error:", error)
  }, [error])

  return (
    <html lang="zh-CN">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-rice px-6 text-ink">
          <div className="max-w-md rounded-lg border border-stone bg-white p-6 text-center shadow-soft">
            <h1 className="text-xl font-semibold">{messages.common.errorTitle}</h1>
            <button
              className="mt-5 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white"
              onClick={reset}
              type="button"
            >
              {messages.common.retry}
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
