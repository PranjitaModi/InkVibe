import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { vendorOrders } from "@/lib/data";

export const Route = createFileRoute("/superadmin/orders")({
  component: AllOrders,
});

const statusColor = {
  new: "bg-primary/15 text-primary border-primary/30",
  accepted: "bg-sky-100 text-sky-700 border-sky-200",
  in_production: "bg-warning/15 text-warning border-warning/30",
  quality_check: "bg-purple-100 text-purple-700 border-purple-200",
  dispatched: "bg-indigo-100 text-indigo-700 border-indigo-200",
  completed: "bg-success/15 text-success border-success/30",
};

function AllOrders() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Orders</h2>
        <p className="text-sm text-muted-foreground">
          All orders across the marketplace · live feed
        </p>
      </div>

      <Card className="glass border-white/40 p-5">
        <div className="space-y-2">
          {vendorOrders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center gap-3 rounded-xl bg-primary/6 p-3 hover:bg-primary/12 transition-base"
            >
              <div className="font-mono text-xs font-semibold text-primary">{o.id}</div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{o.product}</div>
                <div className="text-xs text-muted-foreground">
                  {o.customer} · {o.date}
                </div>
              </div>
              <div className="text-sm font-semibold">₹{o.amount.toLocaleString()}</div>
              <Badge className={`rounded-full border ${statusColor[o.status]}`}>
                {o.status.replace("_", " ")}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
