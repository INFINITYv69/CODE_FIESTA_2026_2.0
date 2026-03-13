import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// Seed demo data for hackathon demo mode
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const clerkId = userId ?? "demo-user";

    let dbUser = await prisma.user.findUnique({ where: { clerkId } });
    if (!dbUser) {
      // Create user on the fly if webhook hasn't fired yet
      dbUser = await prisma.user.create({
        data: {
          clerkId,
          email: clerkId === "demo-user" ? "demo@stockiq.local" : `user_${clerkId.slice(-6)}@demo.com`,
          name: clerkId === "demo-user" ? "Demo User" : "User",
        },
      });
    }

    // Create categories
    const categories = await Promise.all([
      prisma.category.upsert({ where: { name: "Electronics" }, update: {}, create: { name: "Electronics" } }),
      prisma.category.upsert({ where: { name: "Peripherals" }, update: {}, create: { name: "Peripherals" } }),
      prisma.category.upsert({ where: { name: "Accessories" }, update: {}, create: { name: "Accessories" } }),
      prisma.category.upsert({ where: { name: "Audio" }, update: {}, create: { name: "Audio" } }),
      prisma.category.upsert({ where: { name: "Storage" }, update: {}, create: { name: "Storage" } }),
    ]);

    const [electronics, peripherals, accessories, audio, storage] = categories;

    // Demo products
    const productsData = [
      { name: "MacBook Pro 14\" M3", sku: "MBP-M3-001", categoryId: electronics.id, price: 1999.99, stockQuantity: 45, lowStockThreshold: 10, supplier: "Apple Inc." },
      { name: "Mechanical Keyboard Pro", sku: "KB-MECH-002", categoryId: peripherals.id, price: 149.99, stockQuantity: 8, lowStockThreshold: 15, supplier: "Keychron" },
      { name: "Wireless Mouse MX700", sku: "MS-WL-003", categoryId: peripherals.id, price: 79.99, stockQuantity: 62, lowStockThreshold: 20, supplier: "Logitech" },
      { name: "4K Ultra HD Monitor", sku: "MON-4K-004", categoryId: electronics.id, price: 529.99, stockQuantity: 18, lowStockThreshold: 8, supplier: "LG Electronics" },
      { name: "USB-C Hub 10-in-1", sku: "HUB-USBC-005", categoryId: accessories.id, price: 59.99, stockQuantity: 5, lowStockThreshold: 10, supplier: "Anker" },
      { name: "Sony WH-1000XM5", sku: "HP-SONY-006", categoryId: audio.id, price: 349.99, stockQuantity: 32, lowStockThreshold: 8, supplier: "Sony" },
      { name: "SSD 2TB NVMe", sku: "SSD-2T-007", categoryId: storage.id, price: 179.99, stockQuantity: 3, lowStockThreshold: 12, supplier: "Samsung" },
      { name: "Webcam 4K Pro", sku: "CAM-4K-008", categoryId: electronics.id, price: 129.99, stockQuantity: 25, lowStockThreshold: 10, supplier: "Logitech" },
      { name: "RGB Desk Lamp Smart", sku: "LMP-RGB-009", categoryId: accessories.id, price: 49.99, stockQuantity: 41, lowStockThreshold: 15, supplier: "Govee" },
      { name: "iPad Pro 12.9\" M4", sku: "IPAD-M4-010", categoryId: electronics.id, price: 1099.99, stockQuantity: 22, lowStockThreshold: 8, supplier: "Apple Inc." },
    ];

    // Delete existing products for this user (reset demo)
    const existingProducts = await prisma.product.findMany({ where: { userId: dbUser.id } });
    if (existingProducts.length > 0) {
      await prisma.stockLog.deleteMany({ where: { productId: { in: existingProducts.map((p: any) => p.id) } } });
      await prisma.sale.deleteMany({ where: { productId: { in: existingProducts.map((p: any) => p.id) } } });
      await prisma.product.deleteMany({ where: { userId: dbUser.id } });
    }

    const createdProducts = await Promise.all(
      productsData.map((p: any) =>
        prisma.product.create({
          data: { ...p, userId: dbUser!.id, barcode: `BC-${p.sku}` },
        })
      )
    );

    // Generate realistic sales data (60 days)
    const salesEntries = [];
    const today = new Date();

    for (let daysBack = 59; daysBack >= 0; daysBack--) {
      const date = new Date(today);
      date.setDate(date.getDate() - daysBack);

      // Each product has different sales velocity
      const salesProbs = [0.4, 0.7, 0.8, 0.3, 0.6, 0.5, 0.4, 0.55, 0.65, 0.3];

      for (let i = 0; i < createdProducts.length; i++) {
        const product = createdProducts[i];
        if (Math.random() < salesProbs[i]) {
          const qty = Math.floor(Math.random() * 4) + 1;
          salesEntries.push({
            productId: product.id,
            userId: dbUser.id,
            quantity: qty,
            unitPrice: product.price,
            totalPrice: product.price * qty,
            soldAt: date,
          });
        }
      }
    }

    await prisma.sale.createMany({ data: salesEntries });

    // Create stock logs for each product
    await Promise.all(
      createdProducts.map((p: any) =>
        prisma.stockLog.create({
          data: {
            productId: p.id,
            changeAmount: p.stockQuantity,
            reason: "Initial Demo Stock",
            previousQty: 0,
            newQty: p.stockQuantity,
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      message: `Demo data seeded: ${createdProducts.length} products, ${salesEntries.length} sales`,
    });
  } catch (error: any) {
    console.error("[SEED]", error);
    return NextResponse.json({ error: "Seed failed", details: error.message || String(error) }, { status: 500 });
  }
}
