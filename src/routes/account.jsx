import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Package, Heart, Star, Gift, LogOut } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront-layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { allProducts } from "@/lib/data";
import { getCurrentUserFn, getMyOrdersFn, logoutFn } from "@/lib/backend";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account — InkVibe" }] }),
  loader: async () => ({ user: await getCurrentUserFn(), orders: await getMyOrdersFn() }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const { user, orders } = Route.useLoaderData();

  if (!user) {
    return (
      <StorefrontLayout>
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className="text-3xl font-bold">Sign in required</h1>
          <p className="mt-3 text-muted-foreground">
            Please sign in to view your orders and saved details.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to="/login">
              <span className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Sign in
              </span>
            </Link>
            <Link to="/signup">
              <span className="inline-flex rounded-md border px-4 py-2 text-sm font-medium">
                Create account
              </span>
            </Link>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user.name} 👋</h1>
            <p className="text-muted-foreground">Manage your orders, designs and rewards.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors flex items-center gap-2"
            onClick={async () => {
              await logoutFn();
              toast.success("Logged out successfully.");
              navigate({ to: "/login" });
            }}
          >
            <LogOut className="h-4 w-4" /> Log out
          </Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: orders.length.toString(),
              icon: Package,
              color: "bg-primary/10 text-primary",
            },
            { label: "Saved Designs", value: "4", icon: Heart, color: "bg-pink-100 text-pink-600" },
            {
              label: "Loyalty Points",
              value: orders.reduce((sum, o) => sum + Math.round(o.total * 0.1), 0).toLocaleString(),
              icon: Star,
              color: "bg-warning/15 text-warning",
            },
            {
              label: "Referral Credits",
              value: orders.length > 0 ? "₹100" : "₹0",
              icon: Gift,
              color: "bg-success/15 text-success",
            },
          ].map((s) => (
            <Card key={s.label} className="p-5">
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}
              >
                <s.icon className="h-5 w-5" />
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </Card>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-bold">Order history</h2>
        <div className="mt-4 space-y-4">
          {orders.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{o.id}</span>
                    <Badge variant={o.status === "delivered" ? "secondary" : "default"}>
                      {o.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {o.items.length
                      ? o.items.map((item) => item.product.name).join(", ")
                      : "Order placed"}{" "}
                    • {new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-lg font-bold text-primary">₹{o.total.toLocaleString()}</div>
              </div>
              {/* Timeline */}
              <div className="mt-5 flex items-center">
                {["Confirmed", "In Production", "Dispatched", "Delivered"].map((st, i) => (
                  <div key={st} className="flex flex-1 items-center last:flex-none">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i <= (o.status === "confirmed" ? 0 : o.status === "processing" ? 1 : o.status === "dispatched" ? 2 : 3) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                    >
                      {i + 1}
                    </div>
                    <div className="ml-2 hidden text-xs sm:block">
                      <div
                        className={
                          i <=
                          (o.status === "confirmed"
                            ? 0
                            : o.status === "processing"
                              ? 1
                              : o.status === "dispatched"
                                ? 2
                                : 3)
                            ? "font-semibold"
                            : "text-muted-foreground"
                        }
                      >
                        {st}
                      </div>
                    </div>
                    {i < 3 && (
                      <div
                        className={`mx-2 h-0.5 flex-1 ${i < (o.status === "confirmed" ? 0 : o.status === "processing" ? 1 : o.status === "dispatched" ? 2 : 3) ? "bg-primary" : "bg-border"}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-bold">Wishlist</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {allProducts.slice(4, 8).map((p) => (
            <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="group block">
              <Card className="overflow-hidden p-0 border-white/40 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/30">
                <div className="overflow-hidden aspect-[4/3] w-full">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <div className="line-clamp-1 text-sm font-semibold group-hover:text-primary transition-colors">
                    {p.name}
                  </div>
                  <div className="mt-1 text-sm font-bold text-primary">₹{p.basePrice}</div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}
