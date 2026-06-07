import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/admin/customers")({
  component: () => {
    const customers = [
      { name: "Priya Sharma", email: "priya@example.com", orders: 23, spend: 48200 },
      { name: "Rahul Mehta", email: "rahul@example.com", orders: 12, spend: 31900 },
      { name: "Anita Desai", email: "anita@example.com", orders: 8, spend: 15400 },
      { name: "Vikram S.", email: "vikram@example.com", orders: 41, spend: 96300 },
    ];
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Customers</h2>
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th>Email</th>
                <th>Orders</th>
                <th>Lifetime Spend</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.email} className="border-t">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="text-muted-foreground">{c.email}</td>
                  <td>{c.orders}</td>
                  <td className="font-semibold">₹{c.spend.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  },
});
