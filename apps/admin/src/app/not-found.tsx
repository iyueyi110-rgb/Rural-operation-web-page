import { adminCopy } from "@admin/lib/admin-copy"
import Link from "next/link"
import { ArrowLeft, FileX } from "lucide-react"

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ece5d8] px-6 text-[#19201b]">
      <div className="max-w-md rounded-lg border border-[#cfc4b1] bg-white p-6 text-center shadow">
        <FileX aria-hidden="true" className="mx-auto h-12 w-12 text-[#19201b]/30" />
        <h1 className="mt-4 text-xl font-semibold">{adminCopy.shell.notFound}</h1>
        <Link
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#19201b] px-5 py-2 text-sm font-semibold text-white"
          href="/dashboard"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {adminCopy.shell.back}
        </Link>
      </div>
    </main>
  )
}
