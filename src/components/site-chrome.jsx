import { Link, useNavigate } from "@tanstack/react-router";
import { Printer, ShoppingCart, User, Menu, Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { allProducts, categories } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { subscribeNewsletterFn } from "@/lib/backend";
import { toast } from "sonner";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { itemCount } = useCart();
  return (
    <header className="sticky top-0 z-40 glass-nav shadow-[0_12px_44px_-22px_oklch(0.56_0.24_290_/_0.3)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden glass-chip">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 glass-strong border-white/50">
            <div className="mt-8 space-y-1">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  to="/category/$slug"
                  params={{ slug: c.slug }}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-3 py-3 text-sm font-medium transition-base hover:bg-accent/75 hover:text-accent-foreground"
                >
                  {c.name}
                </Link>
              ))}
              <div className="my-3 border-t" />
              <Link
                to="/vendor"
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-3 text-sm font-medium transition-base hover:bg-accent/75 hover:text-accent-foreground"
              >
                Print Studio Workshop
              </Link>
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-3 text-sm font-medium transition-base hover:bg-accent/75 hover:text-accent-foreground"
              >
                Hub Controller
              </Link>
              <Link
                to="/superadmin"
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-3 text-sm font-medium transition-base hover:bg-accent/75 hover:text-accent-foreground"
              >
                HQ Dashboard
              </Link>
              <div className="my-3 border-t" />
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-3 text-sm font-medium transition-base hover:bg-accent/75 hover:text-accent-foreground"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                onClick={() => setOpen(false)}
                className="block rounded-2xl glass-tint px-3 py-3 text-sm font-semibold text-primary-foreground"
              >
                Create Creator Account
              </Link>
            </div>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl glass-tint text-primary-foreground">
            <Printer className="h-5 w-5 animate-pulse" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            InkVibe
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {categories.slice(0, 5).map((c) => (
            <Link
              key={c.slug}
              to="/category/$slug"
              params={{ slug: c.slug }}
              className="rounded-2xl px-3 py-2 text-sm font-medium text-foreground/80 transition-base hover:bg-accent/70 hover:text-accent-foreground"
              activeProps={{
                className:
                  "rounded-2xl px-3 py-2 text-sm font-semibold text-primary-foreground bg-primary shadow-[0_10px_28px_-14px_oklch(0.56_0.24_290_/_0.5)]",
              }}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex glass-chip"
            onClick={() => {
              const query = window.prompt("Search products or categories");
              if (!query) return;

              const normalized = query.trim().toLowerCase();
              const product = allProducts.find(
                (entry) =>
                  entry.name.toLowerCase().includes(normalized) || entry.slug.includes(normalized),
              );
              if (product) {
                navigate({ to: "/product/$slug", params: { slug: product.slug } });
                return;
              }

              const category = categories.find(
                (entry) =>
                  entry.name.toLowerCase().includes(normalized) || entry.slug.includes(normalized),
              );
              if (category) {
                navigate({ to: "/category/$slug", params: { slug: category.slug } });
                return;
              }

              window.alert("No matching product or category found.");
            }}
          >
            <Search className="h-5 w-5" />
          </Button>
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative glass-chip">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {itemCount}
              </span>
            </Button>
          </Link>
          <Link to="/login" className="hidden md:inline-flex">
            <Button variant="ghost" size="sm" className="glass-chip">
              Sign in
            </Button>
          </Link>
          <Link to="/signup" className="hidden md:inline-flex">
            <Button size="sm" className="glass-tint">
              Sign up
            </Button>
          </Link>
          <Link to="/account" className="md:hidden">
            <Button variant="ghost" size="icon" className="glass-chip">
              <User className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <footer className="mt-20 glass-subtle border-t border-white/40 shadow-[0_-14px_42px_-24px_oklch(0.56_0.24_290_/_0.3)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl glass-tint text-primary-foreground">
              <Printer className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              InkVibe
            </span>
          </div>
          <p className="mt-3 text-sm text-foreground/80">
            India&apos;s premier creative print network. Connecting creators with elite print
            studios.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-foreground/80">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link to="/category/$slug" params={{ slug: c.slug }} className="hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li>
              <Link to="/vendor" className="hover:text-primary">
                Join as Print Studio
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-primary">
                Hub Controller
              </Link>
            </li>
            <li>
              <a
                href="mailto:hello@inkvibe.in?subject=About%20InkVibe"
                className="hover:text-primary"
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="mailto:support@inkvibe.in?subject=Contact%20InkVibe"
                className="hover:text-primary"
              >
                Contact Support
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Newsletter</h4>
          <p className="mb-3 text-sm text-foreground/80">Get 10% off your first order.</p>
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const trimmedEmail = newsletterEmail.trim();
              if (!trimmedEmail) {
                setNewsletterStatus("Enter an email address first.");
                toast.error("Please enter an email address.");
                return;
              }

              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(trimmedEmail)) {
                setNewsletterStatus("Please enter a valid email address.");
                toast.error("Invalid email address.");
                return;
              }

              setIsSubmitting(true);
              setNewsletterStatus("");
              try {
                await subscribeNewsletterFn({ data: { email: trimmedEmail } });
                setNewsletterStatus("Thanks for subscribing!");
                toast.success("Successfully subscribed to newsletter!");
                setNewsletterEmail("");
              } catch (error) {
                setNewsletterStatus("Failed to subscribe. Please try again.");
                toast.error("Subscription failed. Please try again.");
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <input
              className="glass h-10 flex-1 rounded-2xl px-3 text-sm"
              placeholder="Email address"
              type="email"
              value={newsletterEmail}
              disabled={isSubmitting}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                setNewsletterStatus("");
              }}
            />

            <Button className="glass-tint" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join"}
            </Button>
          </form>
          {newsletterStatus && (
            <p
              className={`mt-2 text-xs font-medium ${newsletterStatus.includes("Thanks") ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}
            >
              {newsletterStatus}
            </p>
          )}
        </div>
      </div>
      <div className="border-t py-5 text-center text-xs text-foreground/80">
        © {new Date().getFullYear()} InkVibe. All rights reserved.
      </div>
    </footer>
  );
}
