import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo, useRef, useEffect } from "react";
import {
  Star,
  Upload,
  ShieldCheck,
  Truck,
  CheckCircle2,
  FileText,
  X,
  CheckCircle,
  MapPin,
  Loader2,
} from "lucide-react";
import { StorefrontLayout } from "@/components/storefront-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getProductFn } from "@/lib/backend";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => ({ product: await getProductFn({ data: { slug: params.slug } }) }),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} — InkVibe` },
          { name: "description", content: loaderData.product.description },
          { property: "og:title", content: loaderData.product.name },
          { property: "og:description", content: loaderData.product.description },
          { property: "og:image", content: loaderData.product.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <StorefrontLayout>
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="text-3xl font-bold">Product not found</h1>
        <Link to="/" className="mt-4 inline-block text-primary">
          ← Back to home
        </Link>
      </div>
    </StorefrontLayout>
  ),
});

function ProductPage() {
  const navigate = useNavigate();
  const { product } = Route.useLoaderData();
  const { addItem } = useCart();
  const [qty, setQty] = useState(product.quantityOptions[0] ?? 1);
  const [size, setSize] = useState(product.sizes[0]);
  const [finish, setFinish] = useState(product.finishes[0] ?? "");
  const [turnaround, setTurnaround] = useState(product.turnarounds[0]);
  const [printSides, setPrintSides] = useState("Single Side");
  const [customWidth, setCustomWidth] = useState("");
  const [customHeight, setCustomHeight] = useState("");
  const [notes, setNotes] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const fileInputRef = useRef(null);
  const [artwork, setArtwork] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [pincode, setPincode] = useState("");
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState(null);

  const checkDelivery = () => {
    const trimmed = pincode.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setDeliveryStatus({
        checked: true,
        deliverable: false,
        message: "Please enter a valid 6-digit pincode.",
      });
      return;
    }
    setCheckingPincode(true);
    setTimeout(() => {
      setCheckingPincode(false);
      // Mock list of deliverable pincodes
      const served = [
        "400001",
        "400002",
        "400003",
        "400052",
        "400099",
        "110001",
        "560001",
        "600001",
        "700001",
        "500001",
      ];
      if (served.includes(trimmed)) {
        setDeliveryStatus({
          checked: true,
          deliverable: true,
          message: "✓ Deliverable: Express shipping available to this address.",
        });
      } else {
        setDeliveryStatus({
          checked: true,
          deliverable: false,
          message: "✗ Not Deliverable: Standard delivery is not active for this pincode.",
        });
      }
    }, 600);
  };

  const supportsDimensions = ["signage-display", "photo-personal"].includes(product.category);
  const supportsPrintSides = [
    "business-essentials",
    "marketing-materials",
    "office-supplies",
    "seasonal-events",
  ].includes(product.category);

  useEffect(() => {
    return () => {
      if (artwork?.previewUrl) URL.revokeObjectURL(artwork.previewUrl);
    };
  }, [artwork?.previewUrl]);

  useEffect(() => {
    if (product.slug === "biz-cards" || product.slug === "visiting-cards") {
      setCustomWidth("85");
      setCustomHeight("55");
      setSize("Standard (85x55 mm)");
    }
  }, [product.slug]);

  const ACCEPTED = [".pdf", ".ai", ".psd", ".png", ".jpg", ".jpeg"];
  const MAX_BYTES = 50 * 1024 * 1024;

  const handleFiles = (files) => {
    setFileError(null);
    const file = files?.[0];
    if (!file) return;
    const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
    if (!ACCEPTED.includes(ext)) {
      setFileError("Unsupported format. Use PDF, AI, PSD, PNG or JPG.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError("File too large. Maximum 50 MB.");
      return;
    }
    if (artwork?.previewUrl) URL.revokeObjectURL(artwork.previewUrl);
    const previewUrl =
      file.type.startsWith("image/") ||
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")
        ? URL.createObjectURL(file)
        : null;
    setArtwork({ file, previewUrl });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const onChange = (e) => {
    handleFiles(e.target.files);
    e.target.value = "";
  };

  const removeArtwork = () => {
    if (artwork?.previewUrl) URL.revokeObjectURL(artwork.previewUrl);
    setArtwork(null);
    setFileError(null);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const clampQuantity = (next) => {
    if (!Number.isFinite(next)) return qty;
    return Math.max(1, Math.round(next));
  };

  const sizeMul =
    product.sizes.indexOf(size) === 0 ? 1 : product.sizes.indexOf(size) === 1 ? 1.4 : 1.9;
  const finishMul = finish === "Matte" ? 1 : finish === "Glossy" ? 1.1 : 1.25;

  const total = useMemo(() => {
    const subtotal = product.basePrice * (qty / 50) * sizeMul * finishMul * turnaround.multiplier;
    const gst = 0;
    return { subtotal: Math.round(subtotal), gst: Math.round(gst), total: Math.round(subtotal) };
  }, [product.basePrice, qty, sizeMul, finishMul, turnaround.multiplier]);

  const gallery = product.images.length > 0 ? product.images : [product.image];

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-4 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>{" "}
          /{" "}
          <Link
            to="/category/$slug"
            params={{ slug: product.category }}
            className="hover:text-primary capitalize"
          >
            {product.category.replace(/-/g, " ")}
          </Link>{" "}
          / <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <Card className="overflow-hidden p-0">
              <div className="relative aspect-square bg-muted">
                <img
                  src={gallery[activeImg]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                {product.badge && (
                  <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground">
                    {product.badge}
                  </Badge>
                )}
              </div>
            </Card>
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2">
                {gallery.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${activeImg === i ? "border-primary" : "border-transparent"}`}
                  >
                    <img src={g} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-warning text-warning" />
                <span className="font-semibold">{product.rating.toFixed(1)}</span>
                <span className="text-muted-foreground">({product.reviews} reviews)</span>
              </div>
              <span className="text-muted-foreground">•</span>
              <span className="text-success font-medium">In stock</span>
            </div>
            <p className="mt-4 text-muted-foreground">{product.description}</p>

            <Card className="mt-6 space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">Quantity</label>
                <div className="flex flex-wrap gap-2">
                  {product.quantityOptions.map((q) => (
                    <button
                      key={q}
                      onClick={() => setQty(q)}
                      className={`rounded-lg border px-4 py-2 text-sm font-medium transition-base ${qty === q ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setQty((current) => clampQuantity(current - 1))}
                  >
                    -
                  </Button>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={qty}
                    onChange={(e) => setQty(clampQuantity(Number(e.target.value)))}
                    className="h-9 w-28 rounded-lg border bg-background px-2 text-sm"
                  />

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setQty((current) => clampQuantity(current + 1))}
                  >
                    +
                  </Button>
                  <span className="text-xs text-muted-foreground">Custom quantity allowed</span>
                </div>
              </div>
              {product.slug === "biz-cards" || product.slug === "visiting-cards" ? (
                <div>
                  <label className="mb-2 block text-sm font-semibold">Card Size</label>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {[
                      { label: "Standard (85x55 mm)", w: "85", h: "55" },
                      { label: "Square (65x65 mm)", w: "65", h: "65" },
                      { label: "Slim (85x40 mm)", w: "85", h: "40" },
                    ].map((s) => (
                      <button
                        key={s.label}
                        onClick={() => {
                          setCustomWidth(s.w);
                          setCustomHeight(s.h);
                          setSize(s.label);
                        }}
                        className={`rounded-lg border px-4 py-2 text-sm transition-base ${customWidth === s.w && customHeight === s.h ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border hover:border-primary"}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <input
                      placeholder="Width"
                      value={customWidth}
                      onChange={(e) => {
                        setCustomWidth(e.target.value);
                        setSize("Custom");
                      }}
                      className="h-10 rounded-lg border bg-background px-3 text-sm"
                    />

                    <input
                      placeholder="Height"
                      value={customHeight}
                      onChange={(e) => {
                        setCustomHeight(e.target.value);
                        setSize("Custom");
                      }}
                      className="h-10 rounded-lg border bg-background px-3 text-sm"
                    />

                    <div className="flex items-center rounded-lg border px-3 text-sm text-muted-foreground">
                      mm
                    </div>
                  </div>
                </div>
              ) : (
                product.sizes.length > 0 && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Size</label>
                    <div className="flex gap-2">
                      {product.sizes.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSize(s)}
                          className={`rounded-lg border px-4 py-2 text-sm transition-base ${size === s ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border"}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}
              {product.finishes.length > 0 ? (
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Finish <span className="text-muted-foreground">(required when offered)</span>
                  </label>
                  <div className="flex gap-2">
                    {product.finishes.map((f) => (
                      <button
                        key={f}
                        onClick={() => setFinish(f)}
                        className={`rounded-lg border px-4 py-2 text-sm transition-base ${finish === f ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border"}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                  Finish not applicable for this product.
                </div>
              )}
              {product.turnarounds.length > 0 && (
                <div>
                  <label className="mb-2 block text-sm font-semibold">Turnaround</label>
                  <div className="space-y-2">
                    {product.turnarounds.map((t) => (
                      <button
                        key={t.label}
                        onClick={() => setTurnaround(t)}
                        className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-sm transition-base ${turnaround.label === t.label ? "border-primary bg-primary/5" : "border-border"}`}
                      >
                        <span className="font-medium">{t.label}</span>
                        <span className="text-muted-foreground">×{t.multiplier}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {supportsPrintSides && (
                <div>
                  <label className="mb-2 block text-sm font-semibold">Print sides</label>
                  <div className="flex gap-2">
                    {["Single Side", "Double Side"].map((side) => (
                      <button
                        key={side}
                        onClick={() => setPrintSides(side)}
                        className={`rounded-lg border px-4 py-2 text-sm transition-base ${printSides === side ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border"}`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {supportsDimensions && (
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Custom dimensions (optional)
                  </label>
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <input
                      placeholder="Width"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      className="h-10 rounded-lg border bg-background px-3 text-sm"
                    />

                    <input
                      placeholder="Height"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      className="h-10 rounded-lg border bg-background px-3 text-sm"
                    />

                    <div className="flex items-center rounded-lg border px-3 text-sm text-muted-foreground">
                      ft
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Contact Details <span className="text-muted-foreground">(for order queries)</span>
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    placeholder="Contact Name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  />

                  <input
                    placeholder="Phone Number / Email"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Special instructions (optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mention preferred color profile, packaging notes, or reference details"
                  className="w-full rounded-lg border bg-background p-3 text-sm"
                />
              </div>

              {/* Upload */}
              <div>
                <div className="mb-1 text-sm font-semibold">
                  Artwork{" "}
                  {product.artworkRequired ? (
                    <span className="text-destructive">*</span>
                  ) : (
                    <span className="text-muted-foreground">(optional)</span>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.ai,.psd,.png,.jpg,.jpeg,image/png,image/jpeg,application/pdf"
                  className="hidden"
                  onChange={onChange}
                />

                {!artwork ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={onDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                    }}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-base ${dragActive ? "border-primary bg-primary-soft" : "border-primary/40 bg-primary-soft/40 hover:border-primary hover:bg-primary-soft/70"}`}
                  >
                    <Upload className="mx-auto h-8 w-8 text-primary" />
                    <div className="mt-2 text-sm font-semibold">Upload artwork</div>
                    <p className="mt-1 text-xs text-muted-foreground">{product.artworkHint}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      Choose file
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-success/40 bg-success/5 p-4">
                      <div className="flex items-start gap-3">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border bg-muted">
                          {artwork.previewUrl ? (
                            <>
                              {artwork.file.type === "application/pdf" ||
                              artwork.file.name.toLowerCase().endsWith(".pdf") ? (
                                <iframe
                                  src={`${artwork.previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                                  title="PDF Thumbnail"
                                  className="h-full w-full pointer-events-none border-0"
                                  style={{
                                    transform: "scale(0.2)",
                                    transformOrigin: "0 0",
                                    width: "500%",
                                    height: "500%",
                                  }}
                                />
                              ) : (
                                <img
                                  src={artwork.previewUrl}
                                  alt={artwork.file.name}
                                  className="h-full w-full object-cover"
                                />
                              )}
                              {/* Bleed guide overlay */}
                              <div className="pointer-events-none absolute inset-1 rounded-sm border border-dashed border-primary/70" />
                            </>
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <FileText className="h-8 w-8 text-primary" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                            <span className="truncate text-sm font-semibold">
                              {artwork.file.name}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatSize(artwork.file.size)} • Ready to print
                          </p>
                          <div className="mt-2 flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              Replace
                            </Button>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 flex-shrink-0"
                          onClick={removeArtwork}
                          aria-label="Remove file"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {artwork.previewUrl && (
                      <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
                        {artwork.file.type === "application/pdf" ||
                        artwork.file.name.toLowerCase().endsWith(".pdf") ? (
                          <iframe
                            src={artwork.previewUrl}
                            title="PDF Preview"
                            className="w-full h-[400px] border-0"
                          />
                        ) : (
                          <img
                            src={artwork.previewUrl}
                            alt={artwork.file.name}
                            className="w-full h-auto object-contain max-h-[400px]"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}
                {fileError && <p className="mt-2 text-xs text-destructive">{fileError}</p>}
                {actionError && <p className="mt-2 text-xs text-destructive">{actionError}</p>}
              </div>

              {/* Pincode Checker */}
              <div className="border-t border-border pt-4">
                <label className="mb-2 block text-sm font-semibold">Delivery Availability</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      placeholder="Enter 6-digit pincode"
                      value={pincode}
                      maxLength={6}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setPincode(val);
                        setDeliveryStatus(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          checkDelivery();
                        }
                      }}
                      className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-4 text-xs font-semibold"
                    disabled={checkingPincode}
                    onClick={checkDelivery}
                  >
                    {checkingPincode ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Check"}
                  </Button>
                </div>
                {deliveryStatus && (
                  <p
                    className={`mt-2.5 text-xs font-medium ${deliveryStatus.deliverable ? "text-success" : "text-destructive"}`}
                  >
                    {deliveryStatus.message}
                  </p>
                )}
              </div>
            </Card>

            {/* Price summary */}
            <Card className="mt-5 bg-primary text-primary-foreground p-5">
              <div className="flex items-baseline justify-between text-sm">
                <span>Subtotal</span>
                <span>₹{total.subtotal.toLocaleString()}</span>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-white/20 pt-3">
                <span className="text-sm">Total</span>
                <span className="text-3xl font-bold">₹{total.total.toLocaleString()}</span>
              </div>
              {actionError && (
                <div className="mt-4 rounded-lg bg-red-500/20 border border-red-500/50 p-3 text-center text-sm font-semibold text-white">
                  {actionError}
                </div>
              )}
              <Button
                size="lg"
                className="mt-4 w-full bg-white text-primary hover:bg-white/90 shadow-md font-bold text-base border-none"
                style={{ backgroundColor: "#ffffff", color: "var(--color-primary)" }}
                onClick={() => {
                  if (product.artworkRequired && !artwork) {
                    setActionError("Please upload your artwork before adding to cart.");
                    return;
                  }
                  setActionError(null);
                  addItem({
                    product,
                    quantity: qty,
                    size,
                    finish,
                    turnaround,
                    artwork: artwork
                      ? {
                          name: artwork.file.name,
                          size: artwork.file.size,
                          type: artwork.file.type || "application/octet-stream",
                        }
                      : null,
                    customization: {
                      printSides: supportsPrintSides ? printSides : undefined,
                      dimensions:
                        (supportsDimensions ||
                          product.slug === "biz-cards" ||
                          product.slug === "visiting-cards") &&
                        customWidth.trim() &&
                        customHeight.trim()
                          ? {
                              width: customWidth.trim(),
                              height: customHeight.trim(),
                              unit: supportsDimensions ? "ft" : "mm",
                            }
                          : null,
                      notes: notes.trim() || undefined,
                      contactName: contactName.trim() || undefined,
                      contactPhone: contactPhone.trim() || undefined,
                    },
                  });
                  navigate({ to: "/cart" });
                }}
              >
                Add to Cart
              </Button>
              <Button
                size="lg"
                className="mt-3 w-full border-2 border-white bg-transparent text-white hover:bg-white/10 font-bold text-base shadow-sm"
                style={{ backgroundColor: "transparent" }}
                onClick={() => {
                  if (product.artworkRequired && !artwork) {
                    setActionError("Please upload your artwork before checkout.");
                    return;
                  }
                  setActionError(null);
                  addItem({
                    product,
                    quantity: qty,
                    size,
                    finish,
                    turnaround,
                    artwork: artwork
                      ? {
                          name: artwork.file.name,
                          size: artwork.file.size,
                          type: artwork.file.type || "application/octet-stream",
                        }
                      : null,
                    customization: {
                      printSides: supportsPrintSides ? printSides : undefined,
                      dimensions:
                        (supportsDimensions ||
                          product.slug === "biz-cards" ||
                          product.slug === "visiting-cards") &&
                        customWidth.trim() &&
                        customHeight.trim()
                          ? {
                              width: customWidth.trim(),
                              height: customHeight.trim(),
                              unit: supportsDimensions ? "ft" : "mm",
                            }
                          : null,
                      notes: notes.trim() || undefined,
                      contactName: contactName.trim() || undefined,
                      contactPhone: contactPhone.trim() || undefined,
                    },
                  });
                  navigate({ to: "/checkout" });
                }}
              >
                Buy Now
              </Button>
            </Card>

            <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-lg bg-surface p-3">
                <ShieldCheck className="mx-auto mb-1 h-5 w-5 text-primary" />
                Quality assured
              </div>
              <div className="rounded-lg bg-surface p-3">
                <Truck className="mx-auto mb-1 h-5 w-5 text-primary" />
                Fast delivery
              </div>
              <div className="rounded-lg bg-surface p-3">
                <CheckCircle2 className="mx-auto mb-1 h-5 w-5 text-primary" />
                Free reprint*
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile CTA */}
      <div className="sticky bottom-0 z-30 border-t bg-card/95 p-3 backdrop-blur md:hidden">
        {actionError && (
          <div className="mb-3 rounded-lg bg-destructive/10 p-2 text-center text-xs font-semibold text-destructive border border-destructive/20">
            {actionError}
          </div>
        )}
        <div className="flex items-center gap-3">
          <div>
            <div className="text-xs text-muted-foreground">Total</div>
            <div className="text-xl font-bold text-primary">₹{total.total.toLocaleString()}</div>
          </div>
          <Button
            className="flex-1 font-bold shadow-md"
            style={{ backgroundColor: "var(--color-primary)", color: "white" }}
            size="lg"
            onClick={() => {
              if (product.artworkRequired && !artwork) {
                setActionError("Please upload your artwork before adding to cart.");
                return;
              }
              setActionError(null);
              addItem({
                product,
                quantity: qty,
                size,
                finish,
                turnaround,
                artwork: artwork
                  ? {
                      name: artwork.file.name,
                      size: artwork.file.size,
                      type: artwork.file.type || "application/octet-stream",
                    }
                  : null,
                customization: {
                  printSides: supportsPrintSides ? printSides : undefined,
                  dimensions:
                    (supportsDimensions ||
                      product.slug === "biz-cards" ||
                      product.slug === "visiting-cards") &&
                    customWidth.trim() &&
                    customHeight.trim()
                      ? {
                          width: customWidth.trim(),
                          height: customHeight.trim(),
                          unit: supportsDimensions ? "ft" : "mm",
                        }
                      : null,
                  notes: notes.trim() || undefined,
                  contactName: contactName.trim() || undefined,
                  contactPhone: contactPhone.trim() || undefined,
                },
              });
              navigate({ to: "/cart" });
            }}
          >
            Add to Cart
          </Button>
        </div>
      </div>
    </StorefrontLayout>
  );
}
