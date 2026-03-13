"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Package, RefreshCw, ArrowRight } from "lucide-react";
import { predictRestockDate } from "@/lib/ai";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  supplier?: string;
  category: { name: string };
  sales?: { quantity: number; soldAt: string }[];
}

export default function AlertsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products").then(r => r.ok ? r.json() : []).then(data => {
      // Filter low stock or out of stock
      setProducts(data.filter((p: Product) => p.stockQuantity <= p.lowStockThreshold));
      setLoading(false);
    });
  }, []);

  const getUrgency = (qty: number, threshold: number) => {
    if (qty === 0) return { label: "OUT OF STOCK", color: "red", ring: "border-red-500/30", bg: "bg-red-500/10" };
    if (qty <= threshold * 0.5) return { label: "CRITICAL", color: "red", ring: "border-red-500/30", bg: "bg-red-500/10" };
    return { label: "LOW STOCK", color: "amber", ring: "border-amber-500/30", bg: "bg-amber-500/10" };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 shimmer rounded-lg" />
        <div className="grid grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-40 shimmer rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Inventory Alerts</h1>
          <p className="text-gray-400 text-sm mt-1">Products requiring immediate attention</p>
        </div>
        <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl">
          <div className="relative w-3 h-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-60" />
          </div>
          <span className="text-sm text-white font-medium">{products.length} alerts active</span>
        </div>
      </div>

      {products.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-16 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-emerald-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">All Clear! ✓</h3>
          <p className="text-gray-400">All your products have healthy stock levels. Great job!</p>
          <Link href="/dashboard/products" className="inline-flex items-center gap-2 mt-6 text-indigo-400 hover:text-indigo-300 transition-colors text-sm">
            Manage Products <ArrowRight size={14} />
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product, i) => {
            const urgency = getUrgency(product.stockQuantity, product.lowStockThreshold);
            // Simple avg daily sales estimate from product data
            const daysLeft = product.stockQuantity > 0 ? Math.floor(product.stockQuantity / 1.5) : 0;
            const restockDate = new Date();
            restockDate.setDate(restockDate.getDate() + daysLeft);

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`glass-card p-6 border ${urgency.ring} relative overflow-hidden`}
              >
                <div className={`absolute inset-0 ${urgency.bg} pointer-events-none`} />
                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${urgency.color === "red" ? "bg-red-500/20" : "bg-amber-500/20"} flex items-center justify-center`}>
                        <AlertTriangle size={18} className={urgency.color === "red" ? "text-red-400" : "text-amber-400"} />
                      </div>
                      <div>
                        <p className="text-white font-semibold">{product.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{product.sku}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${urgency.color === "red" ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"}`}>
                      {urgency.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-400">Current Stock</p>
                      <p className={`text-xl font-bold ${urgency.color === "red" ? "text-red-400" : "text-amber-400"}`}>
                        {product.stockQuantity}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Min Threshold</p>
                      <p className="text-xl font-bold text-gray-300">{product.lowStockThreshold}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Days Left</p>
                      <p className={`text-xl font-bold ${daysLeft <= 3 ? "text-red-400" : "text-amber-400"}`}>
                        {daysLeft <= 0 ? "0" : daysLeft}
                      </p>
                    </div>
                  </div>

                  {/* Stock progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Stock Level</span>
                      <span>{product.stockQuantity}/{product.lowStockThreshold * 3} units</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${urgency.color === "red" ? "bg-red-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.min((product.stockQuantity / (product.lowStockThreshold * 3)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Category: <span className="text-gray-300">{product.category.name}</span></p>
                      {product.supplier && (
                        <p className="text-xs text-gray-400 mt-0.5">Supplier: <span className="text-gray-300">{product.supplier}</span></p>
                      )}
                    </div>
                    <Link
                      href="/dashboard/products"
                      className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg"
                    >
                      Restock <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
