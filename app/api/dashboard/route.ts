import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// GET /api/dashboard - Aggregated stats for dashboard
export async function GET() {
  try {
    const { userId } = await auth();
    const clerkId = userId ?? "demo-user";

    let dbUser = await prisma.user.findUnique({ where: { clerkId } });
    if (!dbUser) {
      // Auto-create user if Clerk webhook hasn't fired yet
      dbUser = await prisma.user.create({
        data: {
          clerkId,
          email: clerkId === "demo-user" ? "demo@stockiq.local" : `user_${clerkId.slice(-6)}@demo.com`,
          name: clerkId === "demo-user" ? "Demo User" : "User",
        },
      });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const prevThirtyStart = new Date(now);
    prevThirtyStart.setDate(prevThirtyStart.getDate() - 60);

    // Parallel queries
    const [
      totalProducts,
      allProducts,
      recentSales,
      prevSales,
      recentSales7d,
    ] = await Promise.all([
      prisma.product.count({ where: { userId: dbUser.id } }),
      prisma.product.findMany({
        where: { userId: dbUser.id },
        include: { category: true },
      }),
      prisma.sale.findMany({
        where: { userId: dbUser.id, soldAt: { gte: thirtyDaysAgo } },
        include: { product: { include: { category: true } } },
        orderBy: { soldAt: "desc" },
      }),
      prisma.sale.findMany({
        where: {
          userId: dbUser.id,
          soldAt: { gte: prevThirtyStart, lt: thirtyDaysAgo },
        },
      }),
      prisma.sale.findMany({
        where: { userId: dbUser.id, soldAt: { gte: sevenDaysAgo } },
        include: { product: true },
      }),
    ]);

    const totalRevenue = recentSales.reduce((sum: number, s: any) => sum + s.totalPrice, 0);
    const prevRevenue = prevSales.reduce((sum: number, s: any) => sum + s.totalPrice, 0);
    const revenueChange =
      prevRevenue > 0
        ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 100)
        : 0;

    const lowStockProducts = allProducts.filter(
      (p: any) => p.stockQuantity <= p.lowStockThreshold
    );

    // Top selling products
    const productSales: Record<string, { name: string; qty: number; revenue: number }> = {};
    for (const sale of recentSales) {
      if (!productSales[sale.productId]) {
        productSales[sale.productId] = {
          name: sale.product.name,
          qty: 0,
          revenue: 0,
        };
      }
      productSales[sale.productId].qty += sale.quantity;
      productSales[sale.productId].revenue += sale.totalPrice;
    }

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Daily sales trend (last 7 days)
    const dailyTrend: Record<string, { date: string; revenue: number; sales: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      dailyTrend[key] = {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        revenue: 0,
        sales: 0,
      };
    }

    for (const sale of recentSales7d) {
      const key = sale.soldAt.toISOString().split("T")[0];
      if (dailyTrend[key]) {
        dailyTrend[key].revenue += sale.totalPrice;
        dailyTrend[key].sales += sale.quantity;
      }
    }

    // Category distribution
    const categorySales: Record<string, { name: string; revenue: number; count: number }> = {};
    for (const sale of recentSales) {
      const cat = sale.product.category.name;
      if (!categorySales[cat]) categorySales[cat] = { name: cat, revenue: 0, count: 0 };
      categorySales[cat].revenue += sale.totalPrice;
      categorySales[cat].count += sale.quantity;
    }

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalProducts,
        totalSales: recentSales.length,
        lowStockCount: lowStockProducts.length,
        revenueChange,
        salesCount: recentSales.reduce((s: number, sale: any) => s + sale.quantity, 0),
      },
      lowStockProducts: lowStockProducts.slice(0, 5),
      topProducts,
      dailyTrend: Object.values(dailyTrend),
      categorySales: Object.values(categorySales),
      recentSales: recentSales.slice(0, 10),
    });
  } catch (error) {
    console.error("[DASHBOARD_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
