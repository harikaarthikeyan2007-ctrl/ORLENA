import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  BookOpen,
  Landmark,
  LayoutDashboard,
  PieChart,
  Target,
  Wallet,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  primaryMobile?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
    primaryMobile: true,
  },
  {
    href: "/accounts",
    label: "Accounts",
    shortLabel: "Accounts",
    icon: Landmark,
  },
  {
    href: "/transactions",
    label: "Transactions",
    shortLabel: "Ledger",
    icon: ArrowLeftRight,
    primaryMobile: true,
  },
  {
    href: "/budgets",
    label: "Budgets",
    shortLabel: "Budgets",
    icon: Wallet,
    primaryMobile: true,
  },
  {
    href: "/goals",
    label: "Savings Goals",
    shortLabel: "Goals",
    icon: Target,
  },
  {
    href: "/reports",
    label: "Reports",
    shortLabel: "Reports",
    icon: PieChart,
  },
  {
    href: "/learn",
    label: "Financial Academy",
    shortLabel: "Learn",
    icon: BookOpen,
    primaryMobile: true,
  },
];
