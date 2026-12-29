"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"

import { useAdminAccess } from "@admin/components/admin-access"
import { adminCopy } from "@admin/lib/admin-copy"
import {
  adminNavGroups,
  getAdminNavGroup,
  getAdminNavItemsForGroup,
  isAdminNavItemActive,
  type AdminNavGroupKey,
} from "@admin/lib/admin-navigation"

const defaultOpenGroups: AdminNavGroupKey[] = ["command", "fieldOps"]

export function AdminSidebar({ onRefresh }: { onRefresh?: () => void }) {
  const { canWrite, sessionExpired } = useAdminAccess()
  const pathname = usePathname()
  const activeGroup = getAdminNavGroup(pathname)
  const [openGroups, setOpenGroups] = useState<AdminNavGroupKey[]>(() => [
    ...defaultOpenGroups,
    activeGroup.key,
  ])

  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
    setOpenGroups((current) => (current.includes(activeGroup.key) ? current : [...current, activeGroup.key]))
  }, [activeGroup.key, pathname])

  function toggleGroup(groupKey: AdminNavGroupKey) {
    setOpenGroups((current) =>
      current.includes(groupKey) && groupKey !== activeGroup.key
        ? current.filter((key) => key !== groupKey)
        : current.includes(groupKey)
          ? current
          : [...current, groupKey],
    )
  }

  return (
    <aside className="border-b border-white/10 bg-[#111b18] grid grid-cols-2 gap-x-2 p-3 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r lg:p-5">
      <div className="col-span-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-lychee text-lg font-extrabold shadow-[0_10px_24px_rgba(185,56,53,0.26)]">走</div>
        <div className="min-w-0">
          <div className="truncate text-sm font-extrabold">{adminCopy.shell.brand}</div>
        </div>
      </div>

      <div className="col-span-2 mt-2 flex items-center justify-between gap-3 rounded-lg border border-white/10 px-3 py-2">
        <span className="text-xs font-bold text-white/62">
          {sessionExpired
            ? adminCopy.shell.sessionExpired
            : canWrite
              ? adminCopy.shell.adminMode
              : adminCopy.shell.guestMode}
        </span>
        {!canWrite ? (
          <Link className="text-xs font-extrabold text-white" href="/login">
            {adminCopy.shell.adminLogin}
          </Link>
        ) : null}
      </div>

      <button
        aria-controls="admin-navigation"
        aria-expanded={menuOpen}
        className="mt-2 flex w-full items-center justify-between px-3 py-2 text-sm font-bold lg:hidden"
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        {adminCopy.shell.menu}
        <ChevronDown aria-hidden="true" className={menuOpen ? "h-4 w-4 rotate-180" : "h-4 w-4"} />
      </button>

      <nav
        className={`${menuOpen ? "grid" : "hidden"} order-last col-span-2 mt-3 gap-3 lg:order-none lg:mt-5 lg:grid lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1`}
        id="admin-navigation"
      >
        {adminNavGroups.map((group) => {
          const isOpen = openGroups.includes(group.key)
          const items = getAdminNavItemsForGroup(group.key)
          const isGroupActive = group.key === activeGroup.key

          return (
            <section className="rounded-xl border border-white/8 bg-white/[0.025] p-2" key={group.key}>
              <button
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-white/6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70"
                onClick={() => toggleGroup(group.key)}
                type="button"
              >
                <span className="min-w-0">
                  <span className={isGroupActive ? "block text-xs font-extrabold text-white" : "block text-xs font-extrabold text-white/66"}>
                    {group.label}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-white/42 transition ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen ? (
                <div className="mt-1 grid gap-1">
                  {items.map((item) => {
                    const Icon = item.icon
                    const isActive = isAdminNavItemActive(pathname, item)

                    return (
                      <Link
                        className={
                          isActive
                            ? "flex min-h-10 items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-bold text-ink"
                            : "flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white/58 transition hover:bg-white/8 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70"
                        }
                        href={item.href}
                        key={item.key}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 truncate">{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              ) : null}
            </section>
          )
        })}
      </nav>

      {onRefresh ? (
        <button
          className="mt-2 flex h-10 w-full items-center lg:mt-5 justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-bold text-white/72 transition hover:border-white/30 hover:bg-white/8 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70"
          onClick={onRefresh}
          type="button"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          {adminCopy.shell.refresh}
        </button>
      ) : null}
    </aside>
  )
}
