import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Printer,
  LayoutDashboard,
  Package,
  Wallet,
  MessageSquareWarning,
  BarChart3,
  Settings,
  Bell,
  Boxes,
  ShieldAlert,
  Key,
  Loader2,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getCurrentUserFn, logoutFn } from "@/lib/backend";

const navItems = [
  { to: "/vendor", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/vendor/orders", label: "Orders", icon: Package },
  { to: "/vendor/products", label: "Products & Pricing", icon: Boxes },
  { to: "/vendor/finance", label: "Finance", icon: Wallet },
  { to: "/vendor/complaints", label: "Complaints", icon: MessageSquareWarning },
  { to: "/vendor/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/vendor/settings", label: "Settings", icon: Settings },
];

export function PortalLayout({ kind, navItems: items, title }) {
  const loc = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const u = await getCurrentUserFn();
        setUser(u);
      } catch (err) {
        console.error("Failed to load user in portal layout:", err);
      } finally {
        setIsLoadingUser(false);
      }
    }
    loadUser();
  }, []);

  const handleSignOut = async () => {
    try {
      await logoutFn();
      toast.success("Signed out successfully.");
      navigate({ to: "/login" });
    } catch {
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const initials = user
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : kind === "vendor"
      ? "ES"
      : kind === "superadmin"
        ? "ND"
        : "HO";

  const who = user
    ? user.name
    : kind === "vendor"
      ? "Elite Studio"
      : kind === "superadmin"
        ? "Network Director"
        : "Hub Operator";

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadNotifications = () => {
      if (kind === "superadmin") {
        const saved = localStorage.getItem("superadmin_notifications");
        if (saved) {
          try {
            setNotifications(JSON.parse(saved));
          } catch (e) {
            console.error(e);
          }
        } else {
          const defaults = [
            {
              id: "1",
              title: "System Dashboard Active",
              body: "Super Admin panel monitoring is active and synced.",
              time: "Just now",
              type: "info",
              read: false,
            },
          ];
          localStorage.setItem("superadmin_notifications", JSON.stringify(defaults));
          setNotifications(defaults);
        }
      } else if (kind === "vendor") {
        setNotifications([
          {
            id: "1",
            title: "QA Proof Approved",
            body: "QA team verified and approved printed proof for order ORD-10251.",
            time: "10 mins ago",
            type: "success",
            read: false,
          },
          {
            id: "2",
            title: "Payout reference settled",
            body: "Payout request PAY-REF-482019 was successfully settled to your bank.",
            time: "2 hrs ago",
            type: "success",
            read: false,
          },
          {
            id: "3",
            title: "New Complaint raised",
            body: "Complaint C-217 regarding Menus x100 was raised by Anita Desai.",
            time: "Yesterday",
            type: "warning",
            read: false,
          },
          {
            id: "4",
            title: "Welcome to InkVibe",
            body: "Your B2B print studio dashboard is live and verified. Configure pricing in settings.",
            time: "3 days ago",
            type: "info",
            read: true,
          },
        ]);
      } else {
        // admin
        const saved = localStorage.getItem("admin_notifications");
        if (saved) {
          try {
            setNotifications(JSON.parse(saved));
          } catch (e) {
            console.error(e);
          }
        } else {
          const defaults = [
            {
              id: "1",
              title: "Vendor Onboarding Request",
              body: "Inkwell Press submitted application for new expansion.",
              time: "2 days ago",
              type: "info",
              read: false,
            },
            {
              id: "2",
              title: "System Database Backup",
              body: "Automated nightly backup completed. System health status at 100%.",
              time: "4 hrs ago",
              type: "success",
              read: false,
            },
            {
              id: "3",
              title: "Complaint moderation",
              body: "Complaint C-220 regarding color variance requires admin review.",
              time: "Yesterday",
              type: "warning",
              read: false,
            },
          ];
          localStorage.setItem("admin_notifications", JSON.stringify(defaults));
          setNotifications(defaults);
        }
      }
    };

    loadNotifications();

    let intervalId;
    if (kind === "superadmin" || kind === "admin") {
      const storageKey = kind === "superadmin" ? "superadmin_notifications" : "admin_notifications";

      const handleStorageChange = (e) => {
        if (e.key === storageKey && e.newValue) {
          try {
            setNotifications(JSON.parse(e.newValue));
          } catch (err) {
            console.error(err);
          }
        }
      };
      window.addEventListener("storage", handleStorageChange);

      intervalId = setInterval(() => {
        const latest = localStorage.getItem(storageKey);
        if (latest) {
          try {
            const parsed = JSON.parse(latest);
            setNotifications((prev) => {
              if (JSON.stringify(prev) !== latest) {
                return parsed;
              }
              return prev;
            });
          } catch (e) {
            console.error(e);
          }
        }
      }, 1000);

      return () => {
        window.removeEventListener("storage", handleStorageChange);
        clearInterval(intervalId);
      };
    }
  }, [kind]);

  const saveToStorage = (updatedNotifs) => {
    if (typeof window !== "undefined") {
      if (kind === "superadmin") {
        localStorage.setItem("superadmin_notifications", JSON.stringify(updatedNotifs));
      } else if (kind === "admin") {
        localStorage.setItem("admin_notifications", JSON.stringify(updatedNotifs));
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveToStorage(updated);
    toast.success("All notifications marked as read.");
  };

  const handleReadNotification = (id) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);
    saveToStorage(updated);
  };

  const handleClearAll = () => {
    setNotifications([]);
    saveToStorage([]);
    toast.info("All notifications cleared.");
  };
  return (
    <div className="relative flex min-h-screen">
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" />

      <aside className="relative z-10 hidden w-64 flex-col glass-strong border-r border-white/40 lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-white/40 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl glass-tint text-primary-foreground">
            <Printer className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent leading-tight">
              InkVibe
            </div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {title}
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {items.map((item) => {
            const active = item.exact ? loc.pathname === item.to : loc.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-base ${active ? "glass-tint text-primary-foreground font-semibold shadow-elevated" : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/40 p-3 space-y-1">
          <Link
            to="/"
            className="block rounded-2xl px-3 py-2 text-xs text-muted-foreground hover:bg-primary/10"
          >
            ← Back to storefront
          </Link>
          {user && (
            <button
              onClick={handleSignOut}
              className="w-full text-left rounded-2xl px-3 py-2 text-xs text-destructive hover:bg-destructive/10 transition-colors font-semibold flex items-center gap-2"
            >
              <LogOut className="h-3.5 w-3.5" /> Log out
            </button>
          )}
        </div>
      </aside>

      <div className="relative z-10 flex-1">
        <header className="relative z-30 flex h-16 items-center gap-3 glass-nav px-4 lg:px-8">
          <h1 className="text-lg font-bold capitalize">{title}</h1>
          <div className="ml-auto flex items-center gap-2 relative">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(!isOpen)}
                className={`relative glass-chip ${isOpen ? "bg-primary/10 text-primary" : ""}`}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-destructive animate-pulse" />
                )}
              </Button>

              {isOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setIsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-3xl bg-background border border-white/20 p-4 shadow-2xl glass-strong z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                    <div className="flex items-center justify-between border-b border-white/20 pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4.5 w-4.5 text-primary" />
                        <span className="font-bold text-sm">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {unreadCount} New
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-primary hover:underline font-bold animate-pulse"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-muted-foreground">
                          All caught up! No notifications.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => handleReadNotification(n.id)}
                            className={`p-3 rounded-2xl border text-left text-xs relative cursor-pointer transition-all duration-200 hover:bg-primary/5 ${n.read ? "bg-muted/10 border-white/10 opacity-70" : "bg-primary/5 border-primary/20 shadow-sm"}`}
                          >
                            {!n.read && (
                              <span className="absolute top-3.5 right-3 h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                            <div className="font-semibold pr-4 text-foreground flex items-center gap-1.5">
                              {n.type === "success" && (
                                <span className="h-2 w-2 rounded-full bg-success" />
                              )}
                              {n.type === "warning" && (
                                <span className="h-2 w-2 rounded-full bg-warning" />
                              )}
                              {n.type === "info" && (
                                <span className="h-2 w-2 rounded-full bg-primary" />
                              )}
                              {n.title}
                            </div>
                            <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                              {n.body}
                            </p>
                            <span className="text-[9px] text-muted-foreground block mt-2 text-right">
                              {n.time}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    {notifications.length > 0 && (
                      <div className="border-t border-white/20 mt-3 pt-3 flex justify-center">
                        <button
                          onClick={handleClearAll}
                          className="text-[10px] text-destructive hover:underline font-semibold"
                        >
                          Clear all notifications
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-full glass px-3 py-1.5">
              <div className="grid h-7 w-7 place-items-center rounded-full glass-tint text-xs font-bold text-primary-foreground">
                {initials}
              </div>
              <span className="hidden text-sm font-medium md:inline">{who}</span>
            </div>
            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="glass-chip text-xs hover:text-destructive hover:bg-destructive/10 rounded-full h-8 px-3"
              >
                Log out
              </Button>
            )}
          </div>
        </header>
        <main className="p-4 lg:p-8">
          {isLoadingUser ? (
            <div className="flex h-[60vh] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md px-4 py-16 text-center glass-strong rounded-3xl border border-white/20 p-8 shadow-2xl mt-10">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
                <Key className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold">Sign in required</h2>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                Please sign in with an authorized account to access the{" "}
                <strong className="text-foreground">{title}</strong>.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Button
                  onClick={() => navigate({ to: "/login" })}
                  className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground"
                >
                  Sign In
                </Button>
              </div>
            </div>
          ) : user.role !== kind ? (
            <div className="mx-auto max-w-md px-4 py-16 text-center glass-strong rounded-3xl border border-white/20 p-8 shadow-2xl mt-10">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive shadow-inner">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-destructive">Access Denied</h2>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                You are currently signed in as{" "}
                <strong className="text-foreground">
                  {user.name} ({user.role})
                </strong>
                , but you do not have permission to access the{" "}
                <strong className="text-foreground">{title}</strong>.
              </p>
              <div className="mt-8 space-y-3">
                <Button
                  onClick={handleSignOut}
                  className="w-full h-11 rounded-xl font-semibold bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                >
                  Switch Account / Sign Out
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate({ to: "/" })}
                  className="w-full h-11 rounded-xl font-semibold border-white/20 hover:bg-white/10"
                >
                  Return to Home
                </Button>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}

export const vendorNavItems = navItems;
