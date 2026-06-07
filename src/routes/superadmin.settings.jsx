import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { getPlatformSettingsFn, savePlatformSettingsFn } from "@/lib/backend";
import { toast } from "sonner";

export const Route = createFileRoute("/superadmin/settings")({
  loader: async () => await getPlatformSettingsFn(),
  component: PlatformSettings,
});

function PlatformSettings() {
  const initial = Route.useLoaderData();
  const [commissionPercent, setCommissionPercent] = useState(String(initial.commissionPercent));
  const [minimumPayout, setMinimumPayout] = useState(String(initial.minimumPayout));
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    String(initial.freeShippingThreshold),
  );
  const [sameDayDelivery, setSameDayDelivery] = useState(initial.flags.sameDayDelivery);
  const [aiDesignAssistant, setAiDesignAssistant] = useState(initial.flags.aiDesignAssistant);
  const [vendorSelfOnboarding, setVendorSelfOnboarding] = useState(
    initial.flags.vendorSelfOnboarding,
  );
  const [internationalShipping, setInternationalShipping] = useState(
    initial.flags.internationalShipping,
  );
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Platform Settings</h2>
        <p className="text-sm text-muted-foreground">
          Global configuration, fees and feature flags
        </p>
      </div>

      <Card className="glass border-white/40 p-5">
        <h3 className="mb-4 font-semibold">Marketplace economics</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Default commission %</Label>
            <Input
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(e.target.value)}
              className="h-11 rounded-xl bg-white/60 backdrop-blur"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Minimum payout (₹)</Label>
            <Input
              value={minimumPayout}
              onChange={(e) => setMinimumPayout(e.target.value)}
              className="h-11 rounded-xl bg-white/60 backdrop-blur"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Free shipping threshold (₹)</Label>
            <Input
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="h-11 rounded-xl bg-white/60 backdrop-blur"
            />
          </div>
        </div>
      </Card>

      <Card className="glass border-white/40 p-5">
        <h3 className="mb-4 font-semibold">Feature flags</h3>
        <div className="space-y-3">
          {[
            { label: "Same-day delivery (metros)", on: sameDayDelivery, set: setSameDayDelivery },
            { label: "AI design assistant beta", on: aiDesignAssistant, set: setAiDesignAssistant },
            {
              label: "Vendor self-onboarding",
              on: vendorSelfOnboarding,
              set: setVendorSelfOnboarding,
            },
            {
              label: "International shipping",
              on: internationalShipping,
              set: setInternationalShipping,
            },
          ].map((f) => (
            <div
              key={f.label}
              className="flex items-center justify-between rounded-xl bg-primary/6 p-3"
            >
              <span className="text-sm font-medium">{f.label}</span>
              <Switch checked={f.on} onCheckedChange={f.set} />
            </div>
          ))}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          className="rounded-xl font-bold shadow-sm"
          disabled={saving}
          onClick={async () => {
            const commission = parseFloat(commissionPercent);
            const payout = parseFloat(minimumPayout);
            const threshold = parseFloat(freeShippingThreshold);

            if (isNaN(commission) || commission < 0 || commission > 100) {
              toast.error("Please enter a valid commission percent between 0% and 100%.");
              return;
            }
            if (isNaN(payout) || payout < 0) {
              toast.error("Please enter a valid minimum payout amount (₹).");
              return;
            }
            if (isNaN(threshold) || threshold < 0) {
              toast.error("Please enter a valid free shipping threshold (₹).");
              return;
            }

            setSaving(true);
            try {
              const result = await savePlatformSettingsFn({
                data: {
                  commissionPercent: commission,
                  minimumPayout: payout,
                  freeShippingThreshold: threshold,
                  sameDayDelivery,
                  aiDesignAssistant,
                  vendorSelfOnboarding,
                  internationalShipping,
                },
              });
              toast.success("Platform settings successfully updated!");
              setSaved(`Saved commission ${result.commissionPercent}% and payout settings.`);
            } catch (err) {
              console.error(err);
              toast.error("Failed to update platform settings.");
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
      {saved && (
        <p className="text-xs font-semibold text-success bg-success/5 border border-success/20 px-3.5 py-1.5 rounded-xl inline-block mt-2 animate-in fade-in duration-150">
          ✓ {saved}
        </p>
      )}
    </div>
  );
}
