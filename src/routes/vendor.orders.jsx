import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Download,
  Clock,
  FileText,
  X,
  Layers,
  Crop,
  ShieldCheck,
  Upload,
  Check,
  AlertCircle,
  Truck,
} from "lucide-react";
import { getVendorOrdersFn, updateVendorOrderStatusFn } from "@/lib/backend";
import { jsPDF } from "jspdf";
import { toast } from "sonner";

export const Route = createFileRoute("/vendor/orders")({
  loader: async () => ({ orders: await getVendorOrdersFn() }),
  component: VendorOrders,
});

const tabs = [
  "new",
  "accepted",
  "in_production",
  "quality_check",
  "dispatched",
  "completed",
  "cancelled",
];
const labels = {
  new: "New",
  accepted: "Accepted",
  in_production: "In Production",
  quality_check: "Quality Check",
  dispatched: "Dispatched",
  completed: "Completed",
  cancelled: "Cancelled",
};

const courierOptions = [
  { value: "Blue Dart", label: "Blue Dart", prefix: "BD", format: "BDXXXXXXXXXIN" },
  { value: "Delhivery", label: "Delhivery", prefix: "DLV", format: "DLVXXXXXXXXXX" },
  { value: "DTDC", label: "DTDC Courier", prefix: "DTD", format: "DTDXXXXXXXXXX" },
  { value: "DHL Express", label: "DHL Express", prefix: "DHL", format: "DHLXXXXXXXXXX" },
  { value: "FedEx", label: "FedEx India", prefix: "FDX", format: "FDXXXXXXXXX" },
];

const generateAWB = (courier) => {
  const option = courierOptions.find((c) => c.value === courier) || courierOptions[0];
  const randNum = Math.floor(100000000 + Math.random() * 900000000);
  return `${option.prefix}${randNum}${option.value === "Blue Dart" ? "IN" : ""}`;
};

