import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// GET /api/products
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
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const products = await prisma.product.findMany({
      where: {
        userId: dbUser.id,
        ...(search && {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { sku: { contains: search, mode: "insensitive" } },
            { supplier: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(category && { category: { name: category } }),
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("[PRODUCTS_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/products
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

    const body = await req.json();
    const { name, sku, description, categoryId, price, stockQuantity, lowStockThreshold, supplier, imageUrl } = body;

    if (!name || !sku || !categoryId || price === undefined || stockQuantity === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        description,
        categoryId,
        price: parseFloat(price),
        stockQuantity: parseInt(stockQuantity),
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        supplier,
        imageUrl,
        userId: dbUser.id,
        barcode: `BC-${sku}`,
      },
      include: { category: true },
    });

    // Log stock creation
    await prisma.stockLog.create({
      data: {
        productId: product.id,
        changeAmount: parseInt(stockQuantity),
        reason: "Initial stock",
        previousQty: 0,
        newQty: parseInt(stockQuantity),
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "SKU already exists" }, { status: 409 });
    }
    console.error("[PRODUCTS_POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
