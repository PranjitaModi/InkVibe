import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, IndianRupee, TrendingUp, Wallet } from "lucide-react";
import { getVendorOrdersFn } from "@/lib/backend";
import { useState } from "react";
import { toast } from "sonner";
import { jsPDF } from "jspdf";

export const Route = createFileRoute("/vendor/finance")({
  loader: async () => ({ orders: await getVendorOrdersFn() }),
  component: VendorFinance,
});

function VendorFinance() {
  const { orders } = Route.useLoaderData();
  const [payoutRequested, setPayoutRequested] = useState(false);
  const [payoutRef, setPayoutRef] = useState("");

  // Dynamic calculations
  const completedOrders = orders.filter((o) => o.status === "completed");
  const completedSum = completedOrders.reduce((sum, o) => sum + o.amount, 0);

  const activeOrders = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled");
  const pendingSum = activeOrders.reduce((sum, o) => sum + o.amount, 0);

  // Available balance is the sum of completed orders that are ready for payout
  const availableBalance = completedSum;

  const totalEarnings = completedSum;
  const thisMonthEarnings = completedSum;

  // Dynamically build transactions from orders (excluding cancelled)
  const txns = orders
    .filter((o) => o.status !== "cancelled")
    .map((o) => {
      const numericId = parseInt(o.id.replace(/\D/g, "")) || 10000;
      const txnId = `T-${numericId - 422}`;
      const txnStatus = o.status === "completed" ? "settled" : "pending";

      return {
        id: txnId,
        order: o.id,
        date: o.date,
        amount: o.amount,
        status: txnStatus,
      };
    })
    .slice(0, 6);

  // PDF generator for standard order invoices
  const generateInvoicePDF = (txn) => {
    const orderDetails = orders.find((o) => o.id === txn.order);
    const doc = new jsPDF();

    const primaryColor = "#1B4332";
    const darkColor = "#1F2937";
    const lightGray = "#F3F4F6";
    const borderGray = "#E5E7EB";

    // Header Band
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(primaryColor);
    doc.text("INKVIBE", 20, 20);

    doc.setFontSize(8);
    doc.setTextColor(darkColor);
    doc.setFont("Helvetica", "normal");
    doc.text("PREMIER CREATIVE PRINT NETWORK", 20, 25);

    doc.setFontSize(18);
    doc.setFont("Helvetica", "bold");
    doc.text("INVOICE", 145, 20);

    doc.setDrawColor(borderGray);
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);

    // Vendor Info
    doc.setFontSize(10);
    doc.setFont("Helvetica", "bold");
    doc.text("FROM (VENDOR):", 20, 40);
    doc.setFont("Helvetica", "normal");
    doc.text("Inkwell Press", 20, 46);
    doc.text("GSTIN: 22AAAAA0000A1Z5", 20, 52);
    doc.text("Mumbai, Maharashtra, India", 20, 58);

    // Customer Info
    doc.setFont("Helvetica", "bold");
    doc.text("BILL TO (CUSTOMER):", 110, 40);
    doc.setFont("Helvetica", "normal");
    doc.text(orderDetails?.customer || "Valued Customer", 110, 46);
    doc.text(
      `Email: ${orderDetails?.customer.toLowerCase().replace(/\s+/g, "") || "customer"}@inkvibe.in`,
      110,
      52,
    );
    doc.text("India", 110, 58);

    // Details Grid
    doc.line(20, 65, 190, 65);
    doc.setFont("Helvetica", "bold");
    doc.text("Invoice No:", 20, 73);
    doc.setFont("Helvetica", "normal");
    doc.text(txn.id, 45, 73);

    doc.setFont("Helvetica", "bold");
    doc.text("Order ID:", 20, 79);
    doc.setFont("Helvetica", "normal");
    doc.text(txn.order, 45, 79);

    doc.setFont("Helvetica", "bold");
    doc.text("Date:", 110, 73);
    doc.setFont("Helvetica", "normal");
    doc.text(txn.date, 130, 73);

    doc.setFont("Helvetica", "bold");
    doc.text("Payment:", 110, 79);
    doc.setFont("Helvetica", "normal");
    doc.text(txn.status.toUpperCase(), 130, 79);

    // Item Table
    doc.setFillColor(lightGray);
    doc.rect(20, 88, 170, 8, "F");
    doc.setFont("Helvetica", "bold");
    doc.text("Item & Specifications", 22, 93);
    doc.text("Qty", 130, 93);
    doc.text("Amount", 160, 93);

    doc.setFont("Helvetica", "normal");
    doc.text(orderDetails?.product || "Printing Services", 22, 103);
    doc.text("1 Unit", 130, 103);
    doc.text(`INR ${txn.amount.toLocaleString()}`, 160, 103);
    doc.line(20, 107, 190, 107);

    // Total Calculation
    const cgst = Math.round(txn.amount * 0.09);
    const sgst = Math.round(txn.amount * 0.09);
    const totalAmount = txn.amount + cgst + sgst;

    doc.setFont("Helvetica", "bold");
    doc.text("Subtotal:", 120, 117);
    doc.setFont("Helvetica", "normal");
    doc.text(`INR ${txn.amount.toLocaleString()}`, 160, 117);

    doc.text("CGST (9%):", 120, 123);
    doc.text(`INR ${cgst.toLocaleString()}`, 160, 123);
    doc.text("SGST (9%):", 120, 129);
    doc.text(`INR ${sgst.toLocaleString()}`, 160, 129);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(primaryColor);
    doc.text("Total:", 120, 137);
    doc.text(`INR ${totalAmount.toLocaleString()}`, 160, 137);

    // Footer
    doc.setTextColor(darkColor);
    doc.setFontSize(8);
    doc.setFont("Helvetica", "bold");
    doc.text("TERMS & CONDITIONS", 20, 160);
    doc.setFont("Helvetica", "normal");
    doc.text("1. All sales are subject to standard marketplace return policies.", 20, 165);
    doc.text("2. InkVibe commission is processed separately at the platform level.", 20, 170);
    doc.text(
      "3. This is a computer-generated invoice and requires no physical signature.",
      20,
      175,
    );

    doc.save(`invoice_${txn.order}.pdf`);
  };

  // PDF generator for Payout receipts
  const generatePayoutPDF = (payoutId, amount) => {
    const doc = new jsPDF();

    const primaryColor = "#7C3AED";
    const darkColor = "#1F2937";
    const lightGray = "#F3F4F6";
    const borderGray = "#E5E7EB";

    // Brand Name
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(primaryColor);
    doc.text("INKVIBE", 20, 20);

    doc.setFontSize(8);
    doc.setTextColor(darkColor);
    doc.setFont("Helvetica", "normal");
    doc.text("CLEARINGS PORTAL", 20, 25);

    doc.setFontSize(16);
    doc.setFont("Helvetica", "bold");
    doc.text("PAYOUT RECEIPT", 120, 20);

    doc.setDrawColor(borderGray);
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);

    // Vendor info
    doc.setFontSize(10);
    doc.setFont("Helvetica", "bold");
    doc.text("BENEFICIARY (VENDOR):", 20, 40);
    doc.setFont("Helvetica", "normal");
    doc.text("Inkwell Press", 20, 46);
    doc.text("GSTIN: 22AAAAA0000A1Z5", 20, 52);
    doc.text("Mumbai, Maharashtra, India", 20, 58);

    // Issuer Info
    doc.setFont("Helvetica", "bold");
    doc.text("ISSUER PLATFORM:", 110, 40);
    doc.setFont("Helvetica", "normal");
    doc.text("InkVibe Technologies Private Limited", 110, 46);
    doc.text("Email: finance@inkvibe.in", 110, 52);
    doc.text("Bengaluru, Karnataka, India", 110, 58);

    // Payout details
    doc.line(20, 65, 190, 65);
    doc.setFont("Helvetica", "bold");
    doc.text("Payout Request Ref:", 20, 73);
    doc.setFont("Helvetica", "normal");
    doc.text(payoutId, 65, 73);

    doc.setFont("Helvetica", "bold");
    doc.text("Request Date:", 20, 79);
    doc.setFont("Helvetica", "normal");
    doc.text(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      65,
      79,
    );

    doc.setFont("Helvetica", "bold");
    doc.text("Status:", 110, 73);
    doc.setFont("Helvetica", "normal");
    doc.text("PROCESSING", 130, 73);

    doc.setFont("Helvetica", "bold");
    doc.text("Est. Settlement:", 110, 79);
    doc.setFont("Helvetica", "normal");
    doc.text("Within 3 Business Days", 145, 79);

    // Table
    doc.setFillColor(lightGray);
    doc.rect(20, 88, 170, 8, "F");
    doc.setFont("Helvetica", "bold");
    doc.text("Description", 22, 93);
    doc.text("Settled Balance", 160, 93);

    doc.setFont("Helvetica", "normal");
    doc.text("Settlement of completed marketplace orders (Total)", 22, 103);
    doc.text(`INR ${amount.toLocaleString()}`, 160, 103);
    doc.line(20, 107, 190, 107);

    // Summary block
    doc.setFont("Helvetica", "bold");
    doc.text("Gross Payout Amount:", 110, 117);
    doc.setFont("Helvetica", "normal");
    doc.text(`INR ${amount.toLocaleString()}`, 160, 117);

    doc.text("Processing Fees:", 110, 123);
    doc.text("INR 0", 160, 123);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(primaryColor);
    doc.text("Net Settlement:", 110, 131);
    doc.text(`INR ${amount.toLocaleString()}`, 160, 131);

    // Bottom notes
    doc.setTextColor(darkColor);
    doc.setFontSize(8);
    doc.setFont("Helvetica", "bold");
    doc.text("IMPORTANT NOTICE", 20, 155);
    doc.setFont("Helvetica", "normal");
    doc.text("1. Payout will be credited to the registered bank account of Elite Studio.", 20, 160);
    doc.text(
      "2. Please allow up to 72 bank hours for the credit to reflect in your account.",
      20,
      165,
    );
    doc.text("3. For disputes, contact finance@inkvibe.in quoting the Ref No.", 20, 170);

    doc.save(`payout_receipt_${payoutId}.pdf`);
  };

  const handleRequestPayout = () => {
    if (availableBalance <= 0) {
      toast.error("No available balance for payout request.");
      return;
    }
    const ref = `PAY-REF-${Math.floor(100000 + Math.random() * 900000)}`;
    setPayoutRef(ref);
    setPayoutRequested(true);
    toast.success(`Payout of ₹${availableBalance.toLocaleString()} requested successfully!`);
    // Automatically trigger payout receipt download
    generatePayoutPDF(ref, availableBalance);
  };

  const handleDownloadPayoutReceipt = () => {
    if (!payoutRef) return;
    generatePayoutPDF(payoutRef, availableBalance);
  };

  const metrics = [
    {
      label: "Total Earnings",
      value: `₹${totalEarnings.toLocaleString()}`,
      icon: IndianRupee,
      color: "bg-success/15 text-success",
    },
    {
      label: "This Month",
      value: `₹${thisMonthEarnings.toLocaleString()}`,
      icon: TrendingUp,
      color: "bg-primary/10 text-primary",
    },
    {
      label: "Pending Settlement",
      value: `₹${pendingSum.toLocaleString()}`,
      icon: Wallet,
      color: "bg-warning/15 text-warning",
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Financial Management</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <Card key={m.label} className="p-5">
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${m.color}`}
            >
              <m.icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold">{m.value}</div>
            <div className="text-sm text-muted-foreground">{m.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-5 md:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Transaction history</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Txn ID</th>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t.id} className="border-t">
                    <td className="py-3 font-mono text-xs">{t.id}</td>
                    <td className="font-mono text-xs">{t.order}</td>
                    <td>{t.date}</td>
                    <td className="font-semibold">₹{t.amount.toLocaleString()}</td>
                    <td>
                      <Badge
                        variant={t.status === "settled" ? "secondary" : "default"}
                        className="capitalize"
                      >
                        {t.status}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => generateInvoicePDF(t)}
                        className="hover:text-primary transition-all duration-200"
                      >
                        <Download className="mr-1 h-3 w-3" /> PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold">Request Payout</h3>
          <p className="mt-2 text-sm text-muted-foreground">Available balance</p>
          <div className="mt-1 text-3xl font-bold text-primary">
            ₹{payoutRequested ? "0" : availableBalance.toLocaleString()}
          </div>
          {payoutRequested ? (
            <Button
              className="mt-4 w-full flex items-center justify-center gap-1.5"
              variant="outline"
              onClick={handleDownloadPayoutReceipt}
            >
              <Download className="h-4 w-4" /> Download Payout Receipt
            </Button>
          ) : (
            <Button
              className="mt-4 w-full"
              onClick={handleRequestPayout}
              disabled={availableBalance <= 0}
            >
              Request Payout
            </Button>
          )}
          <div className="mt-4 text-xs text-muted-foreground">
            Settlements processed within 3 business days.
          </div>
        </Card>
      </div>
    </div>
  );
}
