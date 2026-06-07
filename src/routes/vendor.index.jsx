import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, IndianRupee, Clock, CheckCircle2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getVendorOrdersFn } from "@/lib/backend";

export const Route = createFileRoute("/vendor/")({
  loader: async () => ({ orders: await getVendorOrdersFn() }),
  component: VendorDashboard,
});

function VendorDashboard() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { orders } = Route.useLoaderData();

  // Calculate dynamic metrics
  const todayOrders = orders.filter((o) => o.date.startsWith("Today"));
  const todayOrdersCount = todayOrders.length;
  const todayRevenue = todayOrders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.amount, 0);

  const pendingCount = orders.filter((o) =>
    ["new", "accepted", "in_production", "quality_check"].includes(o.status),
  ).length;

  const completedCount = orders.filter((o) => o.status === "completed").length;

  const metrics = [
    {
      label: "Today's Orders",
      value: todayOrdersCount.toString(),
      trend: "+12%",
      icon: TrendingUp,
      color: "glass-tint text-primary-foreground shadow-[0_8px_20px_-8px_oklch(0.52_0.16_248)]",
    },
    {
      label: "Today's Revenue",
      value: `₹${todayRevenue.toLocaleString()}`,
      trend: "+18%",
      icon: IndianRupee,
      color: "glass bg-success/20 text-success border border-success/30 shadow-sm",
    },
    {
      label: "Pending",
      value: pendingCount.toString(),
      trend: "—",
      icon: Clock,
      color: "glass bg-warning/20 text-warning border border-warning/30 shadow-sm",
    },
    {
      label: "Completed",
      value: completedCount.toString(),
      trend: "+6%",
      icon: CheckCircle2,
      color: "glass-tint text-primary-foreground shadow-[0_8px_20px_-8px_oklch(0.52_0.16_248)]",
    },
  ];

  // Calculate weekly revenue dynamically
  const chartDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const revenueMap = new Map(chartDays.map((d) => [d, 0]));

  const getDayName = (dateStr) => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    if (dateStr.startsWith("Today")) {
      return dayNames[today.getDay()];
    }
    if (dateStr.startsWith("Yesterday")) {
      const d = new Date(today);
      d.setDate(today.getDate() - 1);
      return dayNames[d.getDay()];
    }
    const match = dateStr.match(/(\d+)\s+days?\s+ago/);
    if (match) {
      const daysAgo = parseInt(match[1], 10);
      const d = new Date(today);
      d.setDate(today.getDate() - daysAgo);
      return dayNames[d.getDay()];
    }
    if (dateStr.includes("1 week ago")) {
      const d = new Date(today);
      d.setDate(today.getDate() - 7);
      return dayNames[d.getDay()];
    }
    if (dateStr.includes("2 weeks ago")) {
      const d = new Date(today);
      d.setDate(today.getDate() - 14);
      return dayNames[d.getDay()];
    }
    return null;
  };

  orders.forEach((o) => {
    const dayName = getDayName(o.date);
    if (dayName && revenueMap.has(dayName)) {
      if (o.status !== "cancelled") {
        revenueMap.set(dayName, (revenueMap.get(dayName) || 0) + o.amount);
      }
    }
  });

  const weeklyRevenueData = chartDays.map((day) => ({
    day,
    revenue: revenueMap.get(day) || 0,
  }));

  // Calculate order status breakdown dynamically
  const newBreakdownCount = orders.filter(
    (o) => o.status === "new" || o.status === "accepted",
  ).length;
  const productionBreakdownCount = orders.filter(
    (o) => o.status === "in_production" || o.status === "quality_check",
  ).length;
  const dispatchedBreakdownCount = orders.filter((o) => o.status === "dispatched").length;
  const completedBreakdownCount = orders.filter((o) => o.status === "completed").length;

  const orderStatusBreakdownData = [
    { name: "New", value: newBreakdownCount, color: "var(--color-chart-1)" },
    { name: "In Production", value: productionBreakdownCount, color: "var(--color-chart-2)" },
    { name: "Dispatched", value: dispatchedBreakdownCount, color: "var(--color-chart-3)" },
    { name: "Completed", value: completedBreakdownCount, color: "var(--color-chart-4)" },
  ].filter((item) => item.value > 0); // Hide 0 value statuses in chart

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Good morning, Inkwell Press 👋</h2>
        <p className="text-sm text-muted-foreground">Here&apos;s what&apos;s happening today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card
            key={m.label}
            className="p-5 glass-subtle border-white/40 shadow-[0_12px_44px_-22px_oklch(0.5_0.16_248_/_0.2)] hover:shadow-[0_16px_50px_-20px_oklch(0.5_0.16_248_/_0.3)] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.color}`}>
                <m.icon className="h-5 w-5" />
              </div>
              <Badge variant="secondary">{m.trend}</Badge>
            </div>
            <div className="mt-4 text-2xl font-bold">{m.value}</div>
            <div className="text-sm text-muted-foreground">{m.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2 glass-subtle border-white/40 shadow-[0_12px_44px_-22px_oklch(0.5_0.16_248_/_0.2)]">
          <h3 className="font-semibold">Weekly revenue</h3>
          <div className="mt-4 h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={weeklyRevenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `₹${value / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      border: "1px solid color-mix(in oklab, white 60%, oklch(0.65 0.12 244) 40%)",
                      background: "color-mix(in oklab, var(--color-surface) 90%, transparent 10%)",
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 10px 30px -10px oklch(0.4 0.08 245 / 0.2)",
                    }}
                    itemStyle={{ color: "var(--color-primary)", fontWeight: "bold" }}
                  />

                  <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full bg-primary/5 animate-pulse rounded-2xl border border-white/10" />
            )}
          </div>
        </Card>
        <Card className="p-5 glass-subtle border-white/40 shadow-[0_12px_44px_-22px_oklch(0.5_0.16_248_/_0.2)]">
          <h3 className="font-semibold">Order status</h3>
          <div className="mt-4 h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={orderStatusBreakdownData}
                    dataKey="value"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    stroke="var(--color-surface)"
                    strokeWidth={2}
                  >
                    {orderStatusBreakdownData.map((e) => (
                      <Cell key={e.name} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      border: "1px solid color-mix(in oklab, white 60%, oklch(0.65 0.12 244) 40%)",
                      background: "color-mix(in oklab, var(--color-surface) 90%, transparent 10%)",
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 10px 30px -10px oklch(0.4 0.08 245 / 0.2)",
                    }}
                    itemStyle={{ fontWeight: "bold" }}
                  />

                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full bg-primary/5 animate-pulse rounded-2xl border border-white/10" />
            )}
          </div>
        </Card>
      </div>

      <Card className="p-5 glass-subtle border-white/40 shadow-[0_12px_44px_-22px_oklch(0.5_0.16_248_/_0.2)]">
        <h3 className="mb-4 font-semibold">Recent orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2">Order</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="py-3 font-mono text-xs">{o.id}</td>
                  <td>{o.customer}</td>
                  <td className="text-muted-foreground">{o.product}</td>
                  <td className="font-semibold">₹{o.amount.toLocaleString()}</td>
                  <td>
                    <Badge variant="secondary" className="capitalize">
                      {o.status.replace("_", " ")}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
