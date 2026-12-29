"use client"

import { adminCopy } from "@admin/lib/admin-copy"
import { useEffect } from "react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Admin global error:", error)
  }, [error])

  return (
    <html lang="zh-CN">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-rice px-6 text-ink">
          <div className="max-w-md rounded-lg border border-line bg-white p-6 text-center shadow">
            <h1 className="text-xl font-semibold">{adminCopy.shell.unavailable}</h1>
            <button
              className="mt-5 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white"
              onClick={reset}
              type="button"
            >
              {adminCopy.common.refresh}
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
