import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, AlertTriangle, Eye, ShieldAlert, Check, Scale } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/superadmin/complaints")({
  component: SuperAdminComplaints,
});

const initialComplaints = [
  {
    id: "C-220",
    vendor: "Inkwell Press",
    customer: "Vikram S.",
    issue: "Color mismatch",
    penalty: 0,
    status: "open",
  },
  {
    id: "C-219",
    vendor: "Color Republic",
    customer: "Neha P.",
    issue: "Late delivery",
    penalty: 200,
    status: "resolved",
  },
  {
    id: "C-217",
    vendor: "Signcraft Studio",
    customer: "Sanjay K.",
    issue: "Wrong quantity",
    penalty: 500,
    status: "escalated",
  },
];

function SuperAdminComplaints() {
  const [complaints, setComplaints] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_complaints");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return initialComplaints;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_complaints", JSON.stringify(complaints));
    }
  }, [complaints]);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [penaltyModalOpen, setPenaltyModalOpen] = useState(false);
  const [penaltyVal, setPenaltyVal] = useState("250");
  const [customPenalty, setCustomPenalty] = useState("");
  const [penaltyReason, setPenaltyReason] = useState("Quality verification failure");

  const getComplaintMeta = (id) => {
    if (id === "C-220") {
      return {
        description:
          "Customer Vikram S. reported a color mismatched layout. The charcoal slate gray background was printed with a distinct blue hue delta (delta E = 4.8), rendering the corporate branding incorrect.",
        evidence:
          "Visual delta spectrum spectrophotometer check failed. Out of standard FOGRA39 tolerance bounds.",
        actionProposed:
          "QA recommends applying a quality penalty and requiring a standard double-sided reprint.",
        timeline: "Yesterday, 4:20 PM - Ticket opened by Vikram S.",
      };
    }
    if (id === "C-219") {
      return {
        description:
          "Express 2-day delivery was selected, but shipment reached customer Neha P. three days late. Delay occurred at Pune transit packaging and sorting hubs.",
        evidence:
          "Courier DTDC track logs confirmed package sat at Pune sorting center for over 48 hours.",
        actionProposed:
          "Standard SLA delay penalty applied (₹200). Ticket marked resolved after package received.",
        timeline: "3 days ago - Ticket raised; resolved yesterday after delivery.",
      };
    }
    return {
      description:
        "Menus x100 were ordered but only 80 units were delivered in package. Customer Sanjay K. uploaded photo evidence showing empty folder slots.",
      evidence:
        "Weight verification on dispatch scales read 1.8kg instead of the expected 2.25kg standard load.",
      actionProposed:
        "Under-shipment packaging error SLA penalty applied (₹500). Refund balance issued to customer wallet.",
      timeline: "5 days ago - Raised by Sanjay K. Escalated to administrator review.",
    };
  };

  const handleViewDetails = (c) => {
    setSelectedComplaint(c);
    setDetailsModalOpen(true);
  };

  const handleApplyPenaltyClick = (c) => {
    setSelectedComplaint(c);
    setPenaltyVal(c.penalty > 0 ? c.penalty.toString() : "250");
    setCustomPenalty(
      c.penalty > 0 && !["100", "250", "500", "1000"].includes(c.penalty.toString())
        ? c.penalty.toString()
        : "",
    );
    setPenaltyReason(
      c.issue === "Late delivery" ? "SLA delay breach" : "Quality verification failure",
    );
    setPenaltyModalOpen(true);
  };

  const handleApplyPenaltySubmit = () => {
    if (!selectedComplaint) return;
    let parsedPenalty = 0;
    if (penaltyVal === "custom") {
      parsedPenalty = parseInt(customPenalty) || 0;
      if (parsedPenalty < 0) {
        toast.error("Penalty amount cannot be negative.");
        return;
      }
    } else {
      parsedPenalty = parseInt(penaltyVal) || 0;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === selectedComplaint.id
          ? {
              ...c,
              penalty: parsedPenalty,
              status: parsedPenalty > 0 && c.status === "open" ? "escalated" : c.status,
            }
          : c,
      ),
    );

    // Push notification to Admin
    if (typeof window !== "undefined") {
      const newNotif = {
        id: Date.now().toString(),
        title: "Super Admin Overrode Penalty",
        body: `Super Admin overrode penalty to ₹${parsedPenalty.toLocaleString()} for ${selectedComplaint.vendor} on complaint ${selectedComplaint.id}.`,
        time: "Just now",
        type: "warning",
        read: false,
      };
      try {
        const existing = JSON.parse(localStorage.getItem("admin_notifications") || "[]");
        localStorage.setItem("admin_notifications", JSON.stringify([newNotif, ...existing]));
      } catch (err) {
        console.error("Failed to push admin notification:", err);
      }
    }

    toast.success(
      `Super Admin: Penalty of ₹${parsedPenalty.toLocaleString()} applied successfully!`,
    );
    setPenaltyModalOpen(false);
  };

  const handleStatusChange = (id, nextStatus) => {
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)));

    // Push notification to Admin
    if (typeof window !== "undefined") {
      const newNotif = {
        id: Date.now().toString(),
        title: "Super Admin Forced Ticket Status",
        body: `Super Admin forced status of ticket ${id} to ${nextStatus.toUpperCase()}.`,
        time: "Just now",
        type: "info",
        read: false,
      };
      try {
        const existing = JSON.parse(localStorage.getItem("admin_notifications") || "[]");
        localStorage.setItem("admin_notifications", JSON.stringify([newNotif, ...existing]));
      } catch (err) {
        console.error("Failed to push admin notification:", err);
      }
    }

    toast.info(`Super Admin: Dispute status forced to ${nextStatus.toUpperCase()}!`);
  };

  const getStatusBadgeStyles = (status) => {
    if (status === "open") return "bg-primary/10 text-primary border-primary/20";
    if (status === "resolved") return "bg-success/10 text-success border-success/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dispute Overrides</h2>
          <p className="text-sm text-muted-foreground">
            Super Admin Access: Review visual evidence, adjust ledger penalties, and override
            dispute statuses.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full text-xs text-primary font-semibold shadow-sm animate-pulse">
          <ShieldAlert className="h-4 w-4" /> Super Admin Control
        </div>
      </div>

      <div className="space-y-3">
        {complaints.map((c) => (
          <Card
            key={c.id}
            className="p-5 hover:shadow-md transition-shadow duration-200 border-white/40 glass text-left relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-primary/20" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-muted-foreground">{c.id}</span>
                  <Badge
                    className={`capitalize rounded-full px-2.5 py-0.5 border font-semibold ${getStatusBadgeStyles(c.status)}`}
                  >
                    {c.status}
                  </Badge>
                </div>
                <div className="font-bold text-base text-foreground mt-0.5">{c.issue}</div>
                <div className="text-xs text-muted-foreground">
                  Vendor: <span className="font-semibold">{c.vendor}</span> • Customer:{" "}
                  <span className="font-semibold">{c.customer}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">
                  Penalty applied
                </div>
                <div className="text-xl font-bold text-destructive font-mono mt-0.5">
                  ₹{c.penalty.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Super Admin Status Force Selectors */}
            <div className="mt-4 p-3 bg-primary/5 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Super Admin Override Status:
              </span>
              <div className="flex gap-1.5">
                {["open", "resolved", "escalated"].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(c.id, st)}
                    className={`px-3 py-1 text-[10px] font-bold uppercase rounded-lg border transition-all duration-200 ${
                      c.status === st
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background hover:bg-primary/10 border-white/10"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleViewDetails(c)}
                className="rounded-xl border-primary/20 hover:bg-primary/5 text-xs font-bold"
              >
                <Eye className="mr-1.5 h-3.5 w-3.5 text-primary" /> Inspect Evidence
              </Button>
              <Button
                size="sm"
                onClick={() => handleApplyPenaltyClick(c)}
                className="rounded-xl text-xs font-bold shadow-sm bg-primary text-primary-foreground"
              >
                <Scale className="mr-1.5 h-3.5 w-3.5" /> Override Penalty
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* View Details Modal */}
      {detailsModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setDetailsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-lg font-bold">
                Inspect Escalated Dispute — {selectedComplaint.id}
              </h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  Incident Details
                </span>
                <div className="font-bold text-base text-foreground mt-0.5">
                  {selectedComplaint.issue}
                </div>
                <span className="text-muted-foreground block mt-0.5">
                  Vendor partner: <strong>{selectedComplaint.vendor}</strong> • Shopper:{" "}
                  <strong>{selectedComplaint.customer}</strong>
                </span>
                <span className="text-[10px] text-muted-foreground block mt-1 italic">
                  {getComplaintMeta(selectedComplaint.id).timeline}
                </span>
              </div>

              <div className="space-y-1.5 p-3.5 bg-primary/5 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                  Problem Description
                </span>
                <p className="text-[11px] leading-relaxed text-muted-foreground font-medium">
                  {getComplaintMeta(selectedComplaint.id).description}
                </p>
              </div>

              <div className="space-y-1.5 p-3.5 bg-warning/5 rounded-2xl border border-warning/10 text-warning">
                <span className="text-[10px] font-bold uppercase block">
                  QA Technical Audit Check
                </span>
                <p className="text-[11px] leading-relaxed text-muted-foreground font-semibold">
                  {getComplaintMeta(selectedComplaint.id).evidence}
                </p>
              </div>

              {/* Dynamic Evidence Visual Widgets */}
              {selectedComplaint.id === "C-220" && (
                <div className="space-y-2 p-3 bg-[#185FA5]/5 rounded-2xl border border-[#185FA5]/20 animate-in fade-in duration-200">
                  <span className="text-[10px] font-bold text-primary uppercase block">
                    Spectrophotometer Delta-E Check
                  </span>
                  <img
                    src="/color_mismatch_proof.png"
                    alt="Color Mismatch Evidence"
                    className="rounded-xl border border-white/20 h-44 w-full object-cover shadow-sm mb-2"
                  />
                  <div className="flex items-stretch h-24 rounded-xl overflow-hidden border border-white/20">
                    <div className="flex-1 bg-[#185FA5] flex flex-col items-center justify-center p-2 text-white text-[10px]">
                      <span className="font-bold">Target Brand Color</span>
                      <span className="font-mono mt-1 text-[9px] bg-black/35 px-1.5 py-0.5 rounded">
                        #185FA5
                      </span>
                      <span className="text-[8px] opacity-80 mt-0.5">Charcoal Slate Blue</span>
                    </div>
                    <div className="w-12 bg-background flex flex-col items-center justify-center text-[10px] font-mono font-bold border-x border-white/20">
                      <span className="text-destructive">ΔE</span>
                      <span className="text-sm text-destructive mt-0.5">4.8</span>
                    </div>
                    <div className="flex-1 bg-[#4A3B75] flex flex-col items-center justify-center p-2 text-white text-[10px]">
                      <span className="font-bold">Printed Output</span>
                      <span className="font-mono mt-1 text-[9px] bg-black/35 px-1.5 py-0.5 rounded">
                        #4A3B75
                      </span>
                      <span className="text-[8px] opacity-80 mt-0.5">Observed Blue-Purple</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-muted-foreground flex justify-between">
                    <span>Standard tolerance: ΔE &lt; 2.0</span>
                    <span className="text-destructive font-bold">OUT OF BOUNDS (+140%)</span>
                  </div>
                </div>
              )}

              {selectedComplaint.id === "C-219" && (
                <div className="space-y-3 p-3 bg-warning/5 rounded-2xl border border-warning/20 animate-in fade-in duration-200">
                  <span className="text-[10px] font-bold text-warning uppercase block">
                    DTDC SLA Transit Timeline
                  </span>
                  <img
                    src="/transit_delay_proof.png"
                    alt="Transit Delay Evidence"
                    className="rounded-xl border border-white/20 h-44 w-full object-cover shadow-sm mb-2"
                  />
                  <div className="space-y-3 relative pl-4 border-l border-white/20 text-[10px] font-medium text-muted-foreground">
                    <div className="relative">
                      <span className="absolute -left-[20px] top-1 h-2.5 w-2.5 rounded-full bg-success"></span>
                      <div className="flex justify-between font-bold text-foreground">
                        <span>✓ Package Dispatched by Vendor</span>
                        <span>May 23, 11:30 AM</span>
                      </div>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[20px] top-1 h-2.5 w-2.5 rounded-full bg-success"></span>
                      <div className="flex justify-between text-foreground">
                        <span>✓ Arrived at Hub Pune Central</span>
                        <span>May 23, 04:15 PM</span>
                      </div>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[20px] top-1.5 h-2.5 w-2.5 rounded-full bg-destructive animate-ping"></span>
                      <span className="absolute -left-[20px] top-1.5 h-2.5 w-2.5 rounded-full bg-destructive"></span>
                      <div className="flex justify-between text-destructive font-bold bg-destructive/10 p-1.5 rounded-lg border border-destructive/20">
                        <span>⚠ Stuck in Transit Hub (SLA Delay)</span>
                        <span>May 24, 08:00 AM</span>
                      </div>
                      <p className="text-[9px] text-destructive mt-0.5">
                        Logistical sorting error flagged at Pune sorting terminal.
                      </p>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[20px] top-1 h-2.5 w-2.5 rounded-full bg-foreground"></span>
                      <div className="flex justify-between text-foreground">
                        <span>✓ Delivered to Vikram S. (3 Days Late)</span>
                        <span>May 26, 10:00 AM</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedComplaint.id === "C-217" && (
                <div className="space-y-2 p-3 bg-destructive/5 rounded-2xl border border-destructive/20 animate-in fade-in duration-200">
                  <span className="text-[10px] font-bold text-destructive uppercase block">
                    Weight Scale Discrepancy Audits
                  </span>
                  <img
                    src="/quantity_shortage_proof.png"
                    alt="Quantity Shortage Evidence"
                    className="rounded-xl border border-white/20 h-44 w-full object-cover shadow-sm mb-2"
                  />
                  <div className="flex items-center gap-4 bg-background/50 p-2.5 rounded-xl border border-white/10">
                    <div className="flex-1 text-center">
                      <span className="text-[9px] text-muted-foreground block uppercase font-bold">
                        Expected Load
                      </span>
                      <span className="text-base font-bold font-mono text-success">2.25 kg</span>
                      <span className="text-[9px] text-muted-foreground block">
                        100 Standard Menus
                      </span>
                    </div>
                    <div className="h-8 w-px bg-white/20"></div>
                    <div className="flex-1 text-center">
                      <span className="text-[9px] text-muted-foreground block uppercase font-bold">
                        Measured Load
                      </span>
                      <span className="text-base font-bold font-mono text-destructive">
                        1.80 kg
                      </span>
                      <span className="text-[9px] text-muted-foreground block">
                        Measured at Dispatch
                      </span>
                    </div>
                  </div>
                  <div className="text-[10px] text-muted-foreground flex justify-between items-center bg-destructive/5 p-1.5 rounded-lg border border-destructive/10">
                    <span className="text-destructive font-bold">
                      Variance Checked: -0.45 kg (-20%)
                    </span>
                    <span className="text-destructive text-[9px] font-semibold">
                      Corroborates 80/100 units report
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 p-3.5 bg-success/5 rounded-2xl border border-success/10 text-success">
                <span className="text-[10px] font-bold uppercase block">Resolution Directive</span>
                <p className="text-[11px] leading-relaxed text-muted-foreground font-semibold">
                  {getComplaintMeta(selectedComplaint.id).actionProposed}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setDetailsModalOpen(false)}
              >
                Close Review
              </Button>
              <Button
                onClick={() => {
                  setDetailsModalOpen(false);
                  handleApplyPenaltyClick(selectedComplaint);
                }}
                className="gap-1.5 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/95"
              >
                <Scale className="h-4 w-4" /> Override Penalty
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Apply / Update Penalty Modal */}
      {penaltyModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto scrollbar-thin rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setPenaltyModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Scale className="h-5 w-5 animate-pulse" />
              <h3 className="text-lg font-bold">Override SLA Penalty — {selectedComplaint.id}</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  Dispute Information
                </span>
                <div className="font-semibold text-sm text-foreground mt-0.5">
                  {selectedComplaint.issue}
                </div>
                <span className="text-muted-foreground block mt-0.5">
                  Vendor in violation: <strong>{selectedComplaint.vendor}</strong>
                </span>
              </div>

              {/* Standard Penalty Options */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Select Penalty Amount (INR)
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {["0", "100", "250", "500", "1000"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setPenaltyVal(v);
                        setCustomPenalty(v);
                      }}
                      className={`h-9 rounded-xl border text-[11px] font-mono font-bold transition-all duration-150 ${
                        penaltyVal === v
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-primary/5 hover:bg-primary/10 border-white/10"
                      }`}
                    >
                      ₹{parseInt(v).toLocaleString()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPenaltyVal("custom");
                      if (
                        !customPenalty ||
                        ["0", "100", "250", "500", "1000"].includes(customPenalty)
                      ) {
                        setCustomPenalty("250");
                      }
                    }}
                    className={`h-9 rounded-xl border text-[11px] font-bold transition-all duration-150 col-span-5 md:col-span-1 ${
                      penaltyVal === "custom"
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-primary/5 hover:bg-primary/10 border-white/10"
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              {/* Custom Penalty Input & Dynamic Range Slider */}
              {penaltyVal === "custom" && (
                <div className="space-y-3 bg-primary/5 p-3.5 rounded-2xl border border-white/10 animate-in slide-in-from-top-1 duration-150">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase">
                      Fine-Tune Penalty
                    </label>
                    <span className="text-xs font-mono font-bold text-destructive">
                      ₹{parseInt(customPenalty || "0").toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="h-10 px-3 bg-background border rounded-xl flex items-center justify-center font-mono text-sm font-bold text-muted-foreground">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={customPenalty}
                      onChange={(e) => setCustomPenalty(e.target.value)}
                      placeholder="Enter rupee value (e.g. 750)"
                      className="h-10 flex-1 rounded-xl border bg-background px-3 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  {/* Slider Control */}
                  <div className="space-y-1">
                    <input
                      type="range"
                      min="0"
                      max="2000"
                      step="50"
                      value={parseInt(customPenalty) || 0}
                      onChange={(e) => setCustomPenalty(e.target.value)}
                      className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                    />

                    <div className="flex justify-between text-[8px] text-muted-foreground font-mono">
                      <span>₹0</span>
                      <span>₹500</span>
                      <span>₹1,000</span>
                      <span>₹1,500</span>
                      <span>₹2,000</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Penalty Reason */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Reason for Penalty
                </label>
                <select
                  value={penaltyReason}
                  onChange={(e) => setPenaltyReason(e.target.value)}
                  className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {[
                    "Quality verification failure",
                    "SLA delay breach",
                    "Under-shipment packaging error",
                    "Defective goods delivered",
                    "Regulatory / GSTIN mismatch",
                  ].map((reason) => (
                    <option key={reason} value={reason} className="bg-background text-foreground">
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ledger Alert Check */}
              <div className="flex items-start gap-2 p-3 bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive">
                <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-semibold">
                  Super Admin Override: This action instantly recalculates all pending payouts
                  cycles in vendor ledgers.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setPenaltyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleApplyPenaltySubmit}
                className="gap-1.5 rounded-xl font-bold shadow-sm bg-primary text-primary-foreground hover:bg-primary/95"
              >
                <Check className="h-4 w-4" /> Save Override
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
