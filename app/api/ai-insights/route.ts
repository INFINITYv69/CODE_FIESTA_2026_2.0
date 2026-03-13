import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getInventoryInsights, calculateHealthScore } from "../../../lib/ai";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const products = await prisma.product.findMany({
      where: { userId: dbUser.id },
      include: {
        sales: {
          where: { soldAt: { gte: thirtyDaysAgo } },
        },
        category: true,
      },
    });

    const salesData = products.map((p: any) => {
      const totalSold = p.sales.reduce((s: number, sale: any) => s + sale.quantity, 0);
      const totalRevenue = p.sales.reduce((s: number, sale: any) => s + sale.totalPrice, 0);
      const avgDailySales = totalSold / 30;
      return {
        productName: p.name,
        totalSold,
        totalRevenue,
        currentStock: p.stockQuantity,
        lowStockThreshold: p.lowStockThreshold,
        avgDailySales,
      };
    });

    const [insights, healthScore] = await Promise.all([
      getInventoryInsights(salesData),
      Promise.resolve(calculateHealthScore(salesData)),
    ]);

    return NextResponse.json({ insights, healthScore, salesData });
  } catch (error) {
    console.error("[AI_INSIGHTS]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
