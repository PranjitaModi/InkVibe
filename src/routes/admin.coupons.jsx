import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Tag, Percent, IndianRupee, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/coupons")({
  component: AdminCoupons,
});

const initialCoupons = [
  {
    code: "FIRST10",
    type: "10% off",
    val: 10,
    discountUnit: "percent",
    min: 500,
    used: 1840,
    limit: 5000,
    status: "active",
  },
  {
    code: "FLAT200",
    type: "₹200 off",
    val: 200,
    discountUnit: "flat",
    min: 1500,
    used: 620,
    limit: 2000,
    status: "active",
  },
  {
    code: "DIWALI25",
    type: "25% off",
    val: 25,
    discountUnit: "percent",
    min: 999,
    used: 4980,
    limit: 5000,
    status: "expired",
  },
];

function AdminCoupons() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [coupons, setCoupons] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_coupons_list");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return initialCoupons;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_coupons_list", JSON.stringify(coupons));
    }
  }, [coupons]);

  const [modalOpen, setModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newUnit, setNewUnit] = useState("percent");
  const [newMin, setNewMin] = useState("");
  const [newLimit, setNewLimit] = useState("");

  const handleCreateCoupon = () => {
    const codeClean = newCode.trim().toUpperCase();
    const valNum = parseInt(newValue);
    const minNum = parseInt(newMin) || 0;
    const limitNum = parseInt(newLimit) || 1000;

    if (!codeClean || !/^[A-Z0-9]+$/.test(codeClean)) {
      toast.error("Please enter an uppercase alphanumeric coupon code.");
      return;
    }
    if (isNaN(valNum) || valNum <= 0) {
      toast.error("Please enter a valid positive discount value.");
      return;
    }
    if (newUnit === "percent" && valNum > 100) {
      toast.error("Percentage discount cannot exceed 100%.");
      return;
    }
    if (minNum < 0 || limitNum <= 0) {
      toast.error("Please enter valid non-negative amounts for minimum buy and limits.");
      return;
    }
    if (coupons.some((c) => c.code === codeClean)) {
      toast.error(`Coupon code ${codeClean} already exists.`);
      return;
    }

    const typeStr = newUnit === "percent" ? `${valNum}% off` : `₹${valNum.toLocaleString()} off`;

    const newCoupon = {
      code: codeClean,
      type: typeStr,
      val: valNum,
      discountUnit: newUnit,
      min: minNum,
      used: 0,
      limit: limitNum,
      status: "active",
    };

    setCoupons((prev) => [newCoupon, ...prev]);
    toast.success(`Coupon ${codeClean} successfully created!`);
    setModalOpen(false);

    // Reset Form
    setNewCode("");
    setNewValue("");
    setNewUnit("percent");
    setNewMin("");
    setNewLimit("");
  };

  const handleToggleStatus = (code) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.code === code ? { ...c, status: c.status === "active" ? "expired" : "active" } : c,
      ),
    );
    toast.success(`Status updated for coupon ${code}.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Checkout Coupons Registry</h2>
          <p className="text-sm text-muted-foreground">
            Manage platform checkout incentives, min caps, and usage limits.
          </p>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          className="rounded-xl font-bold bg-primary hover:bg-primary/95 text-white flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="h-4.5 w-4.5" /> New Coupon
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {!mounted ? (
          <div className="h-44 w-full bg-primary/5 animate-pulse rounded-2xl border" />
        ) : (
          coupons.map((c) => (
            <Card
              key={c.code}
              className="p-5 hover:shadow-md transition-shadow duration-200 border-white/40 glass flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-primary/10 px-3 py-1 font-mono font-bold text-primary border border-primary/20">
                    {c.code}
                  </div>
                  <button
                    onClick={() => handleToggleStatus(c.code)}
                    className="cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                    title={`Click to ${c.status === "active" ? "expire" : "activate"}`}
                  >
                    <Badge
                      variant={c.status === "active" ? "secondary" : "default"}
                      className={`capitalize rounded-full font-semibold px-2.5 py-0.5 border ${c.status === "active" ? "bg-success/10 text-success border-success/20" : "bg-muted/10 text-muted-foreground border-white/10"}`}
                    >
                      {c.status}
                    </Badge>
                  </button>
                </div>
                <div className="mt-4 text-xl font-bold text-foreground">{c.type}</div>
                <div className="text-xs text-muted-foreground mt-0.5 font-medium">
                  Min order requirement: ₹{c.min.toLocaleString()}
                </div>
              </div>

              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted border border-white/5">
                  <div
                    className={`h-full ${c.status === "active" ? "bg-primary" : "bg-muted-foreground opacity-55"}`}
                    style={{ width: `${Math.min(100, (c.used / c.limit) * 100)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] font-mono font-bold text-muted-foreground">
                  <span>{c.used.toLocaleString()} used</span>
                  <span>{c.limit.toLocaleString()} limit</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create New Coupon Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Tag className="h-5 w-5 animate-pulse" />
              <h3 className="text-lg font-bold">Create Platform Coupon</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Coupon Code
                </label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="e.g. MONSOON25"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Type
                  </label>
                  <div className="flex rounded-xl overflow-hidden border border-white/20 h-10">
                    <button
                      type="button"
                      onClick={() => setNewUnit("percent")}
                      className={`flex-1 flex items-center justify-center text-xs font-bold transition-all duration-150 ${newUnit === "percent" ? "bg-primary text-white" : "bg-background hover:bg-primary/5"}`}
                    >
                      <Percent className="h-3.5 w-3.5 mr-1" /> Percent
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewUnit("flat")}
                      className={`flex-1 flex items-center justify-center text-xs font-bold transition-all duration-150 ${newUnit === "flat" ? "bg-primary text-white" : "bg-background hover:bg-primary/5"}`}
                    >
                      <IndianRupee className="h-3.5 w-3.5 mr-0.5" /> Flat
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Discount Value
                  </label>
                  <input
                    type="number"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder={newUnit === "percent" ? "e.g. 15" : "e.g. 250"}
                    className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    value={newMin}
                    onChange={(e) => setNewMin(e.target.value)}
                    placeholder="e.g. 499"
                    className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Max Uses Limit
                  </label>
                  <input
                    type="number"
                    value={newLimit}
                    onChange={(e) => setNewLimit(e.target.value)}
                    placeholder="e.g. 5000"
                    className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-2xl border border-white/10 text-muted-foreground text-[10px]">
                <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-primary mt-0.5" />
                <span>
                  Newly created coupons are instantly indexed and made active for B2C storefront
                  checkout sessions.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateCoupon}
                className="gap-1.5 rounded-xl font-bold bg-primary hover:bg-primary/95 text-white shadow-sm"
              >
                <Plus className="h-4 w-4" /> Create Coupon
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
