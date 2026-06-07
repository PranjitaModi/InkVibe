import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payouts")({
  component: VendorPayouts,
});

const initialPayouts = [
  { vendor: "Inkwell Press", amount: 12450, requested: "Today", status: "pending" },
  { vendor: "Color Republic", amount: 28900, requested: "Yesterday", status: "pending" },
  { vendor: "Signcraft Studio", amount: 8200, requested: "2 days ago", status: "approved" },
];

function VendorPayouts() {
  const [payoutQueue, setPayoutQueue] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_payouts");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return initialPayouts;
  });

  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_payouts", JSON.stringify(payoutQueue));
    }
  }, [payoutQueue]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_complaints");
      if (saved) {
        try {
          setComplaints(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const handleApprove = (vendorName, amount, netAmount) => {
    setPayoutQueue((prev) =>
      prev.map((p) => (p.vendor === vendorName ? { ...p, status: "approved" } : p)),
    );

    // Push real-time notification to Super Admin stack
    if (typeof window !== "undefined") {
      const newNotif = {
        id: Date.now().toString(),
        title: "Payout Approved by Admin",
        body: `Admin approved payout of ₹${netAmount.toLocaleString()} for ${vendorName} (₹${(amount - netAmount).toLocaleString()} dispute fine deducted).`,
        time: "Just now",
        type: "success",
        read: false,
      };
      try {
        const existing = JSON.parse(localStorage.getItem("superadmin_notifications") || "[]");
        localStorage.setItem("superadmin_notifications", JSON.stringify([newNotif, ...existing]));
      } catch (e) {
        console.error("Failed to push superadmin notification:", e);
      }
    }

    toast.success(
      `Payout of ₹${netAmount.toLocaleString()} approved for ${vendorName} (₹${(amount - netAmount).toLocaleString()} dispute fine deducted)!`,
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Vendor Payout Queue</h2>
          <p className="text-sm text-muted-foreground">
            Approve, verify & settle vendor transactions
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-success/10 border border-success/20 px-3 py-1 rounded-full text-xs text-success font-semibold shadow-sm">
          <ShieldCheck className="h-4 w-4" /> Bank Integrated
        </div>
      </div>

      <div className="space-y-3">
        {payoutQueue.map((p) => {
          const vendorComplaints = complaints.filter((c) => c.vendor === p.vendor);
          const totalPenalty = vendorComplaints.reduce((sum, c) => sum + c.penalty, 0);
          const netAmount = Math.max(0, p.amount - totalPenalty);

          return (
            <Card
              key={p.vendor}
              className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 p-5 hover:shadow-md transition-shadow duration-200 border-white/40 glass"
            >
              {/* Left Block - Vendor details */}
              <div className="text-left flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold">
                  {p.vendor.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-sm">{p.vendor}</div>
                  <div className="text-xs text-muted-foreground">Requested {p.requested}</div>
                </div>
              </div>

              {/* Middle Block - Perfectly Centered Amount & Deductions */}
              <div className="text-center">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-0.5">
                  Requested Payout
                </span>
                <span
                  className={`font-mono block font-bold ${totalPenalty > 0 ? "text-sm text-muted-foreground line-through opacity-70" : "text-xl text-primary"}`}
                >
                  ₹{p.amount.toLocaleString()}
                </span>
                {totalPenalty > 0 && (
                  <div className="mt-1 flex flex-col items-center animate-in fade-in duration-200">
                    <span className="text-[10px] font-bold text-destructive font-mono bg-destructive/10 px-2 py-0.5 rounded-full border border-destructive/20">
                      Dispute Penalty: -₹{totalPenalty.toLocaleString()}
                    </span>
                    <span className="text-base font-bold text-primary font-mono mt-1">
                      Net Settle: ₹{netAmount.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Right Block - Align Right Actions */}
              <div className="flex items-center justify-end gap-2.5">
                <Badge
                  variant={p.status === "pending" ? "default" : "secondary"}
                  className={`capitalize rounded-full px-2.5 py-0.5 border font-semibold ${
                    p.status === "pending"
                      ? "bg-warning/10 text-warning border-warning/20"
                      : "bg-success/10 text-success border-success/20"
                  }`}
                >
                  {p.status}
                </Badge>
                {p.status === "pending" ? (
                  <Button
                    size="sm"
                    onClick={() => handleApprove(p.vendor, p.amount, netAmount)}
                    className="rounded-xl shadow-sm px-4 bg-primary hover:bg-primary/95 text-xs font-bold"
                  >
                    Approve Payout
                  </Button>
                ) : (
                  <div className="h-9 px-4 flex items-center justify-center text-xs text-success font-bold gap-1 animate-in fade-in duration-200">
                    <Check className="h-4 w-4" /> Settled
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
