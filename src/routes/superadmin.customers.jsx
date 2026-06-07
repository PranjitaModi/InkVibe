import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export const Route = createFileRoute("/superadmin/customers")({
  component: Customers,
});

const customers = [
  {
    id: "C-9241",
    name: "Priya Sharma",
    email: "priya@bloom.studio",
    orders: 24,
    spend: "₹48,210",
    tier: "Gold",
  },
  {
    id: "C-9220",
    name: "Rahul Mehta",
    email: "rahul@acme.in",
    orders: 18,
    spend: "₹39,800",
    tier: "Gold",
  },
  {
    id: "C-9182",
    name: "Anita Desai",
    email: "anita@cafemosaic.com",
    orders: 12,
    spend: "₹21,400",
    tier: "Silver",
  },
  {
    id: "C-9120",
    name: "Vikram Singh",
    email: "vikram@trendsy.in",
    orders: 9,
    spend: "₹17,950",
    tier: "Silver",
  },
  {
    id: "C-9034",
    name: "Neha Patel",
    email: "neha.p@zen.co",
    orders: 6,
    spend: "₹9,120",
    tier: "Bronze",
  },
];

function Customers() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tier.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Customers</h2>
          <p className="text-sm text-muted-foreground">52,840 registered shoppers across India</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search customers..."
            className="h-10 w-72 rounded-xl bg-white/60 pl-9 backdrop-blur focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium border-white/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="glass border-white/40 p-5">
        <div className="space-y-2">
          {filteredCustomers.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground bg-primary/5 rounded-2xl border border-dashed border-white/20">
              No registered shoppers found matching "{searchQuery}"
            </div>
          ) : (
            filteredCustomers.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/5 p-4 border border-white/20 hover:bg-primary/10 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                  {c.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {c.email} · {c.id}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Orders
                  <br />
                  <span className="font-semibold text-foreground text-sm">{c.orders}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Spend
                  <br />
                  <span className="font-semibold text-foreground text-sm">{c.spend}</span>
                </div>
                <Badge
                  className={`rounded-full px-2.5 py-0.5 border ${c.tier === "Gold" ? "bg-warning/10 text-warning border-warning/20" : c.tier === "Silver" ? "bg-muted text-foreground border-white/10" : "bg-accent text-accent-foreground border-white/10"}`}
                >
                  {c.tier}
                </Badge>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
