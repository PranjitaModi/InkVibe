import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, MapPin, CreditCard, PartyPopper } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { createOrderFn } from "@/lib/backend";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — InkVibe" }] }),
  component: CheckoutPage,
});

const steps = [
  { id: 1, name: "Address", icon: MapPin },
  { id: 2, name: "Payment", icon: CreditCard },
  { id: 3, name: "Confirmation", icon: PartyPopper },
];

function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [orderSummary, setOrderSummary] = useState(null);
  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    alternatePhone: "",
    email: "",
    pincode: "",
    address: "",
    company: "",
    city: "",
    state: "",
    landmark: "",
  });
  const [checkoutError, setCheckoutError] = useState("");
  const { items, subtotal, gst, total, clearCart } = useCart();

  if (items.length === 0 && step !== 3) {
    return (
      <StorefrontLayout>
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className="text-3xl font-bold">Nothing to checkout</h1>
          <p className="mt-3 text-muted-foreground">
            Add a product to your cart before continuing.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to="/">
              <Button>Shop products</Button>
            </Link>
            <Link to="/cart">
              <Button variant="outline">View cart</Button>
            </Link>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-4xl px-4 py-10">
        {/* Stepper */}
        <div className="mb-10 flex items-center justify-between">
          {steps.map((s, i) => (
            <div key={s.id} className="flex flex-1 items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${step >= s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
              >
                {step > s.id ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <s.icon className="h-5 w-5" />
                )}
              </div>
              <div className="ml-3 hidden sm:block">
                <div className="text-xs text-muted-foreground">Step {s.id}</div>
                <div
                  className={`text-sm font-semibold ${step >= s.id ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {s.name}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-3 h-1 flex-1 rounded ${step > s.id ? "bg-primary" : "bg-border"}`}
                />
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold">Shipping address</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Full name *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, fullName: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Company Name (Optional)</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.company}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, company: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, phone: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Alternate Phone (Optional)</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.alternatePhone}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, alternatePhone: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.email}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, email: e.target.value }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">Street Address *</label>
                <textarea
                  className="w-full rounded-lg border bg-background p-3 text-sm"
                  rows={2}
                  value={shipping.address}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, address: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Pincode *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.pincode}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, pincode: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">City *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.city}
                  onChange={(e) => setShipping((current) => ({ ...current, city: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">State *</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.state}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, state: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Landmark (Optional)</label>
                <input
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
                  value={shipping.landmark}
                  onChange={(e) =>
                    setShipping((current) => ({ ...current, landmark: e.target.value }))
                  }
                />
              </div>
            </div>
            {checkoutError && <p className="mt-4 text-sm text-destructive">{checkoutError}</p>}
            <Button
              className="mt-6 w-full md:w-auto"
              onClick={() => {
                if (
                  !shipping.fullName.trim() ||
                  !shipping.phone.trim() ||
                  !shipping.email.trim() ||
                  !shipping.pincode.trim() ||
                  !shipping.address.trim() ||
                  !shipping.city.trim() ||
                  !shipping.state.trim()
                ) {
                  setCheckoutError(
                    "Please fill all required shipping details (*) before continuing.",
                  );
                  return;
                }
                setCheckoutError("");
                setStep(2);
              }}
              size="lg"
            >
              Continue to Payment
            </Button>
          </Card>
        )}

        {step === 2 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold">Payment method</h2>
            <div className="mt-5 space-y-3">
              {[
                "UPI / GPay / PhonePe",
                "Credit / Debit Card",
                "Net Banking",
                "Razorpay Wallet",
              ].map((m, i) => (
                <label
                  key={m}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:border-primary"
                >
                  <input
                    type="radio"
                    name="pay"
                    defaultChecked={i === 0}
                    className="text-primary"
                  />
                  <span className="font-medium">{m}</span>
                </label>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                onClick={async () => {
                  const order = await createOrderFn({ data: { items } });
                  setOrderSummary({
                    subtotal: order.subtotal,
                    gst: order.gst,
                    total: order.total,
                    reference: order.id,
                  });
                  setStep(3);
                  clearCart();
                }}
                size="lg"
                className="flex-1"
              >
                Pay ₹{total.toLocaleString()}
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card className="p-10 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <h2 className="mt-5 text-3xl font-bold">Order placed! 🎉</h2>
            <p className="mt-2 text-muted-foreground">
              Order #{orderSummary?.reference ?? "IV-10246"} confirmed. Estimated delivery: 4–5
              days.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/account">
                <Button>Track Order</Button>
              </Link>
              <Link to="/">
                <Button variant="outline">Continue Shopping</Button>
              </Link>
            </div>
            <div className="mt-6 text-sm text-muted-foreground">
              Charged subtotal ₹{(orderSummary?.subtotal ?? subtotal).toLocaleString()}.
            </div>
          </Card>
        )}
      </div>
    </StorefrontLayout>
  );
}
