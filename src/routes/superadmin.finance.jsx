import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { IndianRupee, TrendingUp, Wallet, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { getVendorOrdersFn, getVendorNetworkFn } from "@/lib/backend";

export const Route = createFileRoute("/superadmin/finance")({
  loader: async () => {
    const [orders, vendorNetwork] = await Promise.all([getVendorOrdersFn(), getVendorNetworkFn()]);
    return { orders, vendorNetwork };
  },
  component: Finance,
});

function Finance() {
  const { orders, vendorNetwork } = Route.useLoaderData();

  const activeVendors = vendorNetwork.active;

  // Real-time KPI calculations
  const totalGmv = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((acc, o) => acc + o.amount, 0);
  // Platform commission share (15% of GMV)
  const netRevenue = Math.round(totalGmv * 0.15);
  // Vendor share (85%) for completed/dispatched/QA orders awaiting settlement
  const pendingPayouts = Math.round(
    orders
      .filter((o) => ["dispatched", "quality_check"].includes(o.status))
      .reduce((acc, o) => acc + o.amount * 0.85, 0),
  );
  // Cancelled or complaint order values
  const disputed = Math.round(
    orders.filter((o) => o.status === "cancelled").reduce((acc, o) => acc + o.amount, 0),
  );

  const tiles = [
    { label: "GMV (MTD)", value: `₹${totalGmv.toLocaleString()}`, icon: IndianRupee },
    {
      label: "Net Revenue (15% Comm.)",
      value: `₹${netRevenue.toLocaleString()}`,
      icon: TrendingUp,
    },
    {
      label: "Pending Payouts (85% Share)",
      value: `₹${pendingPayouts.toLocaleString()}`,
      icon: Wallet,
    },
    { label: "Disputed / Refunds", value: `₹${disputed.toLocaleString()}`, icon: AlertCircle },
  ];

  // Live weekly revenue mapping
  const dayMap = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  orders
    .filter((o) => o.status !== "cancelled")
    .forEach((o) => {
      if (o.date.toLowerCase().includes("today")) {
        dayMap["Tue"] += o.amount;
      } else if (o.date.toLowerCase().includes("yesterday")) {
        dayMap["Mon"] += o.amount;
      } else if (o.date.toLowerCase().includes("2 days ago")) {
        dayMap["Sun"] += o.amount;
      } else if (o.date.toLowerCase().includes("3 days ago")) {
        dayMap["Sat"] += o.amount;
      } else if (o.date.toLowerCase().includes("4 days ago")) {
        dayMap["Fri"] += o.amount;
      }
    });

  const chartData = Object.entries(dayMap).map(([day, revenue]) => ({
    day,
    // Commission is 15% of the daily revenue
    revenue: Math.round(revenue * 0.15),
  }));

  // Dynamic payouts calculated from real vendor order volume
  const payoutsData = activeVendors.map((v) => {
    // filter orders processed by this specific vendor (e.g. matching vendor first word)
    const vendorDispatchedOrders = orders.filter(
      (o) =>
        ["dispatched", "completed", "quality_check"].includes(o.status) &&
        (o.customer.toLowerCase().includes(v.name.split(" ")[0].toLowerCase()) ||
          o.product.toLowerCase().includes(v.name.split(" ")[0].toLowerCase())),
    );
    const amount = vendorDispatchedOrders.reduce((acc, o) => acc + o.amount * 0.85, 0);
    return {
      vendor: v.name,
      amount: `₹${Math.round(amount).toLocaleString()}`,
      due: "Within 48 hours",
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Finance</h2>
        <p className="text-sm text-muted-foreground">
          GMV, payouts and reconciliation across all vendors
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Card
            key={t.label}
            className="glass border-white/40 p-5 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <t.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-2xl font-bold text-foreground">{t.value}</div>
            <div className="text-sm text-muted-foreground">{t.label}</div>
          </Card>
        ))}
      </div>

      {/* Bar Chart */}
      <Card className="glass border-white/40 p-5 hover:shadow-md transition-shadow duration-200">
        <h3 className="mb-4 font-semibold text-lg">Daily commission earned (₹ rupees)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="day" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "rgba(255,255,255,0.9)",
                }}
              />
              <Bar dataKey="revenue" fill="var(--primary)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Payouts list */}
      <Card className="glass border-white/40 p-5 hover:shadow-md transition-shadow duration-200">
        <h3 className="mb-4 font-semibold text-lg border-b pb-3">Upcoming vendor payouts</h3>
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {payoutsData.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground bg-primary/5 rounded-2xl border border-dashed border-white/20">
              No payouts scheduled.
            </div>
          ) : (
            payoutsData.map((p) => (
              <div
                key={p.vendor}
                className="flex items-center gap-3 rounded-xl bg-primary/5 p-3 border border-white/20 hover:shadow-sm transition-all duration-150"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">
                  {p.vendor.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{p.vendor}</div>
                  <div className="text-xs text-muted-foreground">Due {p.due}</div>
                </div>
                <div className="text-sm font-bold text-primary">{p.amount}</div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
