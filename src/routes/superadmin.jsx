import { createFileRoute } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Store,
  Users,
  Package,
  IndianRupee,
  ShieldCheck,
  BarChart3,
  Settings,
  Megaphone,
  Boxes,
  Wallet,
  ShieldAlert,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";

const superadminNav = [
  { to: "/superadmin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/superadmin/vendors", label: "Print Studios", icon: Store },
  { to: "/superadmin/customers", label: "Customers", icon: Users },
  { to: "/superadmin/orders", label: "Orders", icon: Package },
  { to: "/superadmin/payouts", label: "Studio Clearings", icon: Wallet },
  { to: "/superadmin/complaints", label: "Resolutions", icon: ShieldAlert },
  { to: "/superadmin/finance", label: "Finance", icon: IndianRupee },
  { to: "/superadmin/marketing", label: "Marketing", icon: Megaphone },
  { to: "/superadmin/content", label: "Products", icon: Boxes },
  { to: "/superadmin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/superadmin/security", label: "Security & Roles", icon: ShieldCheck },
  { to: "/superadmin/settings", label: "Platform Settings", icon: Settings },
];

export const Route = createFileRoute("/superadmin")({
  head: () => ({ meta: [{ title: "HQ Dashboard — InkVibe" }] }),
  component: () => <PortalLayout kind="superadmin" navItems={superadminNav} title="HQ Dashboard" />,
});
