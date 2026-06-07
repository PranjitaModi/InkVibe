import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Key, Lock, X, UserPlus, ShieldAlert, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/superadmin/security")({
  component: Security,
});

const adminUsers = [
  { name: "Aarav Khanna", email: "aarav@printzapp.in", role: "Super Admin", lastSeen: "Now" },
  { name: "Saira Iqbal", email: "saira@printzapp.in", role: "Operations", lastSeen: "12m ago" },
  { name: "Devansh Roy", email: "devansh@printzapp.in", role: "Finance", lastSeen: "2h ago" },
  {
    name: "Meera Joseph",
    email: "meera@printzapp.in",
    role: "Support Lead",
    lastSeen: "Yesterday",
  },
];

function Security() {
  const [teamList, setTeamList] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("superadmin_team");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return adminUsers;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("superadmin_team", JSON.stringify(teamList));
    }
  }, [teamList]);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Operations");

  const handleInviteSubmit = () => {
    if (!inviteName.trim()) {
      toast.error("Please enter a member name.");
      return;
    }
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    // Check duplicate email
    if (teamList.some((u) => u.email.toLowerCase() === inviteEmail.trim().toLowerCase())) {
      toast.error("A team member with this email already exists.");
      return;
    }

    const newUser = {
      name: inviteName.trim(),
      email: inviteEmail.trim().toLowerCase(),
      role: inviteRole,
      lastSeen: "Invited",
    };

    setTeamList((prev) => [...prev, newUser]);
    toast.success(`Invitation successfully sent to ${newUser.name} (${newUser.email})!`);
    setInviteModalOpen(false);
    // Reset form
    setInviteName("");
    setInviteEmail("");
    setInviteRole("Operations");
  };

  const handleRevokeAccess = (email) => {
    if (email === "aarav@printzapp.in") {
      toast.error("Primary Super Admin access cannot be revoked.");
      return;
    }
    setTeamList((prev) => prev.filter((u) => u.email !== email));
    toast.success("Team member access revoked successfully.");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h2 className="text-2xl font-bold">Security & Roles</h2>
        <p className="text-sm text-muted-foreground">Internal team access, RBAC & audit</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "MFA enforced", value: "100%", note: "All internal users" },
          { icon: Key, title: "API keys", value: "14 active", note: "2 rotating today" },
          { icon: Lock, title: "Failed logins (24h)", value: "23", note: "Auto-blocked" },
        ].map((s) => (
          <Card key={s.title} className="glass border-white/40 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-2xl font-bold">{s.value}</div>
            <div className="text-sm font-semibold">{s.title}</div>
            <div className="text-xs text-muted-foreground">{s.note}</div>
          </Card>
        ))}
      </div>

      <Card className="glass border-white/40 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Internal team</h3>
          <Button
            size="sm"
            onClick={() => setInviteModalOpen(true)}
            className="rounded-xl flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Invite member
          </Button>
        </div>
        <div className="space-y-2">
          {teamList.map((u) => (
            <div
              key={u.email}
              className="flex items-center gap-3 rounded-xl bg-primary/5 p-3 hover:bg-primary/10 transition-colors duration-150"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                {u.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">{u.name}</div>
                <div className="text-xs text-muted-foreground">{u.email}</div>
              </div>
              <Badge className="rounded-full bg-primary/10 text-primary border border-primary/30 text-xs px-2.5 py-0.5">
                {u.role}
              </Badge>
              <div className="text-xs text-muted-foreground mr-2">{u.lastSeen}</div>

              {u.email !== "aarav@printzapp.in" && (
                <button
                  onClick={() => handleRevokeAccess(u.email)}
                  className="rounded-full p-1.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors duration-150 shrink-0"
                  title="Revoke Access"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Invite Member Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-background border border-white/20 p-6 shadow-2xl glass-strong animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setInviteModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-primary/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-primary border-b border-white/20 pb-3">
              <UserPlus className="h-5 w-5 animate-pulse" />
              <h3 className="text-lg font-bold">Invite Team Member</h3>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Full Name
                </label>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Rohan Sen"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="e.g. rohan@printzapp.in"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">
                  Assign Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="h-10 w-full rounded-xl border bg-background px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {["Super Admin", "Operations", "Finance", "Support Lead", "Developer"].map(
                    (role) => (
                      <option key={role} value={role} className="bg-background text-foreground">
                        {role}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-2xl border border-white/10 text-muted-foreground text-[10px]">
                <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-primary" />
                <span>
                  Invited members will receive a security verification link to enforce multi-factor
                  authentication (MFA) on their account.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/20 pt-4">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
                onClick={() => setInviteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleInviteSubmit}
                className="gap-1.5 rounded-xl font-bold shadow-sm"
              >
                <Plus className="h-4 w-4" /> Send Invite
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
