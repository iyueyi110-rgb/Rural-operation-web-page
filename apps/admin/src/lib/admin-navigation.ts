import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  CalendarDays,
  ClipboardList,
  Cpu,
  FileText,
  GitCompareArrows,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Map,
  MapPin,
  RadioTower,
  Settings,
  ShoppingCart,
  Sprout,
  Store,
  Sunrise,
  Trees,
  Users,
  WandSparkles,
} from "lucide-react"
import type { ComponentType } from "react"

import { adminCopy } from "./admin-copy"

export type AdminNavGroupKey =
  | "command"
  | "fieldOps"
  | "assetsCommerce"
  | "villageWork"
  | "renovation"
  | "aiSystem"

export interface AdminNavItem {
  key: string
  label: string
  href: string
  group: AdminNavGroupKey
  icon: ComponentType<{ className?: string }>
}

export interface AdminNavGroup {
  key: AdminNavGroupKey
  label: string
}

export const adminNavGroups: AdminNavGroup[] = [
  {
    key: "command",
    label: "日常运营",
  },
  {
    key: "fieldOps",
    label: "现场运营",
  },
  {
    key: "assetsCommerce",
    label: "资产与交易",
  },
  {
    key: "villageWork",
    label: "村民协作",
  },
  {
    key: "renovation",
    label: "空间改造",
  },
  {
    key: "aiSystem",
    label: "工具与设置",
  },
]

export const defaultAdminNavGroup = adminNavGroups[0] as AdminNavGroup

export const adminNavItems: AdminNavItem[] = [
  {
    key: "dashboard",
    label: adminCopy.dashboard.title,
    href: "/dashboard",
    group: "command",
    icon: LayoutDashboard,
  },
  {
    key: "recommendations",
    label: adminCopy.recommendations.title,
    href: "/admin/recommendations",
    group: "command",
    icon: Lightbulb,
  },
  {
    key: "reports",
    label: adminCopy.reports.title,
    href: "/reports",
    group: "command",
    icon: FileText,
  },
  {
    key: "map",
    label: adminCopy.map.title,
    href: "/map",
    group: "fieldOps",
    icon: Map,
  },
  {
    key: "alerts",
    label: adminCopy.alerts.title,
    href: "/alerts",
    group: "fieldOps",
    icon: Bell,
  },
  {
    key: "feedback",
    label: adminCopy.table.title,
    href: "/feedback",
    group: "fieldOps",
    icon: ClipboardList,
  },
  {
    key: "analytics",
    label: adminCopy.analytics.title,
    href: "/analytics",
    group: "fieldOps",
    icon: BarChart3,
  },
  {
    key: "nodes",
    label: adminCopy.nodes.title,
    href: "/nodes",
    group: "assetsCommerce",
    icon: MapPin,
  },
  {
    key: "trees",
    label: adminCopy.trees.title,
    href: "/trees",
    group: "assetsCommerce",
    icon: Trees,
  },
  {
    key: "products",
    label: adminCopy.products.title,
    href: "/products",
    group: "assetsCommerce",
    icon: Store,
  },
  {
    key: "orders",
    label: adminCopy.orders.title,
    href: "/orders",
    group: "assetsCommerce",
    icon: ShoppingCart,
  },
  {
    key: "harvest",
    label: adminCopy.harvest.title,
    href: "/harvest",
    group: "assetsCommerce",
    icon: Sprout,
  },
  {
    key: "activities",
    label: adminCopy.activities.title,
    href: "/activities",
    group: "assetsCommerce",
    icon: CalendarDays,
  },
  {
    key: "villagers",
    label: adminCopy.villagers.title,
    href: "/villagers",
    group: "villageWork",
    icon: Users,
  },
  {
    key: "farming",
    label: adminCopy.farming.title,
    href: "/farming",
    group: "villageWork",
    icon: Sunrise,
  },
  {
    key: "tasks",
    label: adminCopy.tasks.title,
    href: "/tasks",
    group: "villageWork",
    icon: ListChecks,
  },
  {
    key: "simulations",
    label: adminCopy.simulation.title,
    href: "/simulations",
    group: "villageWork",
    icon: GitCompareArrows,
  },
  {
    key: "renovation",
    label: adminCopy.renovation.title,
    href: "/renovation",
    group: "renovation",
    icon: Building2,
  },
  {
    key: "assessments",
    label: adminCopy.renovation.assessments,
    href: "/assessments",
    group: "renovation",
    icon: ClipboardList,
  },
  {
    key: "contentFactory",
    label: adminCopy.contentFactory.title,
    href: "/content-factory",
    group: "aiSystem",
    icon: WandSparkles,
  },
  {
    key: "aiAssistant",
    label: adminCopy.aiAssistant.title,
    href: "/ai-assistant",
    group: "aiSystem",
    icon: Bot,
  },
  {
    key: "devices",
    label: adminCopy.devices.title,
    href: "/devices",
    group: "aiSystem",
    icon: RadioTower,
  },
  {
    key: "infrastructure",
    label: adminCopy.infrastructure.title,
    href: "/infrastructure",
    group: "aiSystem",
    icon: Cpu,
  },
  {
    key: "settings",
    label: adminCopy.settings.title,
    href: "/settings",
    group: "aiSystem",
    icon: Settings,
  },
]

export function getAdminNavGroup(pathname: string) {
  const current = getAdminNavItem(pathname)
  return current
    ? (adminNavGroups.find((group) => group.key === current.group) ??
        defaultAdminNavGroup)
    : defaultAdminNavGroup
}

export function getAdminNavItem(pathname: string) {
  return (
    adminNavItems.find((item) => isAdminNavItemActive(pathname, item)) ?? null
  )
}

export function getAdminNavItemsForGroup(groupKey: AdminNavGroupKey) {
  return adminNavItems.filter((item) => item.group === groupKey)
}

export function isAdminNavItemActive(pathname: string, item: AdminNavItem) {
  if (item.href === "/dashboard") {
    return pathname === "/" || pathname === item.href
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
