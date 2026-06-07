import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Eye, ShieldCheck, FileText, Settings, Award } from "lucide-react";
import { pendingVendors as seedPendingVendors } from "@/lib/data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/vendors")({
  component: AdminVendors,
});

function AdminVendors() {
  const [vendorList, setVendorList] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_pending_vendors");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return seedPendingVendors;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_pending_vendors", JSON.stringify(vendorList));
    }
  }, [vendorList]);

  const [selectedVendor, setSelectedVendor] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleViewDocs = (v) => {
    setSelectedVendor(v);
    setModalOpen(true);
  };

  const handleApprove = (v) => {
    setVendorList((prev) => prev.filter((item) => item.id !== v.id));
    toast.success(`Studio ${v.name} approved successfully! Added to active print studio network.`);
    // Sync with active vendors network in superadmin network list
    if (typeof window !== "undefined") {
      const activeNetwork = localStorage.getItem("superadmin_active_vendors");
      let currentActive = [
        {
          id: "V-101",
          name: "Inkwell Press",
          city: "Mumbai",
          orders: 412,
          rating: 4.8,
          gmv: "₹18.4L",
          status: "active",
        },
        {
          id: "V-102",
          name: "Color Republic",
          city: "Bengaluru",
          orders: 389,
          rating: 4.7,
          gmv: "₹16.1L",
          status: "active",
        },
        {
          id: "V-103",
          name: "Signcraft Studio",
          city: "Pune",
          orders: 256,
          rating: 4.5,
          gmv: "₹11.9L",
          status: "active",
        },
      ];
      if (activeNetwork) {
        try {
          currentActive = JSON.parse(activeNetwork);
        } catch (e) {
          console.error(e);
        }
      }
      if (!currentActive.some((item) => item.name === v.name)) {
        currentActive.push({
          id: `V-${100 + currentActive.length + 1}`,
          name: v.name,
          city: v.city,
          orders: 0,
          rating: 5.0,
          gmv: "₹0",
          status: "active",
        });
        localStorage.setItem("superadmin_active_vendors", JSON.stringify(currentActive));
      }
    }
    setModalOpen(false);
  };

  const handleReject = (v) => {
    setVendorList((prev) => prev.filter((item) => item.id !== v.id));
    toast.error(`Onboarding application rejected for ${v.name}.`);
    setModalOpen(false);
  };

  const getDocDetails = (id) => {
    if (id === "V-118" || id === "V-101") {
      return {
        gstin: "27AAACI1992M1Z3",
        factoryLicense: "FAC-IND-88120 (ACTIVE)",
        equipment: "Heidelberg Speedmaster Offset, HP Indigo 12000 Digital Press",
        capacity: "50,000 standard sheets per day",
        quality: "98.6% Spectrometer Hue Match (PASS)",
      };
    }
    if (id === "V-117" || id === "V-102") {
      return {
        gstin: "29AAACR2012A1Z9",
        factoryLicense: "FAC-BLR-90141 (ACTIVE)",
        equipment: "Kornit Breeze DTG Garment Printer, Roland TrueVIS VG2 Wide Format",
        capacity: "5,000 apparel units & 10,000 mugs per day",
        quality: "97.2% Gamut Coverage Test (PASS)",
      };
    }
    return {
      gstin: "27AAACS1999K1Z4",
      factoryLicense: "FAC-PUN-77180 (ACTIVE)",
      equipment: "Epson SureColor S80600 Signage, Zünd G3 Precision Cutting System",
      capacity: "25,000 sq ft wide-format display vinyl per day",
      quality: "99.1% High-Gloss Sharpness Rating (PASS)",
    };
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Studio Onboarding Queue</h2>
          <p className="text-sm text-muted-foreground">
            Verify business registrations, plant capacities, and approve print studio workspaces.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full text-xs text-primary font-semibold shadow-sm">
          <ShieldCheck className="h-4 w-4" /> SECURE REGULATORY CHECK
        </div>
      </div>

      <div className="space-y-3">
        {vendorList.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground bg-primary/5 rounded-3xl border border-dashed border-white/20">
            No pending studio approvals in queue.
          </div>
        ) : (
          vendorList.map((v) => (
            <Card
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-3 p-5 hover:shadow-md transition-shadow duration-200 border-white/40 glass"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-muted-foreground">{v.id}</span>
                  <span className="font-bold text-base text-foreground">{v.name}</span>
                </div>
                <div className="text-sm text-muted-foreground mt-0.5">
                  {v.city} • <span className="font-medium text-foreground/80">{v.services}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">Applied {v.appliedOn}</div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewDocs(v)}
                  className="rounded-xl text-xs font-bold border-primary/20 hover:bg-primary/5"
                >
                  <Eye className="mr-1.5 h-3.5 w-3.5 text-primary" /> View Documents
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReject(v)}
                  className="rounded-xl text-xs font-bold text-destructive border-destructive/20 hover:bg-destructive/5"
                >
                  <X className="mr-1.5 h-3.5 w-3.5" /> Reject
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleApprove(v)}
                  className="rounded-xl text-xs font-bold bg-primary hover:bg-primary/95 text-white"
                >
                  <Check className="mr-1.5 h-3.5 w-3.5" /> Approve
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* View Verification Documents Modal */}
      {modalOpen && selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <FileText className="h-5 w-5 animate-pulse" />
              <h3 className="text-lg font-bold">Audit Documents — {selectedVendor.name}</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  Regulatory Registration
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <Badge
                    variant="outline"
                    className="font-mono bg-success/5 text-success border-success/20 font-bold px-2 py-0.5 rounded-lg"
                  >
                    GSTIN Verified
                  </Badge>
                  <span className="font-mono font-bold text-sm text-foreground">
                    {getDocDetails(selectedVendor.id).gstin}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 p-3.5 bg-primary/5 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <Settings className="h-3.5 w-3.5" /> Industrial Plant Capacity
                </span>
                <div className="mt-1 font-semibold text-foreground">
                  Active License: {getDocDetails(selectedVendor.id).factoryLicense}
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground mt-1">
                  <strong>Equipped Printers:</strong> {getDocDetails(selectedVendor.id).equipment}
                  <br />
                  <strong>Daily Throughput Capacity:</strong>{" "}
                  {getDocDetails(selectedVendor.id).capacity}
                </p>
              </div>

              <div className="space-y-1.5 p-3.5 bg-success/5 rounded-2xl border border-success/10 text-success">
                <span className="text-[10px] font-bold uppercase flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" /> QA Print Calibration Check
                </span>
                <p className="text-[11px] leading-relaxed text-muted-foreground font-semibold">
                  Platform wash test and spectro-check validation outcome:{" "}
                  <strong>{getDocDetails(selectedVendor.id).quality}</strong>. Equipment complies
                  with InkVibe B2B offset guidelines.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setModalOpen(false)}
              >
                Close Audit
              </Button>
              <Button
                variant="outline"
                onClick={() => handleReject(selectedVendor)}
                className="rounded-xl font-bold text-destructive hover:bg-destructive/5"
              >
                Reject
              </Button>
              <Button
                onClick={() => handleApprove(selectedVendor)}
                className="gap-1.5 rounded-xl font-bold bg-primary hover:bg-primary/95 text-white"
              >
                <Check className="h-4 w-4" /> Approve & Activate
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
