import { createFileRoute } from "@tanstack/react-router";
import {
  LayoutDashboard,
  UserCheck,
  Package,
  Users,
  Tag,
  Image,
  Wallet,
  MessageSquareWarning,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";

const adminNav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/vendors", label: "Studio Approvals", icon: UserCheck },
  { to: "/admin/orders", label: "Orders", icon: Package },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Vibe Vouchers", icon: Tag },
  { to: "/admin/content", label: "Products", icon: Image },
  { to: "/admin/payouts", label: "Studio Clearing", icon: Wallet },
  { to: "/admin/complaints", label: "Resolution Desk", icon: MessageSquareWarning },
];

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Hub Controller — InkVibe" }] }),
  component: () => <PortalLayout kind="admin" navItems={adminNav} title="Hub Controller" />,
});
