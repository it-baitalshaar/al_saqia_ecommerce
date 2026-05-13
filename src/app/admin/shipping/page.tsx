import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShippingMethodForm } from "@/components/admin/ShippingMethodForm";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping Methods" };

export default async function AdminShippingPage() {
  const methods = await prisma.shippingMethod.findMany({
    orderBy: { position: "asc" },
  });

  const hasActive = methods.some((m) => m.isActive);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Shipping Methods</h1>

      {!hasActive && methods.length > 0 && (
        <div role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          No active shipping methods. Checkout will not work until at least one method is active.
        </div>
      )}

      {methods.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Free Above</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {methods.map((method) => (
              <TableRow key={method.id}>
                <TableCell className="font-medium">{method.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {method.type}
                  </Badge>
                </TableCell>
                <TableCell>
                  {method.price === 0 ? "Free" : formatCurrency(method.price)}
                </TableCell>
                <TableCell>
                  {method.freeAbove
                    ? formatCurrency(method.freeAbove)
                    : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={method.isActive ? "default" : "secondary"}>
                    {method.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold">Add Shipping Method</h2>
        <ShippingMethodForm />
      </div>
    </div>
  );
}
