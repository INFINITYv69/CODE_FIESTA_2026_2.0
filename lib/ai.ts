import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export interface SalesData {
  productName: string;
  totalSold: number;
  totalRevenue: number;
  currentStock: number;
  lowStockThreshold: number;
  avgDailySales: number;
}

export interface AIInsight {
  type: "warning" | "opportunity" | "info" | "success";
  title: string;
  message: string;
  product?: string;
}

export async function getInventoryInsights(
  salesData: SalesData[]
): Promise<AIInsight[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an expert inventory analyst for a retail business. Analyze this sales and inventory data and provide 4-6 actionable insights.

Inventory Data:
${JSON.stringify(salesData, null, 2)}

Return a JSON array of insights with this exact structure:
[
  {
    "type": "warning" | "opportunity" | "info" | "success",
    "title": "Short title",
    "message": "Detailed actionable insight (1-2 sentences)",
    "product": "Product name or null"
  }
]

Focus on: stock alerts, sales trends, restock recommendations, revenue opportunities.
Be specific with numbers. Return ONLY the JSON array, no other text.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("AI insights error:", error);
    // Return fallback insights
    return generateFallbackInsights(salesData);
  }
}

function generateFallbackInsights(salesData: SalesData[]): AIInsight[] {
  const insights: AIInsight[] = [];

  // Low stock warnings
  const lowStockItems = salesData.filter(
    (p) => p.currentStock <= p.lowStockThreshold
  );
  if (lowStockItems.length > 0) {
    insights.push({
      type: "warning",
      title: "Low Stock Alert",
      message: `${lowStockItems.length} products are running low: ${lowStockItems
        .slice(0, 3)
        .map((p) => p.productName)
        .join(", ")}`,
      product: lowStockItems[0]?.productName,
    });
  }

  // Top performer
  const topSeller = [...salesData].sort(
    (a, b) => b.totalRevenue - a.totalRevenue
  )[0];
  if (topSeller) {
    insights.push({
      type: "success",
      title: "Top Performer",
      message: `${topSeller.productName} is your best seller with $${topSeller.totalRevenue.toFixed(2)} in revenue.`,
      product: topSeller.productName,
    });
  }

  // Slow movers
  const slowMovers = salesData.filter(
    (p) => p.avgDailySales < 0.5 && p.currentStock > 50
  );
  if (slowMovers.length > 0) {
    insights.push({
      type: "info",
      title: "Slow Moving Stock",
      message: `${slowMovers[0]?.productName} has high inventory but low sales. Consider a promotion.`,
      product: slowMovers[0]?.productName,
    });
  }

  insights.push({
    type: "opportunity",
    title: "Revenue Opportunity",
    message:
      "Bundle your top 3 products to increase average order value and clear slow-moving inventory.",
  });

  return insights;
}

export function predictRestockDate(
  currentStock: number,
  avgDailySales: number
): { daysLeft: number; restockDate: string; urgent: boolean } {
  if (avgDailySales <= 0) {
    return { daysLeft: 999, restockDate: "No sales data", urgent: false };
  }

  const daysLeft = Math.floor(currentStock / avgDailySales);
  const restockDate = new Date();
  restockDate.setDate(restockDate.getDate() + daysLeft);

  return {
    daysLeft,
    restockDate: restockDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    urgent: daysLeft <= 7,
  };
}

export function calculateHealthScore(products: SalesData[]): number {
  if (products.length === 0) return 0;

  let score = 100;

  // Deduct for low stock items
  const lowStockRatio =
    products.filter((p) => p.currentStock <= p.lowStockThreshold).length /
    products.length;
  score -= lowStockRatio * 30;

  // Deduct for out of stock
  const outOfStockRatio =
    products.filter((p) => p.currentStock === 0).length / products.length;
  score -= outOfStockRatio * 40;

  // Bonus for products with healthy sales
  const healthySalesRatio =
    products.filter((p) => p.avgDailySales > 1).length / products.length;
  score += healthySalesRatio * 10;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export async function handleNaturalLanguageQuery(
  query: string,
  salesData: SalesData[]
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an inventory assistant. Answer this question concisely based on the data.

Question: "${query}"

Inventory Data:
${JSON.stringify(salesData, null, 2)}

Give a direct, specific answer in 1-2 sentences. Include exact numbers when relevant.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    return "I couldn't process that query. Please try rephrasing.";
  }
}
