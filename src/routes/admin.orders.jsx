import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, RefreshCw, AlertCircle } from "lucide-react";
import { vendorOrders as seedOrders } from "@/lib/data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

const vendorsList = [
  "Inkwell Press",
  "Color Republic",
  "Signcraft Studio",
  "PrintHub Co",
  "Apparel Forge",
];

function AdminOrders() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [orders, setOrders] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_orders_queue");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    // Seed vendors as realistic mix initially
    return seedOrders.map((o, idx) => ({
      ...o,
      vendor: vendorsList[idx % vendorsList.length],
    }));
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_orders_queue", JSON.stringify(orders));
    }
  }, [orders]);

  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleReassignClick = (o) => {
    setSelectedOrder(o);
    setReassignModalOpen(true);
  };

  const handleReassignSubmit = (vendorName) => {
    if (!selectedOrder) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === selectedOrder.id ? { ...o, vendor: vendorName } : o)),
    );
    toast.success(`Order ${selectedOrder.id} successfully reassigned to ${vendorName}!`);
    setReassignModalOpen(false);
  };

  const getStatusBadgeStyles = (status) => {
    if (status === "new") return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    if (status === "accepted") return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
    if (status === "in_production") return "bg-warning/10 text-warning border-warning/20";
    if (status === "quality_check") return "bg-success/10 text-success border-success/20";
    if (status === "dispatched") return "bg-purple-500/10 text-purple-500 border-purple-500/20";
    if (status === "completed") return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Platform Orders Registry</h2>
          <p className="text-sm text-muted-foreground">
            Monitor B2C storefront order flows and moderate vendor fulfillment SLAs.
          </p>
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-white/40 glass">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-4">Order</th>
                <th className="px-3 py-4">Customer</th>
                <th className="px-3 py-4">Fulfillment Vendor</th>
                <th className="px-3 py-4">Amount</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {!mounted ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <div className="h-6 w-full bg-primary/5 animate-pulse rounded-lg" />
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-t border-white/10 hover:bg-primary/5 transition-colors duration-150"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-bold text-foreground">
                      {o.id}
                    </td>
                    <td className="px-3 py-4 font-medium text-foreground">{o.customer}</td>
                    <td className="px-3 py-4 text-muted-foreground">
                      <span className="font-semibold text-foreground/80">
                        {o.vendor || "Inkwell Press"}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-bold text-foreground font-mono">
                      ₹{o.amount.toLocaleString()}
                    </td>
                    <td className="px-3 py-4">
                      <Badge
                        className={`capitalize rounded-full px-2.5 py-0.5 border font-semibold ${getStatusBadgeStyles(o.status)}`}
                      >
                        {o.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReassignClick(o)}
                        className="rounded-xl text-xs font-bold border-primary/20 hover:bg-primary/5"
                      >
                        <RefreshCw className="mr-1.5 h-3 w-3 text-primary animate-spin-slow" />{" "}
                        Reassign
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Reassign Vendor Modal */}
      {reassignModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setReassignModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <RefreshCw className="h-5 w-5 animate-spin-slow" />
              <h3 className="text-lg font-bold">Reassign Vendor — {selectedOrder.id}</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  Fulfillment Details
                </span>
                <div className="font-semibold text-sm text-foreground mt-0.5">
                  {selectedOrder.product || "Business Essentials printing load"}
                </div>
                <span className="text-muted-foreground block mt-0.5">
                  Current Vendor: <strong>{selectedOrder.vendor || "Inkwell Press"}</strong>
                </span>
              </div>

              {/* Vendor Selector Grid */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Select New Fulfill Partner
                </label>
                <div className="flex flex-col gap-1.5">
                  {vendorsList.map((v) => (
                    <button
                      key={v}
                      type="button"
                      disabled={v === selectedOrder.vendor}
                      onClick={() => handleReassignSubmit(v)}
                      className={`text-left text-xs p-3 rounded-2xl border transition-all duration-150 ${
                        v === selectedOrder.vendor
                          ? "bg-muted/40 text-muted-foreground border-white/5 opacity-55 cursor-not-allowed"
                          : "bg-primary/5 hover:bg-primary/10 border-white/10 text-foreground font-semibold hover:border-primary/20"
                      }`}
                    >
                      {v} {v === selectedOrder.vendor ? " (Active)" : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-warning/5 rounded-2xl border border-warning/10 text-warning text-[10px]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Reassigning changes the active printing queue instantly. The new vendor receives
                  production specifications immediately.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setReassignModalOpen(false)}
              >
                Cancel Reassign
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
