import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Users, Store, Package, IndianRupee } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { getVendorOrdersFn, getVendorNetworkFn, getCustomersCountFn } from "@/lib/backend";

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    const [orders, vendorNetwork, customersCount] = await Promise.all([
      getVendorOrdersFn(),
      getVendorNetworkFn(),
      getCustomersCountFn(),
    ]);
    return { orders, vendorNetwork, customersCount };
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { orders, vendorNetwork, customersCount } = Route.useLoaderData();

  const activeVendors = vendorNetwork.active;

  // Real-time KPI calculations matching superadmin metrics
  const totalGmv = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((acc, o) => acc + o.amount, 0);
  const activeVendorsCount = activeVendors.length;
  const ordersTodayCount = orders.filter((o) => o.date.toLowerCase().includes("today")).length;

  const stats = [
    {
      label: "Total Customers",
      value: customersCount.toLocaleString(),
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      label: "Active Vendors",
      value: activeVendorsCount.toString(),
      icon: Store,
      color: "bg-success/15 text-success",
    },
    {
      label: "Orders Today",
      value: ordersTodayCount.toString(),
      icon: Package,
      color: "bg-warning/15 text-warning",
    },
    {
      label: "GMV (Month)",
      value: `₹${totalGmv.toLocaleString()}`,
      icon: IndianRupee,
      color: "bg-primary/10 text-primary",
    },
  ];

  // Real-time Platforms GMV (last 7 days) mapped based on date fields of active B2B orders
  const dayMap = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  // Inject live orders dynamically into the correct day to reflect real-time actions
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
    revenue: Math.round(revenue),
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h2 className="text-2xl font-bold">Platform Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card
            key={s.label}
            className="p-5 border-white/40 glass hover:shadow-md transition-shadow duration-200"
          >
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}
            >
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold text-foreground">{s.value}</div>
            <div className="text-sm text-muted-foreground">{s.label}</div>
          </Card>
        ))}
      </div>

      <Card className="p-5 border-white/40 glass">
        <h3 className="mb-4 font-semibold">Platform revenue (this week)</h3>
        <div className="h-72">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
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
          ) : (
            <div className="h-full w-full bg-primary/5 animate-pulse rounded-2xl border border-white/10" />
          )}
        </div>
      </Card>
    </div>
  );
}
