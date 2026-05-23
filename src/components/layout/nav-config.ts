import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Users,
  CalendarCheck,
  BarChart3,
  Zap,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/auth/session";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["intern", "manager", "director"] },
  { label: "Projects", href: "/projects", icon: FolderKanban, roles: ["intern", "manager", "director"] },
  { label: "Daily Updates", href: "/daily-updates", icon: ClipboardList, roles: ["intern", "director"] },
  { label: "Reviews", href: "/reviews", icon: CheckCircle2, roles: ["manager", "director"] },
  { label: "Blockers", href: "/blockers", icon: AlertTriangle, roles: ["intern", "manager", "director"] },
  { label: "Performance", href: "/performance", icon: TrendingUp, roles: ["intern", "manager", "director"] },
  { label: "Check-ins", href: "/checkins", icon: CalendarCheck, roles: ["manager", "director"] },
  { label: "Cohorts", href: "/cohorts", icon: Users, roles: ["director"] },
  { label: "Analytics", href: "/analytics", icon: BarChart3, roles: ["director"] },
  { label: "Exec", href: "/exec", icon: Zap, roles: ["director"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["intern", "manager", "director"] },
];

export function navForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((i) => i.roles.includes(role));
}
