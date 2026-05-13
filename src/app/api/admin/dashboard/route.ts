/**
 * Admin dashboard stats API.
 * GET: returns aggregate stats for the admin dashboard.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const [revenue, orderCount, productCount, customerCount] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
      prisma.order.count(),
      prisma.product.count(),
      prisma.user.count({ where: { role: "USER" } }),
    ]);

  return NextResponse.json({
    totalRevenue: revenue._sum.total ?? 0,
    totalOrders: orderCount,
    totalProducts: productCount,
    totalCustomers: customerCount,
  });
}
