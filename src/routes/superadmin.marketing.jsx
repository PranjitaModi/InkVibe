import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Megaphone,
  Tag,
  Mail,
  Plus,
  X,
  Check,
  Ticket,
  Send,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/superadmin/marketing")({
  component: Marketing,
});

function Marketing() {
  const [campaigns, setCampaigns] = useState([
    {
      name: "Diwali Mega Sale",
      channel: "Email + Push",
      status: "Live",
      reach: "48,200",
      ctr: "12.4%",
    },
    {
      name: "Vendor onboarding boost",
      channel: "WhatsApp",
      status: "Scheduled",
      reach: "2,100",
      ctr: "—",
    },
    {
      name: "First-order coupon",
      channel: "Web banner",
      status: "Live",
      reach: "120,000",
      ctr: "8.1%",
    },
  ]);

  const [coupons, setCoupons] = useState([
    { code: "WELCOME50", discount: "50% off (max ₹150)", uses: "2,401 / 5,000" },
    { code: "FREESHIP", discount: "Free shipping > ₹499", uses: "8,910 / ∞" },
    { code: "BIZBULK10", discount: "10% off bulk orders", uses: "412 / 1,000" },
  ]);

  // Campaign Modal States
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campName, setCampName] = useState("");
  const [campChannel, setCampChannel] = useState("Email");
  const [campSchedule, setCampSchedule] = useState("Immediate");
  const [campAudience, setCampAudience] = useState("All Shoppers");
  const [campCoupon, setCampCoupon] = useState("None");
  const [campBody, setCampBody] = useState("");

  // Coupon Modal States
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [coupCode, setCoupCode] = useState("");
  const [coupDiscount, setCoupDiscount] = useState("");
  const [coupMaxUses, setCoupMaxUses] = useState("1000");

  const handleLaunchCampaign = () => {
    if (!campName.trim()) {
      toast.error("Please enter a campaign name.");
      return;
    }

    const reachMap = {
      "All Shoppers": "52,840",
      "Gold Tier": "3,447",
      "B2B Corporate": "890",
      "Inactive Shoppers": "12,450",
    };

    const newCamp = {
      name: campName,
      channel: campChannel,
      status: campSchedule === "Immediate" ? "Live" : "Scheduled",
      reach: reachMap[campAudience] || "1,500",
      ctr: campSchedule === "Immediate" ? `${(5 + Math.random() * 10).toFixed(1)}%` : "—",
    };

    setCampaigns((prev) => [newCamp, ...prev]);
    toast.success(
      `Campaign "${campName}" successfully ${campSchedule === "Immediate" ? "launched" : "scheduled"}!`,
    );
    setCampaignModalOpen(false);

    // Reset fields
    setCampName("");
    setCampChannel("Email");
    setCampSchedule("Immediate");
    setCampAudience("All Shoppers");
    setCampCoupon("None");
    setCampBody("");
  };

  const handleCreateCoupon = () => {
    if (!coupCode.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }
    if (!coupDiscount.trim()) {
      toast.error("Please enter discount details.");
      return;
    }

    const newCoup = {
      code: coupCode.toUpperCase().replace(/\s+/g, ""),
      discount: coupDiscount,
      uses: `0 / ${coupMaxUses === "0" || !coupMaxUses ? "∞" : parseInt(coupMaxUses).toLocaleString()}`,
    };

    setCoupons((prev) => [...prev, newCoup]);
    toast.success(`Coupon code "${newCoup.code}" created successfully!`);
    setCouponModalOpen(false);

    // Reset fields
    setCoupCode("");
    setCoupDiscount("");
    setCoupMaxUses("1000");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Marketing</h2>
          <p className="text-sm text-muted-foreground">
            Campaigns, coupons & messaging across channels
          </p>
        </div>
        <Button onClick={() => setCampaignModalOpen(true)} className="rounded-xl shadow-md gap-1">
          <Plus className="h-4 w-4" /> New Campaign
        </Button>
      </div>

      {/* Active campaigns list */}
      <Card className="glass border-white/40 p-5 hover:shadow-md transition-shadow duration-200">
        <h3 className="mb-4 flex items-center gap-2 font-semibold text-lg border-b pb-3">
          <Megaphone className="h-4.5 w-4.5 text-primary" /> Active campaigns ({campaigns.length})
        </h3>
        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
          {campaigns.map((c) => (
            <div
              key={c.name}
              className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/5 p-4 border border-white/20 hover:shadow-sm transition-all duration-150"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.channel}</div>
              </div>
              <div className="text-xs text-muted-foreground">
                Reach
                <br />
                <span className="font-semibold text-foreground text-sm">{c.reach}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                CTR
                <br />
                <span className="font-semibold text-foreground text-sm">{c.ctr}</span>
              </div>
              <Badge
                className={`rounded-full px-2.5 py-0.5 border ${c.status === "Live" ? "bg-success/10 text-success border-success/20 animate-pulse" : "bg-warning/10 text-warning border-warning/20"}`}
              >
                {c.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Coupons grid */}
      <Card className="glass border-white/40 p-5 hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center justify-between border-b pb-3 mb-4">
          <h3 className="flex items-center gap-2 font-semibold text-lg">
            <Tag className="h-4.5 w-4.5 text-primary" /> Coupons ({coupons.length})
          </h3>
          <Button
            onClick={() => setCouponModalOpen(true)}
            size="sm"
            variant="outline"
            className="rounded-xl gap-1 border-primary/20 hover:bg-primary/5"
          >
            <Plus className="h-3.5 w-3.5" /> Create Coupon
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c.code}
              className="rounded-2xl bg-primary/5 p-4 border border-white/20 hover:shadow-md hover:border-primary/20 transition-all duration-200 relative overflow-hidden group"
            >
              <div className="absolute -right-3 -bottom-3 text-primary/5 group-hover:scale-110 transition-transform duration-300">
                <Ticket className="h-16 w-16" />
              </div>
              <div className="font-mono text-lg font-bold text-primary tracking-wide">{c.code}</div>
              <div className="mt-1 text-sm font-semibold">{c.discount}</div>
              <div className="mt-2.5 text-xs text-muted-foreground flex items-center gap-1.5">
                <RefreshCw className="h-3 w-3 text-primary animate-spin-slow" /> {c.uses} Redeemed
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Launch Campaign Modal */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setCampaignModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Megaphone className="h-5 w-5" />
              <h3 className="text-lg font-bold">Launch Marketing Campaign</h3>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  placeholder="E.g., Monsoon Print Bonanza"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Delivery Channel
                  </label>
                  <select
                    value={campChannel}
                    onChange={(e) => setCampChannel(e.target.value)}
                    className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {["Email", "WhatsApp", "Push Notification", "Email + Push", "Web Banner"].map(
                      (ch) => (
                        <option key={ch} value={ch} className="bg-background text-foreground">
                          {ch}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Target Segment
                  </label>
                  <select
                    value={campAudience}
                    onChange={(e) => setCampAudience(e.target.value)}
                    className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {["All Shoppers", "Gold Tier", "B2B Corporate", "Inactive Shoppers"].map(
                      (aud) => (
                        <option key={aud} value={aud} className="bg-background text-foreground">
                          {aud}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Launch Schedule
                  </label>
                  <select
                    value={campSchedule}
                    onChange={(e) => setCampSchedule(e.target.value)}
                    className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {["Immediate", "Scheduled"].map((sc) => (
                      <option key={sc} value={sc} className="bg-background text-foreground">
                        {sc}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">
                    Associate Coupon
                  </label>
                  <select
                    value={campCoupon}
                    onChange={(e) => setCampCoupon(e.target.value)}
                    className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  >
                    <option value="None" className="bg-background text-foreground font-sans">
                      None
                    </option>
                    {coupons.map((c) => (
                      <option key={c.code} value={c.code} className="bg-background text-foreground">
                        {c.code} ({c.discount.split(" ")[0]})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Campaign Copy (Body Content)
                </label>
                <textarea
                  value={campBody}
                  onChange={(e) => setCampBody(e.target.value)}
                  placeholder="Get up to 40% off on all business catalog prints today! Use coupon at checkout."
                  rows={3}
                  className="w-full p-3 rounded-xl border bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none font-medium leading-relaxed"
                />
              </div>

              {/* Verified Audience details panel */}
              <div className="flex items-start gap-2 p-3 bg-success/5 rounded-2xl border border-success/20 text-success text-xs">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>
                  Audiences compiled dynamically from platform shoppers list. Broadcast channel
                  ready.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setCampaignModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleLaunchCampaign} className="gap-1.5 rounded-xl shadow-sm">
                <Send className="h-4 w-4" />{" "}
                {campSchedule === "Immediate" ? "Launch Campaign" : "Schedule Campaign"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Coupon Modal */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setCouponModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Ticket className="h-5 w-5" />
              <h3 className="text-lg font-bold">Create Coupon Code</h3>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Coupon Code
                </label>
                <input
                  type="text"
                  value={coupCode}
                  onChange={(e) => setCoupCode(e.target.value)}
                  placeholder="E.g., MONSOON40"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono font-bold uppercase tracking-wider"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Discount Value / Description
                </label>
                <input
                  type="text"
                  value={coupDiscount}
                  onChange={(e) => setCoupDiscount(e.target.value)}
                  placeholder="E.g., 40% off on first catalog order"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Max Redemptions / Uses
                </label>
                <input
                  type="number"
                  min={0}
                  value={coupMaxUses}
                  onChange={(e) => setCoupMaxUses(e.target.value)}
                  placeholder="1000 (Set 0 for unlimited)"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                />

                <span className="text-[9px] text-muted-foreground block">
                  Set 0 or leave blank to denote unlimited coupon usage.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setCouponModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateCoupon} className="gap-1.5 rounded-xl shadow-sm">
                <Check className="h-4 w-4" /> Create Coupon
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