function VendorOrders() {
  const [tab, setTab] = useState("new");
  const { orders: initialOrders } = Route.useLoaderData();
  const [orders, setOrders] = useState(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [specsModalOpen, setSpecsModalOpen] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [proofPhotoUploaded, setProofPhotoUploaded] = useState(false);
  const [proofPhotoUrl, setProofPhotoUrl] = useState(null);
  const [proofFileName, setProofFileName] = useState("");
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [courier, setCourier] = useState("Blue Dart");
  const [trackingNo, setTrackingNo] = useState("");
  const [estDays, setEstDays] = useState(3);
  const [shipmentNotes, setShipmentNotes] = useState("");
  const [trackingData, setTrackingData] = useState({
    "ORD-10241": { courier: "Blue Dart", trackingNumber: "BD837482910IN", estDays: 2 },
    "ORD-10253": { courier: "Delhivery", trackingNumber: "DLV9283749811", estDays: 3 },
    "ORD-10254": { courier: "DTDC", trackingNumber: "DTD3829103984", estDays: 4 },
  });

  const filtered = orders.filter((o) => o.status === tab);

  const advance = async (id, status) => {
    await updateVendorOrderStatusFn({ data: { id, status } });
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, status } : order)),
    );
    toast.success(`Order ${id} advanced to ${labels[status]} stage.`);
  };

  // Technical blueprint spec parser
  const getSpecsForProduct = (productStr) => {
    const p = productStr.toLowerCase();
    if (p.includes("card")) {
      return {
        stock: "350 GSM Art Card Premium",
        size: "89mm x 51mm (Standard Card Size)",
        finish: "Matte Lamination (Double-Sided)",
        printing: "Double Sided (4/4 CMYK process)",
        bleed: "1.5mm bleed margins on all sides",
        safeZone: "86mm x 48mm safety zone (keep text inside)",
        custom: "Optically verified vector boundaries.",
      };
    }
    if (p.includes("letterhead")) {
      return {
        stock: "100 GSM Alabaster Premium Bond",
        size: "A4 Size (210mm x 297mm)",
        finish: "Smooth Uncoated Classic texture",
        printing: "Single Sided (4/0 CMYK process)",
        bleed: "3.0mm bleed margins on all sides",
        safeZone: "200mm x 285mm safe printing zone",
        custom: "Suitable for generic laser & inkjet overprinting.",
      };
    }
    if (p.includes("mug")) {
      return {
        stock: "Premium White Ceramic (11 oz volume)",
        size: "95mm height x 82mm diameter",
        finish: "Glossy sublimation pre-coated surface",
        printing: "Full Wrap sublimated printing",
        bleed: "2.0mm safety bleed margins",
        safeZone: "190mm x 90mm wrap printing area",
        custom: "100% dishwasher and microwave safe.",
      };
    }
    if (p.includes("banner")) {
      return {
        stock: "440 GSM Star Flex Heavy Duty Banner Flex",
        size: "6 feet x 3 feet (1828mm x 914mm)",
        finish: "Anti-glare Matte outdoor coating",
        printing: "Single Sided Eco-Solvent High-Res printing",
        bleed: "10mm extra safety borders for folding/eyelets",
        safeZone: "5.8ft x 2.8ft safety area",
        custom: "Metal nickel eyelets punched every 2 feet.",
      };
    }
    if (p.includes("standee")) {
      return {
        stock: "280 GSM Non-Tearable Premium Satin Media",
        size: "2.5 feet x 6 feet (762mm x 1828mm)",
        finish: "Anti-curl Matte laminate protection",
        printing: "Single Sided 1440 DPI HD Inkjet printing",
        bleed: "5mm left/right, 50mm bottom for roller wrapping",
        safeZone: "2.4ft x 5.8ft active design area",
        custom: "Anodized aluminum rollup cassette stand and carry bag.",
      };
    }
    if (p.includes("flyer")) {
      return {
        stock: "170 GSM Premium Glossy Art Paper",
        size: "A5 Size (148mm x 210mm)",
        finish: "Aqueous gloss lock coating",
        printing: "Double Sided (4/4 CMYK offset process)",
        bleed: "2.0mm bleed boundaries on all sides",
        safeZone: "140mm x 200mm safe margin borders",
        custom: "Machine scored and bi-folded.",
      };
    }
    if (p.includes("brochure")) {
      return {
        stock: "250 GSM Premium Satin Art Paper",
        size: "A4 Size Bi-Folded (folded A5 pages)",
        finish: "Silk smooth matte with Spot UV highlighting",
        printing: "Double Sided CMYK catalog offset printing",
        bleed: "3.0mm bleed margins with fold alignment guides",
        safeZone: "Keep critical details 3mm away from fold lines",
        custom: "Perfect pre-creasing done at factory.",
      };
    }
    if (p.includes("poster")) {
      return {
        stock: "220 GSM Premium Photo Satin heavy paper",
        size: "A3 Size (297mm x 420mm)",
        finish: "Satin semi-gloss high-definition coat",
        printing: "Single Sided 12-Color pigment photographic printing",
        bleed: "3.0mm borderless printing bleeds",
        safeZone: "287mm x 410mm safe print borders",
        custom: "Resistant to UV fading.",
      };
    }
    return {
      stock: "300 GSM Art Card Premium Stock",
      size: "Custom Sized Specifications",
      finish: "Matte Lamination",
      printing: "Standard printing process",
      bleed: "3.0mm standard bleed borders",
      safeZone: "Keep text 5mm away from crop boundaries",
      custom: "Technical file verification successful.",
    };
  };

  const handleViewSpecs = (order) => {
    setSelectedOrder(order);
    setSpecsModalOpen(true);
  };

  const handleUploadProofClick = (order) => {
    setSelectedOrder(order);
    setProofPhotoUploaded(false);
    setProofPhotoUrl(null);
    setProofFileName("");
    setProofModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setProofPhotoUrl(event.target.result);
        setProofFileName(file.name);
        setProofPhotoUploaded(true);
        toast.success("Printed proof loaded from device!");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulatedUpload = () => {
    if (!selectedOrder) return;
    const mockUrl = selectedOrder.product.toLowerCase().includes("card")
      ? "https://images.unsplash.com/photo-1588702547919-26089e690ecc?w=600&auto=format&fit=crop&q=80"
      : selectedOrder.product.toLowerCase().includes("letterhead")
        ? "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&auto=format&fit=crop&q=80"
        : selectedOrder.product.toLowerCase().includes("mug")
          ? "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600&auto=format&fit=crop&q=80"
          : "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80";
    setProofPhotoUrl(mockUrl);
    setProofFileName(`simulated_${selectedOrder.id.toLowerCase()}_proof.jpg`);
    setProofPhotoUploaded(true);
    toast.success("Simulated print proof photo loaded!");
  };

  const handleRemoveProof = () => {
    setProofPhotoUrl(null);
    setProofFileName("");
    setProofPhotoUploaded(false);
    const inputEl = document.getElementById("proof-upload-input");
    if (inputEl) inputEl.value = "";
  };

  const submitProof = () => {
    if (!selectedOrder) return;
    advance(selectedOrder.id, "quality_check");
    setProofModalOpen(false);
  };

  const handleAddTrackingClick = (order) => {
    setSelectedOrder(order);
    setCourier("Blue Dart");
    setTrackingNo(generateAWB("Blue Dart"));
    setEstDays(3);
    setShipmentNotes("");
    setTrackingModalOpen(true);
  };

  const handleCourierChange = (selectedCourier) => {
    setCourier(selectedCourier);
    setTrackingNo(generateAWB(selectedCourier));
  };

  const submitTrackingAndDispatch = () => {
    if (!selectedOrder) return;
    if (!trackingNo.trim()) {
      toast.error("Please enter a valid tracking number.");
      return;
    }

    setTrackingData((prev) => ({
      ...prev,
      [selectedOrder.id]: {
        courier,
        trackingNumber: trackingNo,
        estDays,
        notes: shipmentNotes,
      },
    }));

    advance(selectedOrder.id, "dispatched");
    setTrackingModalOpen(false);
  };

  // Technical blueprint PDF generator for Download Artwork button
  const handleDownloadArtwork = (order) => {
    const doc = new jsPDF();
    const primaryColor = "#1B4332";
    const darkColor = "#1F2937";
    const lightGray = "#F9FAFB";
    const borderGray = "#E5E7EB";

    // Brand header
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.text("INKVIBE ARTWORK PROOF SHEET", 20, 20);
    doc.setFontSize(8);
    doc.setTextColor(darkColor);
    doc.setFont("Helvetica", "normal");
    doc.text("TECHNICAL VERIFICATION PROOF FOR B2B PARTNERS", 20, 25);

    // Line separator
    doc.setDrawColor(borderGray);
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);

    // Metadata summary
    doc.setFontSize(10);
    doc.setFont("Helvetica", "bold");
    doc.text("ORDER SUMMARY:", 20, 40);
    doc.setFont("Helvetica", "normal");
    doc.text(`Order Ref: ${order.id}`, 20, 46);
    doc.text(`Customer Name: ${order.customer}`, 20, 52);
    doc.text(`Product Type: ${order.product}`, 20, 58);

    doc.setFont("Helvetica", "bold");
    doc.text("TECHNICAL STANDARDS:", 110, 40);
    doc.setFont("Helvetica", "normal");
    doc.text("Color Space: CMYK (Coated FOGRA39)", 110, 46);
    doc.text("Minimum DPI: 300 Resolution", 110, 52);
    doc.text("Bleed Boundary: 3mm Offset", 110, 58);

    // Box header
    doc.line(20, 65, 190, 65);
    doc.setFont("Helvetica", "bold");
    doc.text("ARTWORK CUT & SAFE ZONE PREVIEW (TECHNICAL PROOF):", 20, 74);

    // Draw customer's realistic artwork inside the Trim area (43, 88, 124, 69)
    const pType = order.product.toLowerCase();
    if (pType.includes("card")) {
      // Premium Slate Business Card Design
      doc.setFillColor("#0F172A");
      doc.rect(43, 88, 124, 69, "F");
      // Accent Circle
      doc.setFillColor("#1E293B");
      doc.circle(135, 122, 28, "F");
      // Gold circular mark
      doc.setFillColor("#D97706");
      doc.circle(70, 122, 8, "F");
      doc.setDrawColor("#FFFFFF");
      doc.setLineWidth(0.5);
      doc.circle(70, 122, 4, "D");
      // Logo Name
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor("#FFFFFF");
      doc.text("BLOOM STUDIO", 84, 120);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor("#94A3B8");
      doc.text("FLORAL DESIGN & EVENTS", 84, 124);
      // Cardholder Name
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor("#FFFFFF");
      doc.text(order.customer, 52, 104);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor("#F59E0B"); // Gold
      doc.text("FOUNDER & CREATIVE DIRECTOR", 52, 108);
      // Info
      doc.setFontSize(5.5);
      doc.setTextColor("#94A3B8");
      doc.text("Phone: +91 98765 43210", 52, 142);
      doc.text("Email: hello@bloomstudio.in", 52, 146);
      doc.text("Web: www.bloomstudio.in", 52, 150);
    } else if (pType.includes("letterhead")) {
      // Elegant Corporate Letterhead Design
      doc.setFillColor("#FFFFFF");
      doc.rect(43, 88, 124, 69, "F");
      // Navy Blue Header bar
      doc.setFillColor("#1E3A8A");
      doc.rect(43, 88, 124, 4, "F");
      // Side accent line
      doc.setFillColor("#3B82F6");
      doc.rect(43, 92, 1.5, 65, "F");
      // Corporate Logo Header
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor("#1E3A8A");
      doc.text(order.customer.toUpperCase() + " CONSULTING", 48, 100);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor("#6B7280");
      doc.text("STRATEGY · MANAGEMENT · LOGISTICS", 48, 104);
      // Watermark AMC
      doc.setDrawColor("#F3F4F6");
      doc.setLineWidth(0.2);
      doc.circle(105, 122, 15, "D");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor("#F3F4F6");
      doc.text("C O N S U L T", 95, 124);
      // Mock text lines
      doc.setDrawColor("#F3F4F6");
      doc.setLineWidth(0.5);
      doc.line(48, 115, 162, 115);
      doc.line(48, 120, 162, 120);
      doc.line(48, 125, 140, 125);
      doc.line(48, 130, 155, 130);
      // Footer bar
      doc.setFillColor("#F9FAFB");
      doc.rect(43, 152, 124, 5, "F");
      doc.setFontSize(5);
      doc.setTextColor("#9CA3AF");
      doc.text(
        "Address: Maker Chambers, Nariman Point, Mumbai  |  Email: contact@consulting.in",
        50,
        155,
      );
    } else if (pType.includes("mug")) {
      // Mug Mockup
      doc.setFillColor("#F8FAFC");
      doc.rect(43, 88, 124, 69, "F");
      // Draw a graphic cup handle
      doc.setDrawColor("#CBD5E1");
      doc.setLineWidth(2.5);
      doc.rect(68, 104, 15, 34, "D");
      // Draw graphic cup body
      doc.setFillColor("#FFFFFF");
      doc.setDrawColor("#94A3B8");
      doc.setLineWidth(0.8);
      doc.rect(80, 96, 48, 52, "FD");
      // Logo on Mug
      doc.setFillColor("#065F46"); // Green circle
      doc.circle(104, 122, 9, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor("#FFFFFF");
      doc.text("COFFEE", 98, 121);
      doc.text("& CODE", 98, 124);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(5);
      doc.setTextColor("#065F46");
      doc.text(order.customer.toUpperCase() + " CO.", 92, 144);
    } else {
      // Dynamic conference horizontal banner style for other products
      doc.setFillColor("#1E3A8A"); // Dark Blue
      doc.rect(43, 88, 124, 69, "F");
      // Amber Geometric ribbon
      doc.setFillColor("#F59E0B");
      doc.triangle(43, 88, 72, 88, 43, 138, "F");
      // Headline
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor("#FFFFFF");
      doc.text("ANNUAL CONCLAVE 2026", 52, 114);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor("#F59E0B");
      doc.text("ORGANIZED BY: " + order.customer.toUpperCase(), 52, 121);
      doc.text("INNOVATION · TECHNOLOGY · SCALING B2B", 52, 126);
    }

    // Blueprint frame graphics
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(1);
    doc.rect(40, 85, 130, 75); // Outer Bleed

    doc.setDrawColor("#EF4444"); // Trim Red
    doc.setLineDashPattern([2, 2], 0);
    doc.rect(43, 88, 124, 69); // Trim

    doc.setDrawColor("#10B981"); // Safe Green
    doc.rect(48, 93, 114, 59); // Safe Area

    // Blueprint legend
    doc.setFontSize(7);
    doc.setTextColor(primaryColor);
    doc.setFont("Helvetica", "normal");
    doc.text("Bleed Boundary (Outer Blue/Black Line) - 100% Bleed Size", 40, 166);
    doc.setTextColor("#EF4444");
    doc.text("Trim Line (Red Dashed Line) - Direct Cutting Edge", 40, 172);

    doc.setTextColor("#10B981");
    doc.text("Safe Print Zone (Green Inner Solid Line) - Keep Text Inside", 40, 178);

    doc.setLineDashPattern([], 0);
    doc.setTextColor(darkColor);

    // File info
    doc.setFontSize(10);
    doc.setFont("Helvetica", "bold");
    doc.text("FILE VERIFICATION STATUS:", 20, 192);
    doc.setFont("Helvetica", "normal");
    doc.text("Uploaded File: artwork_print_ready_v3_cmyk.pdf", 20, 198);
    doc.text("File Format: PDF/X-1a compliance verified (300 DPI)", 20, 204);
    doc.text("File Size: 18.2 MB", 20, 210);

    // Technical notes
    doc.setFontSize(8);
    doc.setFont("Helvetica", "bold");
    doc.text("VENDOR PRODUCTION NOTES", 20, 224);
    doc.setFont("Helvetica", "normal");
    doc.text(
      "1. Set black text elements to 100% K overlay to prevent registration shadow.",
      20,
      229,
    );
    doc.text(
      "2. Print layout at scale factor 1:1. Avoid applying any fit-to-page margins.",
      20,
      234,
    );
    doc.text(
      "3. Verify pagination and landscape folding alignment markers prior to print.",
      20,
      239,
    );

    doc.save(`artwork_proof_${order.id}.pdf`);
    toast.success(`Artwork proof sheet downloaded successfully for ${order.id}.`);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Order Management</h2>

      <div className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-1">
        {tabs.map((t) => {
          const count = orders.filter((o) => o.status === t).length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm transition-base ${tab === t ? "bg-primary text-primary-foreground font-semibold font-medium shadow-sm" : "text-muted-foreground hover:bg-accent"}`}
            >
              {labels[t]}{" "}
              <span
                className={`rounded-full px-1.5 text-xs ${tab === t ? "bg-primary-foreground/20" : "bg-muted"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card className="p-10 text-center text-muted-foreground">No orders in this stage.</Card>
        )}
        {filtered.map((o) => (
          <Card key={o.id} className="p-5 hover:shadow-md transition-shadow duration-200">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold">{o.id}</span>
                  <Badge variant="secondary" className="capitalize">
                    {labels[o.status]}
                  </Badge>
                </div>
                <div className="mt-1 text-sm font-semibold">{o.product}</div>
                <div className="text-xs text-muted-foreground">
                  Customer: {o.customer} • {o.date}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-primary">₹{o.amount.toLocaleString()}</div>
                {o.deadline !== "—" && (
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-warning">
                    <Clock className="h-3 w-3" /> Due in {o.deadline}
                  </div>
                )}
              </div>
            </div>
            {trackingData[o.id] && (
              <div className="mt-4 p-4 rounded-2xl border border-primary/10 bg-primary/5/10 backdrop-blur-sm shadow-inner text-xs space-y-2 relative overflow-hidden animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-primary font-bold uppercase tracking-wider text-[10px]">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Active Shipment Details
                  </div>
                  <div className="text-[10px] text-muted-foreground bg-primary/10 px-2 py-0.5 rounded-full font-semibold">
                    In Transit
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                      Courier Partner
                    </span>
                    <span className="font-semibold text-xs mt-0.5 block">
                      {trackingData[o.id].courier}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                      AWB Tracking Number
                    </span>
                    <span className="font-mono text-xs font-bold text-primary mt-0.5 block break-all">
                      {trackingData[o.id].trackingNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                      Estimated Delivery
                    </span>
                    <span className="font-semibold text-xs mt-0.5 block text-success">
                      Within {trackingData[o.id].estDays} business days
                    </span>
                  </div>
                  {trackingData[o.id].notes && (
                    <div>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase block">
                        Dispatch Notes
                      </span>
                      <span
                        className="text-[11px] text-muted-foreground mt-0.5 block italic truncate max-w-full"
                        title={trackingData[o.id].notes}
                      >
                        "{trackingData[o.id].notes}"
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleViewSpecs(o)}
                className="gap-1.5"
              >
                <FileText className="h-3.5 w-3.5 text-primary" /> View Specs
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownloadArtwork(o)}
                className="gap-1.5"
              >
                <Download className="h-3.5 w-3.5 text-success" /> Artwork
              </Button>
              {tab === "new" && (
                <Button size="sm" onClick={() => advance(o.id, "accepted")}>
                  Accept Order
                </Button>
              )}
              {tab === "accepted" && (
                <Button size="sm" onClick={() => advance(o.id, "in_production")}>
                  Mark In Production
                </Button>
              )}
              {tab === "in_production" && (
                <Button size="sm" onClick={() => handleUploadProofClick(o)} className="gap-1.5">
                  <Upload className="h-3.5 w-3.5" /> Upload Printed Proof
                </Button>
              )}
              {tab === "quality_check" && (
                <Button size="sm" onClick={() => handleAddTrackingClick(o)} className="gap-1.5">
                  <Truck className="h-3.5 w-3.5" /> Add Tracking & Dispatch
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Specifications Modal */}
      {specsModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setSpecsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Layers className="h-5 w-5" />
              <h3 className="text-lg font-bold">Print Specifications — {selectedOrder.id}</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                    Stock & Material
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getSpecsForProduct(selectedOrder.product).stock}
                  </span>
                </div>
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                    Dimensions Size
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getSpecsForProduct(selectedOrder.product).size}
                  </span>
                </div>
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                    Finishing Style
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getSpecsForProduct(selectedOrder.product).finish}
                  </span>
                </div>
                <div className="p-3 bg-primary/5 rounded-2xl border border-white/20">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                    Printing Configuration
                  </span>
                  <span className="font-semibold text-xs mt-1 block">
                    {getSpecsForProduct(selectedOrder.product).printing}
                  </span>
                </div>
              </div>

              {/* Technical Margin Block */}
              <div className="p-3.5 bg-warning/5 rounded-2xl border border-warning/20 space-y-2">
                <div className="flex items-center gap-1.5 text-warning">
                  <Crop className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Bleed & Safe Margins
                  </span>
                </div>
                <div className="text-xs space-y-1 text-muted-foreground">
                  <div>
                    • <strong>Bleed Area:</strong> {getSpecsForProduct(selectedOrder.product).bleed}
                  </div>
                  <div>
                    • <strong>Safe Printing Zone:</strong>{" "}
                    {getSpecsForProduct(selectedOrder.product).safeZone}
                  </div>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="flex items-center gap-2 p-3 bg-success/5 rounded-2xl border border-success/20 text-success text-xs">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  Verified CMYK color profile matches standard <strong>FOGRA39</strong> offset print
                  profiles.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button variant="outline" onClick={() => setSpecsModalOpen(false)}>
                Close Specifications
              </Button>
              <Button
                onClick={() => {
                  setSpecsModalOpen(false);
                  handleDownloadArtwork(selectedOrder);
                }}
                className="gap-1.5"
              >
                <Download className="h-4 w-4" /> Download Artwork
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Printed Proof Modal */}
      {proofModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setProofModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Upload className="h-5 w-5" />
              <h3 className="text-lg font-bold">Upload Printed Proof — {selectedOrder.id}</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Order Information
                </span>
                <div className="mt-1 font-semibold text-sm">{selectedOrder.product}</div>
                <div className="text-xs text-muted-foreground">
                  Customer: {selectedOrder.customer} • Value: ₹
                  {selectedOrder.amount.toLocaleString()}
                </div>
              </div>

              {/* Upload Drop Zone */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase block">
                  Print Proof Image
                </span>
                <input
                  type="file"
                  id="proof-upload-input"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {!proofPhotoUploaded ? (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById("proof-upload-input")?.click()}
                      className="w-full h-44 rounded-2xl border-2 border-dashed border-white/40 bg-primary/5 hover:bg-primary/10 flex flex-col items-center justify-center p-4 gap-2 transition-all duration-200 group animate-in fade-in duration-100"
                    >
                      <div className="p-3 bg-white/40 rounded-full border border-white/20 text-primary group-hover:scale-105 transition-transform duration-200">
                        <Upload className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-semibold">
                        Click to upload printed proof photograph
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        PNG, JPG up to 10MB (Simulated batch check)
                      </span>
                    </button>
                    <div className="text-center text-xs text-muted-foreground py-0.5">or</div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSimulatedUpload}
                      className="text-xs w-full py-1.5 rounded-xl border-dashed"
                    >
                      Use simulated mock proof
                    </Button>
                  </div>
                ) : (
                  <div className="w-full space-y-2 animate-in zoom-in-95 duration-150">
                    <div className="relative h-44 rounded-2xl border overflow-hidden bg-muted shadow-inner">
                      <img
                        src={proofPhotoUrl || ""}
                        alt="Printed proof photograph"
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute top-2 right-2 bg-success text-white text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 font-bold shadow-sm">
                        <Check className="h-3.5 w-3.5" /> Uploaded successfully
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground font-mono truncate max-w-[70%]">
                        {proofFileName}
                      </span>
                      <button
                        onClick={handleRemoveProof}
                        className="text-destructive hover:underline font-semibold"
                      >
                        Remove file
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="flex items-start gap-2 p-3 bg-warning/5 rounded-2xl border border-warning/20 text-warning text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>
                  Please ensure the uploaded photo clearly shows printing sharpness, alignment
                  margins, and color correctness before submitting for quality check.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button variant="outline" onClick={() => setProofModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitProof} disabled={!proofPhotoUploaded} className="gap-1.5">
                <Check className="h-4 w-4" /> Submit Proof for Quality Check
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Tracking & Dispatch Modal */}
      {trackingModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setTrackingModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <Truck className="h-5 w-5 animate-pulse" />
              <h3 className="text-lg font-bold">Add Tracking & Dispatch — {selectedOrder.id}</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Order Information
                </span>
                <div className="mt-1 font-semibold text-sm">{selectedOrder.product}</div>
                <div className="text-xs text-muted-foreground">
                  Customer: {selectedOrder.customer} • Value: ₹
                  {selectedOrder.amount.toLocaleString()}
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {/* Courier Partner Selection */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">
                      Courier Partner
                    </label>
                    <select
                      value={courier}
                      onChange={(e) => handleCourierChange(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-white/20 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    >
                      {courierOptions.map((opt) => (
                        <option
                          key={opt.value}
                          value={opt.value}
                          className="bg-background text-foreground"
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Estimated Delivery Days */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">
                      Est. Delivery (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={estDays}
                      onChange={(e) => setEstDays(parseInt(e.target.value) || 3)}
                      className="w-full h-10 px-3 rounded-xl border border-white/20 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    />
                  </div>
                </div>

                {/* Tracking Number AWB */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">
                      AWB Tracking Number
                    </label>
                    <button
                      type="button"
                      onClick={() => setTrackingNo(generateAWB(courier))}
                      className="text-[10px] text-primary hover:underline font-bold"
                    >
                      Re-generate AWB
                    </button>
                  </div>
                  <input
                    type="text"
                    value={trackingNo}
                    onChange={(e) => setTrackingNo(e.target.value)}
                    placeholder="Enter airway bill number"
                    className="w-full h-10 px-3 rounded-xl border border-white/20 bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />

                  <span className="text-[10px] text-muted-foreground block">
                    Expected format:{" "}
                    <span className="font-mono">
                      {courierOptions.find((o) => o.value === courier)?.format}
                    </span>
                  </span>
                </div>

                {/* Dispatch Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">
                    Dispatch Notes / Remarks (Optional)
                  </label>
                  <textarea
                    value={shipmentNotes}
                    onChange={(e) => setShipmentNotes(e.target.value)}
                    placeholder="E.g., Packed in heavy-duty waterproof boxes with corner protection cushions."
                    rows={2}
                    className="w-full p-3 rounded-xl border border-white/20 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                </div>
              </div>

              {/* Courier service verification indicator */}
              <div className="flex items-start gap-2 p-3 bg-success/5 rounded-2xl border border-success/20 text-success text-xs">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>
                  Auto-integrated tracking API will push dispatch status and ETA tracking link to
                  customer <strong>{selectedOrder.customer}</strong> immediately.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button variant="outline" onClick={() => setTrackingModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitTrackingAndDispatch} className="gap-1.5">
                <Check className="h-4 w-4" /> Save & Dispatch Order
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
