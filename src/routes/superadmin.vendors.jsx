import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Building2,
  Hammer,
  Scale,
  Award,
} from "lucide-react";
import { approveVendorFn, getVendorNetworkFn, rejectVendorFn } from "@/lib/backend";
import { toast } from "sonner";

export const Route = createFileRoute("/superadmin/vendors")({
  loader: async () => await getVendorNetworkFn(),
  component: VendorNetwork,
});

function VendorNetwork() {
  const { pending: initialPending, active: initialActive } = Route.useLoaderData();
  const [pending, setPending] = useState(initialPending);
  const [activeVendors] = useState(initialActive);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const getVendorDetails = (vendor) => {
    const s = vendor.services.toLowerCase();
    if (s.includes("signage")) {
      return {
        contact: "Rajesh Patel (Operations Director)",
        capacity: "5,000 sq ft outdoor flex capacity / day",
        equipment: "Mimaki UCJV300 Latex Printer, CNC Router, Laser Cutter",
        gstin: "27AAAAA1111A1Z1",
        experience: "8 years in commercial signage & exhibition booths",
        sampleCheck: "PASSED: Color density, UV durability & high-gauge nickel grommets verified.",
      };
    }
    if (s.includes("apparel")) {
      return {
        contact: "Ananya Sengupta (Plant Head)",
        capacity: "1,200 printed units / day",
        equipment: "Brother GTX Pro Direct-to-Garment, 6-head Screen Carousel",
        gstin: "29BBBBB2222B2Z2",
        experience: "5 years in corporate custom clothing merchandise",
        sampleCheck: "PASSED: Fabric wash test completed; ink binding & thread tensile verified.",
      };
    }
    return {
      contact: "Sanjay Shah (Managing Partner)",
      capacity: "25,000 double-sided offset impressions / hr",
      equipment: "Heidelberg Speedmaster XL 75, Horizon Creasing & Folding line",
      gstin: "27CCCCC3333C3Z3",
      experience: "12 years B2B premium commercial printing",
      sampleCheck:
        "PASSED: FOGRA39 digital proof comparison check successful; trim alignment perfect.",
    };
  };

  const approve = async (id, name) => {
    await approveVendorFn({ data: { id } });
    setPending((current) => current.filter((vendor) => vendor.id !== id));
    toast.success(`Vendor "${name}" has been successfully approved & activated in network!`);
    setReviewModalOpen(false);
  };

  const reject = async (id, name) => {
    await rejectVendorFn({ data: { id } });
    setPending((current) => current.filter((vendor) => vendor.id !== id));
    toast.info(`Application for "${name}" has been rejected.`);
    setReviewModalOpen(false);
  };

  const handleReviewClick = (vendor) => {
    setSelectedVendor(vendor);
    setReviewModalOpen(true);
  };

  const filteredActive = activeVendors.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredPending = pending.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.services.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Vendor Network</h2>
          <p className="text-sm text-muted-foreground">
            Approve, monitor & manage 1,247 print partners
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            className="h-10 w-72 rounded-xl bg-white/60 pl-9 backdrop-blur focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium border-white/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="glass border-white/40 p-5">
        <h3 className="mb-4 font-semibold text-lg border-b pb-3">
          Pending approvals ({filteredPending.length})
        </h3>
        <div className="space-y-3">
          {filteredPending.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground bg-primary/5 rounded-2xl border border-dashed border-white/20">
              {searchQuery
                ? `No pending approvals found matching "${searchQuery}"`
                : "No pending approvals left."}
            </div>
          ) : (
            filteredPending.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/5 p-4 border border-white/20 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold">
                  {v.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm">{v.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {v.city} · Services: {v.services}
                  </div>
                </div>
                <span className="text-xs text-muted-foreground bg-primary/10 px-2.5 py-0.5 rounded-full font-medium">
                  Applied {v.appliedOn}
                </span>
                <div className="ml-auto flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-primary/20 hover:bg-primary/5"
                    onClick={() => handleReviewClick(v)}
                  >
                    <Eye className="mr-1 h-3.5 w-3.5 text-primary" /> Review
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-destructive border-destructive/20 hover:bg-destructive/5"
                    onClick={() => reject(v.id, v.name)}
                  >
                    <XCircle className="mr-1 h-3.5 w-3.5" /> Reject
                  </Button>
                  <Button
                    size="sm"
                    className="rounded-xl shadow-sm"
                    onClick={() => approve(v.id, v.name)}
                  >
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Approve
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="glass border-white/40 p-5">
        <h3 className="mb-4 font-semibold text-lg border-b pb-3">
          Active vendors ({filteredActive.length})
        </h3>
        <div className="space-y-2">
          {filteredActive.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground bg-primary/5 rounded-2xl border border-dashed border-white/20">
              No active vendors found matching "{searchQuery}"
            </div>
          ) : (
            filteredActive.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/5 p-4 border border-white/20 hover:bg-primary/10 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold">
                  {v.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">
                    {v.name}{" "}
                    <span className="text-xs font-normal text-muted-foreground">· {v.id}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{v.city}</div>
                </div>
                <div className="hidden text-xs text-muted-foreground md:block">
                  Orders
                  <br />
                  <span className="font-semibold text-foreground text-sm">{v.orders}</span>
                </div>
                <div className="hidden text-xs text-muted-foreground md:block">
                  Rating
                  <br />
                  <span className="font-semibold text-foreground text-sm">{v.rating} ★</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  GMV
                  <br />
                  <span className="font-semibold text-foreground text-sm">{v.gmv}</span>
                </div>
                <Badge
                  className={`rounded-full px-2.5 py-0.5 border ${v.status === "warning" ? "bg-warning/10 text-warning border-warning/20" : "bg-success/10 text-success border-success/20"}`}
                >
                  {v.status === "warning" ? "Watch" : "Healthy"}
                </Badge>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Review Onboarding Vendor Modal */}
      {reviewModalOpen && selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Building2 className="h-5 w-5" />
              <h3 className="text-lg font-bold">Review Print Vendor — {selectedVendor.id}</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  Business Name
                </span>
                <div className="font-bold text-base text-foreground mt-0.5">
                  {selectedVendor.name}
                </div>
                <span className="text-muted-foreground block mt-0.5">
                  {selectedVendor.city} · Registered Services:{" "}
                  <strong>{selectedVendor.services}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                    Operations Director
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getVendorDetails(selectedVendor).contact}
                  </span>
                </div>
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                    Daily Plant Capacity
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getVendorDetails(selectedVendor).capacity}
                  </span>
                </div>
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20 col-span-2">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Hammer className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[9px] font-bold uppercase">Manufacturing Equipment</span>
                  </div>
                  <span className="font-semibold text-xs mt-1 block">
                    {getVendorDetails(selectedVendor).equipment}
                  </span>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="p-3 bg-success/5 rounded-2xl border border-success/20 space-y-1.5 text-success">
                <div className="flex items-center gap-1.5 font-bold">
                  <Award className="h-4 w-4 text-success" />
                  <span className="text-[10px] uppercase tracking-wider">Quality Audit Report</span>
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground font-semibold">
                  {getVendorDetails(selectedVendor).sampleCheck}
                </p>
              </div>

              {/* Tax audit / regulatory */}
              <div className="p-3 bg-warning/5 rounded-2xl border border-warning/20 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-warning">
                  <Scale className="h-4 w-4 shrink-0" />
                  <span className="font-bold text-[9px] uppercase tracking-wide">
                    GSTIN Tax Registration
                  </span>
                </div>
                <span className="font-mono font-bold text-foreground text-xs">
                  {getVendorDetails(selectedVendor).gstin}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setReviewModalOpen(false)}
              >
                Close
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:bg-destructive/10 border-destructive/20 rounded-xl"
                onClick={() => reject(selectedVendor.id, selectedVendor.name)}
              >
                <XCircle className="mr-1 h-4 w-4" /> Reject Application
              </Button>
              <Button
                onClick={() => approve(selectedVendor.id, selectedVendor.name)}
                className="gap-1.5 rounded-xl"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve & Activate
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
