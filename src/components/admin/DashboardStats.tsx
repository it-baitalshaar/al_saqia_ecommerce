import { DollarSign, Package, ShoppingCart, Users } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface IStatCardProps {
  readonly title: string;
  readonly value: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

function StatCard({ title, value, icon: Icon }: IStatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

interface IDashboardStatsProps {
  readonly totalRevenue: number;
  readonly totalOrders: number;
  readonly totalProducts: number;
  readonly totalCustomers: number;
}

export function DashboardStats({
  totalRevenue,
  totalOrders,
  totalProducts,
  totalCustomers,
}: IDashboardStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Revenue"
        value={formatCurrency(totalRevenue)}
        icon={DollarSign}
      />
      <StatCard
        title="Total Orders"
        value={String(totalOrders)}
        icon={ShoppingCart}
      />
      <StatCard
        title="Total Products"
        value={String(totalProducts)}
        icon={Package}
      />
      <StatCard
        title="Total Customers"
        value={String(totalCustomers)}
        icon={Users}
      />
    </div>
  );
}
