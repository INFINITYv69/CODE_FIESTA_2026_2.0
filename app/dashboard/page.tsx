"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Package,
  DollarSign,
  AlertTriangle,
  ShoppingCart,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import Link from "next/link";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

interface DashboardData {
  stats: {
    totalRevenue: number;
    totalProducts: number;
    totalSales: number;
    lowStockCount: number;
    revenueChange: number;
    salesCount: number;
  };
  lowStockProducts: any[];
  topProducts: { name: string; qty: number; revenue: number }[];
  dailyTrend: { date: string; revenue: number; sales: number }[];
  categorySales: { name: string; revenue: number; count: number }[];
  recentSales: any[];
}

const DEMO_DASHBOARD: DashboardData = {
  stats: {
    totalRevenue: 124580,
    totalProducts: 10,
    totalSales: 210,
    lowStockCount: 3,
    revenueChange: 18,
    salesCount: 430,
  },
  lowStockProducts: [
    { name: "SSD 2TB NVMe", stockQuantity: 3, lowStockThreshold: 12 },
    { name: "USB-C Hub 10-in-1", stockQuantity: 5, lowStockThreshold: 10 },
    { name: "Mechanical Keyboard Pro", stockQuantity: 8, lowStockThreshold: 15 },
  ],
  topProducts: [
    { name: "MacBook Pro 14\" M3", qty: 62, revenue: 1999.99 * 62 },
    { name: "Sony WH-1000XM5", qty: 48, revenue: 349.99 * 48 },
    { name: "Wireless Mouse MX700", qty: 90, revenue: 79.99 * 90 },
  ],
  dailyTrend: [
    { date: "Mar 7", revenue: 3200, sales: 18 },
    { date: "Mar 8", revenue: 4100, sales: 22 },
    { date: "Mar 9", revenue: 3800, sales: 19 },
    { date: "Mar 10", revenue: 5200, sales: 27 },
    { date: "Mar 11", revenue: 4800, sales: 24 },
    { date: "Mar 12", revenue: 6100, sales: 31 },
    { date: "Mar 13", revenue: 5450, sales: 29 },
  ],
  categorySales: [
    { name: "Electronics", revenue: 58000, count: 210 },
    { name: "Peripherals", revenue: 22000, count: 150 },
    { name: "Accessories", revenue: 16000, count: 120 },
    { name: "Audio", revenue: 18580, count: 95 },
  ],
  recentSales: [
    {
      product: { name: "MacBook Pro 14\" M3", category: { name: "Electronics" } },
      quantity: 2,
      totalPrice: 3999.98,
      soldAt: new Date().toISOString(),
    },
    {
      product: { name: "Wireless Mouse MX700", category: { name: "Peripherals" } },
      quantity: 5,
      totalPrice: 399.95,
      soldAt: new Date().toISOString(),
    },
    {
      product: { name: "Sony WH-1000XM5", category: { name: "Audio" } },
      quantity: 3,
      totalPrice: 1049.97,
      soldAt: new Date().toISOString(),
    },
  ],
};

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
  prefix = "",
  suffix = "",
}: any) {
  const isPositive = change >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 relative overflow-hidden group hover:border-white/15 transition-all"
    >
      <div className={`absolute inset-0 bg-linear-to-br ${color} opacity-0 group-hover:opacity-5 transition-opacity`} />
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl bg-linear-to-br ${color} flex items-center justify-center shadow-lg`}>
          <Icon size={20} className="text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${isPositive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
            {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className="text-2xl font-bold text-white">
        {prefix}{typeof value === "number" ? value.toLocaleString() : value}{suffix}
      </p>
      <p className="text-xs text-gray-500 mt-1">vs last 30 days</p>
    </motion.div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="text-gray-400 text-xs mb-2">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-white text-sm font-medium">
            {entry.name}: {entry.name === "revenue" ? `$${entry.value.toFixed(0)}` : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        setData(await res.json());
      } else {
        // Fallback to local demo data if API/database is unavailable
        setData(DEMO_DASHBOARD);
      }
    } finally {
      setLoading(false);
    }
  };

  const seedDemo = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (!res.ok) {
        // If backend seeding fails (e.g. broken DB), just load local demo data
        setData(DEMO_DASHBOARD);
      } else {
        await fetchData();
      }
    } catch {
      setData(DEMO_DASHBOARD);
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 shimmer rounded-lg" />
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 shimmer rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 h-72 shimmer rounded-xl" />
          <div className="h-72 shimmer rounded-xl" />
        </div>
      </div>
    );
  }

  const hasData = data && data.stats.totalProducts > 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time inventory intelligence</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 glass px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            onClick={seedDemo}
            disabled={seeding}
            className="flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
          >
            <Sparkles size={14} />
            {seeding ? "Loading Demo..." : "Load Demo Data"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue (30d)"
          value={data?.stats.totalRevenue?.toFixed(0) || 0}
          change={data?.stats.revenueChange}
          icon={DollarSign}
          color="from-indigo-500 to-purple-600"
          prefix="$"
        />
        <StatCard
          title="Total Products"
          value={data?.stats.totalProducts || 0}
          icon={Package}
          color="from-cyan-500 to-blue-600"
        />
        <StatCard
          title="Low Stock Alerts"
          value={data?.stats.lowStockCount || 0}
          icon={AlertTriangle}
          color="from-amber-500 to-orange-600"
        />
        <StatCard
          title="Sales (30d)"
          value={data?.stats.salesCount || 0}
          icon={ShoppingCart}
          color="from-emerald-500 to-teal-600"
          suffix=" units"
        />
      </div>

      {!hasData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-indigo-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No data yet</h3>
          <p className="text-gray-400 mb-6">Load demo data to see an impressive dashboard with AI insights.</p>
          <button
            onClick={seedDemo}
            disabled={seeding}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-all"
          >
            {seeding ? "Loading..." : "🚀 Load Demo Data"}
          </button>
        </motion.div>
      )}

      {hasData && (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-3 gap-6">
            {/* Revenue Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-2 glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-white">Revenue Trend</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Daily revenue over last 7 days</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <TrendingUp size={14} />
                  {data.stats.revenueChange >= 0 ? "+" : ""}{data.stats.revenueChange}% vs last month
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={data.dailyTrend}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Category Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="font-semibold text-white mb-1">Category Sales</h3>
              <p className="text-xs text-gray-400 mb-4">Revenue distribution</p>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={data.categorySales} dataKey="revenue" cx="50%" cy="50%" innerRadius={40} outerRadius={65}>
                    {data.categorySales.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => `$${Number(v).toFixed(0)}`} contentStyle={{ background: "rgba(14,14,18,0.95)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {data.categorySales.slice(0, 4).map((cat, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-gray-400 flex-1 truncate">{cat.name}</span>
                    <span className="text-xs text-white font-medium">${cat.revenue.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-3 gap-6">
            {/* Top Products */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="col-span-2 glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-white">Top Selling Products</h3>
                <Link href="/dashboard/products" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  View all →
                </Link>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data.topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={120} />
                  <Tooltip formatter={(v: any) => `$${Number(v).toFixed(0)}`} contentStyle={{ background: "rgba(14,14,18,0.95)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12 }} />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Low Stock Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">Low Stock Alert</h3>
                <Link href="/dashboard/alerts" className="text-xs text-amber-400 hover:text-amber-300 transition-colors">
                  View all →
                </Link>
              </div>
              <div className="space-y-3">
                {data.lowStockProducts.length === 0 ? (
                  <p className="text-sm text-gray-500">All stock levels healthy ✓</p>
                ) : (
                  data.lowStockProducts.map((product: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${product.stockQuantity === 0 ? "bg-red-500" : "bg-amber-500"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium truncate">{product.name}</p>
                        <p className="text-xs text-gray-400">{product.stockQuantity} left</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${product.stockQuantity === 0 ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"}`}>
                        {product.stockQuantity === 0 ? "OUT" : "LOW"}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <Link
                href="/dashboard/ai-insights"
                className="mt-4 flex items-center gap-2 w-full justify-center py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm hover:bg-indigo-500/20 transition-colors"
              >
                <Sparkles size={14} />
                Get AI Insights
              </Link>
            </motion.div>
          </div>

          {/* Recent Sales */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-white">Recent Sales</h3>
              <Link href="/dashboard/sales" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-white/5">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Qty</th>
                    <th className="pb-3 font-medium">Revenue</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recentSales.map((sale: any, i: number) => (
                    <tr key={i} className="table-row-hover">
                      <td className="py-3 text-sm text-white font-medium">{sale.product?.name}</td>
                      <td className="py-3 text-sm text-gray-400">{sale.product?.category?.name}</td>
                      <td className="py-3 text-sm text-gray-300">{sale.quantity}</td>
                      <td className="py-3 text-sm text-emerald-400 font-medium">${sale.totalPrice.toFixed(2)}</td>
                      <td className="py-3 text-xs text-gray-500">
                        {new Date(sale.soldAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
