import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// POST /api/sales - Record a new sale
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const clerkId = userId ?? "demo-user";

    let dbUser = await prisma.user.findUnique({ where: { clerkId } });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          clerkId,
          email: clerkId === "demo-user" ? "demo@stockiq.local" : `user_${clerkId.slice(-6)}@demo.com`,
          name: clerkId === "demo-user" ? "Demo User" : "User",
        },
      });
    }

    const { productId, quantity, note } = await req.json();

    if (!productId || !quantity || quantity <= 0) {
      return NextResponse.json({ error: "Invalid sale data" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    if (product.stockQuantity < quantity) {
      return NextResponse.json(
        { error: `Insufficient stock. Available: ${product.stockQuantity}` },
        { status: 400 }
      );
    }

    const totalPrice = product.price * quantity;
    const previousQty = product.stockQuantity;
    const newQty = previousQty - quantity;

    const [sale] = await prisma.$transaction([
      prisma.sale.create({
        data: {
          productId,
          userId: dbUser.id,
          quantity,
          unitPrice: product.price,
          totalPrice,
          note,
        },
        include: { product: { include: { category: true } } },
      }),
      prisma.product.update({
        where: { id: productId },
        data: { stockQuantity: newQty },
      }),
      prisma.stockLog.create({
        data: {
          productId,
          changeAmount: -quantity,
          reason: "Sale",
          previousQty,
          newQty,
        },
      }),
    ]);

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    console.error("[SALES_POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET /api/sales - Get sales history
export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    const clerkId = userId ?? "demo-user";

    let dbUser = await prisma.user.findUnique({ where: { clerkId } });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          clerkId,
          email: clerkId === "demo-user" ? "demo@stockiq.local" : `user_${clerkId.slice(-6)}@demo.com`,
          name: clerkId === "demo-user" ? "Demo User" : "User",
        },
      });
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const days = parseInt(searchParams.get("days") || "30");

    const since = new Date();
    since.setDate(since.getDate() - days);

    const sales = await prisma.sale.findMany({
      where: {
        userId: dbUser.id,
        soldAt: { gte: since },
      },
      include: {
        product: { include: { category: true } },
      },
      orderBy: { soldAt: "desc" },
      take: limit,
    });

    return NextResponse.json(sales);
  } catch (error) {
    console.error("[SALES_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
