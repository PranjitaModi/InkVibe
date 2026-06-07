import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { MapPin, Globe, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/vendor/settings")({
  component: VendorSettings,
});

function VendorSettings() {
  const [businessName, setBusinessName] = useState("Inkwell Press");
  const [email, setEmail] = useState("ops@inkwell.in");
  const [phone, setPhone] = useState("+91 98765 43210");

  const [panIndia, setPanIndia] = useState(false);
  const [pincodes, setPincodes] = useState("400001, 400002, 400003, 400052, 400099");

  const [hours, setHours] = useState({
    Monday: { start: "09:00", end: "19:00", active: true },
    Tuesday: { start: "09:00", end: "19:00", active: true },
    Wednesday: { start: "09:00", end: "19:00", active: true },
    Thursday: { start: "09:00", end: "19:00", active: true },
    Friday: { start: "09:00", end: "19:00", active: true },
    Saturday: { start: "09:00", end: "19:00", active: true },
    Sunday: { start: "09:00", end: "19:00", active: false },
  });

  const handleApplyMondayToAll = () => {
    const mondayHours = hours["Monday"];
    if (!mondayHours) return;
    setHours((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((day) => {
        if (day !== "Monday") {
          updated[day] = {
            ...updated[day],
            start: mondayHours.start,
            end: mondayHours.end,
          };
        }
      });
      return updated;
    });
    toast.success("Applied Monday's working hours to all other days!");
  };

  const handleSave = () => {
    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // Validate phone
    if (!/^\+?[0-9\s-]{10,15}$/.test(phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    // Validate pincodes if PAN India is disabled
    if (!panIndia) {
      const list = pincodes.split(",").map((p) => p.trim());
      const filteredList = list.filter(Boolean);
      if (filteredList.length === 0) {
        toast.error("Please enter at least one service pincode or enable PAN India Delivery.");
        return;
      }

      const invalid = filteredList.filter((p) => !/^\d{6}$/.test(p));
      if (invalid.length > 0) {
        toast.error(
          `Invalid pincode format: "${invalid.join(", ")}". Pincodes must be exactly 6 digits.`,
        );
        return;
      }
    }

    // Validate all active hours
    const timeRegex = /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
    for (const [day, h] of Object.entries(hours)) {
      if (h.active) {
        if (!timeRegex.test(h.start) || !timeRegex.test(h.end)) {
          toast.error(
            `Invalid time format for ${day}. Please use 24-hour format like HH:MM (e.g., 09:00).`,
          );
          return;
        }
        const [startH, startM] = h.start.split(":").map(Number);
        const [endH, endM] = h.end.split(":").map(Number);
        if (startH > endH || (startH === endH && startM >= endM)) {
          toast.error(`End time must be after start time for ${day}.`);
          return;
        }
      }
    }

    toast.success("Settings and shipping configurations saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Settings</h2>
        <BadgeSecurity />
      </div>

      {/* Business Profile */}
      <Card className="p-6 hover:shadow-md transition-shadow duration-200">
        <h3 className="font-semibold text-lg border-b pb-3 mb-4">Business Profile</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Business Name
            </label>
            <input
              type="text"
              className="h-11 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Email Address
            </label>
            <input
              type="email"
              className="h-11 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Contact Phone
            </label>
            <input
              type="text"
              className="h-11 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Service Pincodes & PAN India */}
      <Card className="p-6 hover:shadow-md transition-shadow duration-200">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
          <div>
            <h3 className="font-semibold text-lg">Service Pincodes</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Specify pin codes you deliver to or enable national service.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-primary/5 rounded-2xl px-4 py-2 border border-primary/20">
            <Globe className={`h-4.5 w-4.5 text-primary ${panIndia ? "animate-spin-slow" : ""}`} />
            <span className="text-xs font-bold text-primary uppercase tracking-wide">
              PAN India delivery
            </span>
            <Switch checked={panIndia} onCheckedChange={setPanIndia} />
          </div>
        </div>

        {panIndia ? (
          <div className="p-4 bg-success/5 rounded-2xl border border-success/20 space-y-2 animate-in slide-in-from-top-1 duration-200">
            <div className="flex items-center gap-2 text-success font-bold text-sm">
              <ShieldCheck className="h-5 w-5" />
              <span>PAN India Coverage Active</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your catalog is visible to all buyers nationwide. Deliveries will be auto-processed
              via express courier partnerships (Blue Dart, Delhivery, DTDC, DHL, FedEx) with custom
              weight-slab rates.
            </p>
          </div>
        ) : (
          <div className="space-y-3 animate-in slide-in-from-bottom-1 duration-200">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase block">
                Serving Pincodes
              </label>
              <textarea
                className="w-full rounded-xl border bg-background p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono leading-relaxed"
                rows={3}
                value={pincodes}
                onChange={(e) => setPincodes(e.target.value)}
                placeholder="E.g., 400001, 400002, 110001, 560001"
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-warning/5 rounded-xl border border-warning/20 text-xs">
              <div className="flex items-center gap-2 text-warning font-semibold">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Pincode Validation</span>
              </div>
              <span className="font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                {
                  pincodes
                    .split(",")
                    .filter((p) => p.trim().length === 6 && /^\d{6}$/.test(p.trim())).length
                }{" "}
                Active Codes
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Working Hours divided by individual day */}
      <Card className="p-6 hover:shadow-md transition-shadow duration-200">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
          <div>
            <h3 className="font-semibold text-lg">Working Hours</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Define your operating hours for each day of the week.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplyMondayToAll}
            className="text-xs font-bold text-primary border border-primary/20 hover:bg-primary/5 rounded-xl gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Apply Monday's hours to all days
          </Button>
        </div>
        <div className="space-y-3">
          {Object.entries(hours).map(([d, h]) => (
            <div
              key={d}
              className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-muted/50 transition-colors duration-150 border border-transparent hover:border-white/10"
            >
              <span className="text-sm font-semibold">{d}</span>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  maxLength={5}
                  placeholder="09:00"
                  className="h-9 w-20 rounded-xl border bg-background px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-40 font-mono"
                  value={h.start}
                  disabled={!h.active}
                  onChange={(e) =>
                    setHours((prev) => ({ ...prev, [d]: { ...prev[d], start: e.target.value } }))
                  }
                />

                <span className="text-muted-foreground font-bold text-xs">to</span>
                <input
                  type="text"
                  maxLength={5}
                  placeholder="19:00"
                  className="h-9 w-20 rounded-xl border bg-background px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-40 font-mono"
                  value={h.end}
                  disabled={!h.active}
                  onChange={(e) =>
                    setHours((prev) => ({ ...prev, [d]: { ...prev[d], end: e.target.value } }))
                  }
                />

                <Switch
                  checked={h.active}
                  onCheckedChange={(checked) =>
                    setHours((prev) => ({ ...prev, [d]: { ...prev[d], active: checked } }))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex justify-end gap-2 pt-2">
        <Button size="lg" onClick={handleSave} className="px-8 rounded-xl font-bold shadow-md">
          Save changes
        </Button>
      </div>
    </div>
  );
}

function BadgeSecurity() {
  return (
    <div className="inline-flex items-center gap-1.5 bg-success/10 border border-success/20 px-3 py-1 rounded-full text-xs text-success font-semibold shadow-sm">
      <ShieldCheck className="h-4 w-4" /> Secure Channel
    </div>
  );
}
