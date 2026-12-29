import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

import messages from "../../messages/zh-CN.json"

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-rice px-6 text-ink">
      <div className="max-w-md rounded-lg border border-stone bg-white p-6 text-center shadow-soft">
        <Compass aria-hidden="true" className="mx-auto h-12 w-12 text-ink/30" />
        <h1 className="mt-4 text-xl font-semibold">{messages.common.notFound}</h1>
        <Link
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white"
          href="/zh-CN"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {messages.common.backHome}
        </Link>
      </div>
    </main>
  )
}
