import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Printer,
  Mail,
  Lock,
  ShieldCheck,
  Store,
  User as UserIcon,
  ArrowRight,
  Loader2,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { loginFn, googleLoginFn } from "@/lib/backend";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — InkVibe" }] }),
  component: LoginPage,
});

const roles = [
  {
    value: "customer",
    label: "Creator",
    icon: UserIcon,
    dest: "/account",
    hint: "Track orders, manage your canvas designs",
  },
  {
    value: "vendor",
    label: "Print Studio",
    icon: Store,
    dest: "/vendor",
    hint: "Manage live jobs, catalog & partner settlements",
  },
  {
    value: "admin",
    label: "Hub Controller",
    icon: UserCheck,
    dest: "/admin",
    hint: "Moderate print studio onboarding, SLA compliance & clearing settlements queue",
  },
  {
    value: "superadmin",
    label: "Network Director",
    icon: ShieldCheck,
    dest: "/superadmin",
    hint: "Oversee the entire InkVibe print network",
  },
];

const destinationByRole = {
  customer: "/account",
  vendor: "/vendor",
  admin: "/admin",
  superadmin: "/superadmin",
};

function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGoogleDialogOpen, setIsGoogleDialogOpen] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const active = roles.find((r) => r.value === role);

  const handleSocialLogin = () => {
    setIsGoogleDialogOpen(true);
    setGoogleError("");
    setError("");
  };

  const handleGoogleLoginSubmit = async (selectedEmail) => {
    setIsGoogleLoading(true);
    setGoogleError("");

    const toastId = toast.loading(`Connecting to Google...`);

    try {
      // Simulate real social sign-in/OAuth redirection delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const result = await googleLoginFn({
        data: {
          email: selectedEmail.trim(),
          role: role,
        },
      });

      if ("error" in result && result.error) {
        toast.error(result.error, { id: toastId });
        setGoogleError(result.error);
        return;
      }

      if (result && "user" in result && result.user) {
        toast.success(`Successfully signed in with Google!`, { id: toastId });
        setIsGoogleDialogOpen(false);
        navigate({ to: destinationByRole[result.user.role] });
      } else {
        toast.error(`Sign-in failed. User profile could not be loaded.`, { id: toastId });
        setGoogleError("Sign-in failed. User profile could not be loaded.");
      }
    } catch (err) {
      toast.error(`Failed to connect to Google.`, { id: toastId });
      setGoogleError(`Sign-in with Google failed. Please try again.`);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const getDemoDestination = (rawEmail, rawPassword, activeRole) => {
    const normalizedEmail = rawEmail.trim().toLowerCase();
    const normalizedPassword = rawPassword.trim();

    if (
      activeRole === "superadmin" &&
      normalizedEmail === "superadmin@inkvibe.in" &&
      normalizedPassword === "Admin@123"
    )
      return "/superadmin";
    if (
      activeRole === "admin" &&
      normalizedEmail === "admin@inkvibe.in" &&
      normalizedPassword === "Admin@123"
    )
      return "/admin";
    if (
      activeRole === "vendor" &&
      normalizedEmail === "vendor@inkvibe.in" &&
      normalizedPassword === "Vendor@123"
    )
      return "/vendor";
    if (
      activeRole === "customer" &&
      normalizedEmail === "customer@inkvibe.in" &&
      normalizedPassword === "Customer@123"
    )
      return "/account";
    return null;
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* floating blobs */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary/30 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-[28rem] w-[28rem] rounded-full bg-sky-300/40 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl animate-blob" />

      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* Left: branding */}
        <div className="hidden flex-col justify-between p-12 lg:flex">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Printer className="h-5 w-5 animate-pulse" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent tracking-tight">
              InkVibe
            </span>
          </Link>
          <div className="space-y-6">
            <h1 className="text-5xl font-bold leading-tight">
              Ink your vibe.
              <br />
              <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Delivered instantly.
              </span>
            </h1>
            <p className="max-w-md text-muted-foreground">
              A unified workspace for creators, print studios and the hub controllers — built like
              premium modern layouts.
            </p>
            <div className="grid max-w-md grid-cols-4 gap-3">
              {roles.map((r) => (
                <div key={r.value} className="glass-panel rounded-2xl p-4">
                  <r.icon className="h-5 w-5 text-primary" />
                  <div className="mt-2 text-sm font-semibold">{r.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} InkVibe. Premium Print Network.
          </div>
        </div>

        {/* Right: form */}
        <div className="flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Printer className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                InkVibe
              </span>
            </Link>

            <div className="glass-strong rounded-3xl p-7">
              <h2 className="text-2xl font-bold">Welcome back</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Sign in to continue to your dashboard
              </p>

              <Tabs value={role} onValueChange={setRole} className="mt-6">
                <TabsList className="glass-panel grid w-full grid-cols-4 rounded-2xl p-1">
                  {roles.map((r) => (
                    <TabsTrigger
                      key={r.value}
                      value={r.value}
                      className="rounded-xl text-xs data-[state=active]:bg-white/95 data-[state=active]:shadow-md"
                    >
                      <r.icon className="mr-1.5 h-3.5 w-3.5" />
                      {r.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {roles.map((r) => (
                  <TabsContent key={r.value} value={r.value} className="mt-1">
                    <p className="text-xs text-muted-foreground">{r.hint}</p>
                  </TabsContent>
                ))}
              </Tabs>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsSubmitting(true);
                  setError("");

                  try {
                    const result = await loginFn({
                      data: {
                        email: email.trim(),
                        password: password.trim(),
                        role: role,
                      },
                    });

                    if ("error" in result && result.error) {
                      const demoDestination = getDemoDestination(email, password, role);
                      if (demoDestination) {
                        navigate({ to: demoDestination });
                        return;
                      }

                      setError(result.error);
                      return;
                    }

                    if (result && "user" in result && result.user) {
                      navigate({ to: destinationByRole[result.user.role] });
                    } else {
                      setError("Sign-in failed. User profile could not be loaded.");
                    }
                  } catch {
                    const demoDestination = getDemoDestination(email, password, role);
                    if (demoDestination) {
                      navigate({ to: demoDestination });
                      return;
                    }

                    setError("Sign-in failed due to a temporary issue. Please try again.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="mt-6 space-y-4"
              >
                {error && (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {error}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="h-11 rounded-xl bg-white/78 pl-10 backdrop-blur"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <a
                      href="mailto:support@inkvibe.in?subject=InkVibe%20password%20reset"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot?
                    </a>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 rounded-xl bg-white/78 pl-10 backdrop-blur"
                      required
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl text-base"
                  disabled={isSubmitting}
                >
                  Sign in as {active.label} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <div className="relative my-2 text-center">
                  <span className="relative z-10 bg-transparent px-2 text-xs text-muted-foreground">
                    or continue with
                  </span>
                  <span className="absolute left-0 right-0 top-1/2 -z-0 border-t border-white/75" />
                </div>
                <div className="grid grid-cols-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-xl bg-white/80 backdrop-blur w-full"
                    disabled={isGoogleLoading || isSubmitting}
                    onClick={handleSocialLogin}
                  >
                    {isGoogleLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
                    ) : (
                      <svg
                        className="mr-2 h-4 w-4"
                        viewBox="0 0 24 24"
                        width="24"
                        height="24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          fill="#34A853"
                        />
                        <path
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          fill="#EA4335"
                        />
                      </svg>
                    )}
                    Google
                  </Button>
                </div>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                New here?{" "}
                <Link to="/signup" className="font-semibold text-primary hover:underline">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {isGoogleDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setIsGoogleDialogOpen(false)} />

          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-background/95 p-6 shadow-2xl glass-strong z-10 animate-in zoom-in-95 duration-200 text-left">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md mb-4">
                <svg className="h-6 w-6" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground">Sign in with Google</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Choose an account to continue to the{" "}
                <strong className="text-foreground">{active.label} Portal</strong>
              </p>
            </div>

            {googleError && (
              <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive text-center">
                {googleError}
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                Recommended Account
              </span>
              <button
                onClick={() =>
                  handleGoogleLoginSubmit(
                    role === "customer"
                      ? "customer@inkvibe.in"
                      : role === "vendor"
                        ? "vendor@inkvibe.in"
                        : role === "admin"
                          ? "admin@inkvibe.in"
                          : "superadmin@inkvibe.in",
                  )
                }
                className="flex w-full items-center gap-3 rounded-2xl border border-white/20 bg-primary/5 hover:bg-primary/10 p-3 text-left text-sm font-semibold transition-all duration-200 hover:scale-[1.01]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs uppercase">
                  {role.slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-muted-foreground font-normal">
                    Active {active.label} Session
                  </div>
                  <div className="truncate text-foreground text-xs font-mono">
                    {role === "customer"
                      ? "customer@inkvibe.in"
                      : role === "vendor"
                        ? "vendor@inkvibe.in"
                        : role === "admin"
                          ? "admin@inkvibe.in"
                          : "superadmin@inkvibe.in"}
                  </div>
                </div>
                <span className="text-[10px] bg-primary text-primary-foreground font-bold px-2 py-1 rounded-lg shrink-0">
                  Quick Select
                </span>
              </button>
            </div>

            <div className="relative my-4 text-center">
              <span className="relative z-10 bg-background px-2 text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">
                Or use another account
              </span>
              <span className="absolute left-0 right-0 top-1/2 -z-0 border-t border-white/20" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const val = String(form.get("googleEmailInput") ?? "");
                if (val) {
                  handleGoogleLoginSubmit(val);
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="googleEmailInput">Google Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="googleEmailInput"
                    name="googleEmailInput"
                    type="email"
                    placeholder="name@gmail.com"
                    className="h-11 rounded-xl bg-white/70 pl-10 backdrop-blur"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsGoogleDialogOpen(false)}
                  className="flex-1 h-11 rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isGoogleLoading}
                  className="flex-1 h-11 rounded-xl text-xs bg-primary text-primary-foreground"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground mx-auto" />
                  ) : (
                    "Continue"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
