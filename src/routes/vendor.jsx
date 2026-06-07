import { createFileRoute } from "@tanstack/react-router";
import { PortalLayout, vendorNavItems } from "@/components/portal-layout";

export const Route = createFileRoute("/vendor")({
  head: () => ({ meta: [{ title: "Print Studio Workshop — InkVibe" }] }),
  component: () => (
    <PortalLayout kind="vendor" navItems={vendorNavItems} title="Print Studio Workshop" />
  ),
});
