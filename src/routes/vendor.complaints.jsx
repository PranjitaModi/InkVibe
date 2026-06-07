import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { X, Image as ImageIcon, AlertCircle, Send, DollarSign, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/vendor/complaints")({
  component: VendorComplaints,
});

const initialComplaints = [
  {
    id: "C-220",
    order: "ORD-10211",
    customer: "Vikram S.",
    issue: "Color mismatch on banner print",
    date: "Today",
    status: "open",
    amount: 2899,
  },
  {
    id: "C-219",
    order: "ORD-10198",
    customer: "Neha P.",
    issue: "Late delivery by 1 day",
    date: "2 days ago",
    status: "responded",
    amount: 3299,
  },
  {
    id: "C-217",
    order: "ORD-10180",
    customer: "Sanjay K.",
    issue: "Wrong quantity received",
    date: "1 week ago",
    status: "escalated",
    amount: 4599,
  },
];

const tone = {
  open: "destructive",
  responded: "secondary",
  escalated: "default",
};

function VendorComplaints() {
  const [complaints, setComplaints] = useState(initialComplaints);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [quickReply, setQuickReply] = useState("");

  const quickReplies = [
    {
      label: "Apologize & Offer Reprint",
      text: "Dear customer, we are very sorry for this issue. We have initiated a free reprint for your order with express delivery immediately. You will receive tracking details shortly.",
    },
    {
      label: "Offer Refund",
      text: "We apologize for the inconvenience caused. We have processed a 100% refund for this order back to your original payment method. The amount should reflect in your account within 2-3 business days.",
    },
    {
      label: "Explain Shipping Delay",
      text: "Dear customer, we sincerely apologize for the delay. Your order encountered a logistical sorting issue during transit. We are monitoring it closely and have upgraded your shipping. It is expected to arrive within 24 hours.",
    },
  ];

  const handleQuickReplyChange = (text) => {
    setQuickReply(text);
    setReplyText(text);
  };

  const handleViewEvidence = (c) => {
    setSelectedComplaint(c);
    setActiveModal("evidence");
  };

  const handleRespondClick = (c) => {
    setSelectedComplaint(c);
    setReplyText("");
    setQuickReply("");
    setActiveModal("respond");
  };

  const submitResponse = () => {
    if (!replyText.trim()) {
      toast.error("Please enter a response message.");
      return;
    }
    setComplaints((current) =>
      current.map((item) =>
        item.id === selectedComplaint?.id ? { ...item, status: "responded" } : item,
      ),
    );
    toast.success(`Response submitted and customer notified for ${selectedComplaint?.id}!`);
    setActiveModal(null);
  };

  const processAction = (actionType) => {
    setComplaints((current) =>
      current.map((item) =>
        item.id === selectedComplaint?.id ? { ...item, status: "responded" } : item,
      ),
    );

    if (actionType === "reprint") {
      toast.success(`Express reprint order generated for ${selectedComplaint?.id}!`);
    } else {
      toast.success(
        `Full refund of ₹${selectedComplaint?.amount.toLocaleString()} processed successfully!`,
      );
    }
    setActiveModal(null);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Complaint Management</h2>
      <div className="space-y-3">
        {complaints.map((c) => (
          <Card key={c.id} className="p-5 hover:shadow-md transition-shadow duration-200">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold">{c.id}</span>
                  <Badge variant={tone[c.status]} className="capitalize">
                    {c.status}
                  </Badge>
                </div>
                <div className="mt-1 font-semibold">{c.issue}</div>
                <div className="text-xs text-muted-foreground">
                  Order {c.order} • {c.customer} • {c.date}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleViewEvidence(c)}>
                  View Evidence
                </Button>
                <Button size="sm" onClick={() => handleRespondClick(c)}>
                  Respond
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* View Evidence Modal */}
      {activeModal === "evidence" && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary">
              <AlertCircle className="h-5 w-5" />
              <h3 className="text-lg font-bold">Customer Evidence — {selectedComplaint.id}</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Complaint Details
                </span>
                <div className="mt-1 font-medium">{selectedComplaint.issue}</div>
                <div className="text-xs text-muted-foreground">
                  Order: {selectedComplaint.order} • Customer: {selectedComplaint.customer}
                </div>
              </div>

              {/* Visual Evidence Showcase based on issue */}
              <div className="rounded-2xl border border-white/30 bg-primary/5 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase">
                  <ImageIcon className="h-4 w-4" />
                  Uploaded Proof:{" "}
                  {selectedComplaint.id === "C-220"
                    ? "banner_color_mismatch.jpg"
                    : selectedComplaint.id === "C-219"
                      ? "delivery_tracking_logs.pdf"
                      : "unboxing_package.jpg"}
                </div>

                {selectedComplaint.id === "C-220" && (
                  <div className="flex flex-col gap-2">
                    <img
                      src="/color_mismatch_proof.png"
                      alt="Color Mismatch Evidence"
                      className="rounded-xl border border-white/20 h-48 w-full object-cover shadow-sm mb-2"
                    />
                    <div className="flex h-24 rounded-xl overflow-hidden border">
                      <div className="flex-1 bg-[#185FA5] flex flex-col items-center justify-center p-2 text-white text-xs">
                        <span className="font-bold">Original File</span>
                        <span>Hex: #185FA5 (Pure Blue)</span>
                      </div>
                      <div className="flex-1 bg-[#4A3B75] flex flex-col items-center justify-center p-2 text-white text-xs">
                        <span className="font-bold">Printed Output</span>
                        <span>Hex: #4A3B75 (Dark Purple)</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground bg-white/40 p-2.5 rounded-xl border border-white/20">
                      <strong>Customer note:</strong> "The printed banner is noticeably purple
                      compared to our brand blue."
                    </p>
                  </div>
                )}

                {selectedComplaint.id === "C-219" && (
                  <div className="flex flex-col gap-2">
                    <img
                      src="/transit_delay_proof.png"
                      alt="Transit Delay Evidence"
                      className="rounded-xl border border-white/20 h-48 w-full object-cover shadow-sm mb-2"
                    />
                    <div className="rounded-xl border bg-white p-3 space-y-2 text-xs">
                      <div className="flex justify-between border-b pb-1 font-semibold text-muted-foreground text-[10px]">
                        <span>Milestone</span>
                        <span>Timestamp</span>
                      </div>
                      <div className="flex justify-between text-success">
                        <span>✓ Accepted by Hub</span>
                        <span>May 23, 10:00 AM</span>
                      </div>
                      <div className="flex justify-between text-success">
                        <span>✓ Dispatched</span>
                        <span>May 24, 02:00 PM</span>
                      </div>
                      <div className="flex justify-between text-destructive font-bold">
                        <span>⚠ Delayed in Transit</span>
                        <span>May 25, 08:00 AM</span>
                      </div>
                      <div className="flex justify-between">
                        <span>✓ Delivered (Late)</span>
                        <span>May 26, 10:00 AM</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground bg-white/40 p-2.5 rounded-xl border border-white/20">
                      <strong>Customer note:</strong> "We ordered Express same day for our event,
                      but it arrived a day late, causing logistics issues."
                    </p>
                  </div>
                )}

                {selectedComplaint.id === "C-217" && (
                  <div className="flex flex-col gap-2">
                    <img
                      src="/quantity_shortage_proof.png"
                      alt="Quantity Shortage Evidence"
                      className="rounded-xl border border-white/20 h-48 w-full object-cover shadow-sm mb-2"
                    />
                    <div className="flex h-24 items-center justify-center bg-muted/20 rounded-xl border relative">
                      <ImageIcon className="h-8 w-8 text-muted-foreground opacity-50" />
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
                        Count check: 180/500 units
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground bg-white/40 p-2.5 rounded-xl border border-white/20">
                      <strong>Customer note:</strong> "The box is half empty. We counted the
                      letterheads twice and there are only 180 units instead of the ordered 500."
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setActiveModal(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  setActiveModal("respond");
                  setReplyText("");
                  setQuickReply("");
                }}
              >
                Respond Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Respond Modal */}
      {activeModal === "respond" && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary">
              <Send className="h-5 w-5" />
              <h3 className="text-lg font-bold">Submit Response — {selectedComplaint.id}</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Complaint Summary
                </span>
                <div className="mt-1 text-sm font-semibold">{selectedComplaint.issue}</div>
                <div className="text-xs text-muted-foreground">
                  Customer: {selectedComplaint.customer} • Amount: ₹
                  {selectedComplaint.amount.toLocaleString()}
                </div>
              </div>

              {/* Quick Replies Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase block">
                  Quick Reply Templates
                </label>
                <div className="flex flex-col gap-1.5">
                  {quickReplies.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickReplyChange(r.text)}
                      className={`text-left text-xs p-2 rounded-xl border transition-all duration-200 ${quickReply === r.text ? "bg-primary/10 border-primary text-primary font-medium" : "bg-white/40 hover:bg-primary/5 border-white/30"}`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reply Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase block">
                  Your Response
                </label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your response to the customer here..."
                  rows={4}
                  className="w-full text-sm p-3 rounded-2xl border border-white/40 bg-white/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                />
              </div>
            </div>

            {/* Instant Actions (Refund, Reprint) */}
            <div className="mt-4 flex flex-col gap-2 p-3 bg-primary/5 rounded-2xl border border-white/20">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">
                Instant Marketplace Actions
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => processAction("reprint")}
                  className="flex-1 text-xs gap-1"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Issue Free Reprint
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => processAction("refund")}
                  className="flex-1 text-xs gap-1 text-destructive hover:text-destructive"
                >
                  <DollarSign className="h-3.5 w-3.5" /> 100% Refund
                </Button>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setActiveModal(null)}>
                Cancel
              </Button>
              <Button onClick={submitResponse} className="gap-1">
                <Send className="h-3.5 w-3.5" /> Send Reply
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
