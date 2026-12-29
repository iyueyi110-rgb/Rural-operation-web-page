import Link from "next/link"
import { ArrowUpRight, type LucideIcon } from "lucide-react"

export function SystemModuleCard({
  href,
  icon: Icon,
  title,
}: {
  href: string
  icon: LucideIcon
  title: string
}) {
  return (
    <Link
      className="group flex min-h-20 items-center gap-3 rounded-xl border border-line bg-surface p-4 text-ink shadow-soft transition hover:border-moss hover:text-moss focus-visible:outline focus-visible:outline-2 focus-visible:outline-moss sm:min-h-28 sm:p-5"
      href={href}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-moss/10 text-moss">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <h3 className="flex-1 text-lg font-bold">{title}</h3>
      <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-water" />
    </Link>
  )
}
