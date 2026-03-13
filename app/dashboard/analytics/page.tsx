"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart2, TrendingUp, TrendingDown, DollarSign,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then(r => r.ok ? r.json() : null).then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 shimmer rounded-lg" />
        <div className="grid grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-72 shimmer rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Deep insights into your inventory performance</p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: "Total Revenue", value: `$${data?.stats?.totalRevenue?.toFixed(0) || 0}`, change: data?.stats?.revenueChange || 0, icon: DollarSign, color: "from-indigo-500 to-purple-600" },
          { label: "Units Sold", value: data?.stats?.salesCount || 0, icon: TrendingUp, color: "from-emerald-500 to-teal-600" },
          { label: "Avg Order Value", value: data?.stats?.totalSales > 0 ? `$${(data.stats.totalRevenue / data.stats.totalSales).toFixed(0)}` : "$0", icon: BarChart2, color: "from-cyan-500 to-blue-600" },
          { label: "Low Stock Items", value: data?.stats?.lowStockCount || 0, icon: TrendingDown, color: "from-amber-500 to-orange-600" },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5"
          >
            <div className={`w-10 h-10 rounded-xl bg-linear-to-br ${kpi.color} flex items-center justify-center mb-3`}>
              <kpi.icon size={18} className="text-white" />
            </div>
            <p className="text-xs text-gray-400">{kpi.label}</p>
            <p className="text-xl font-bold text-white mt-1">{kpi.value}</p>
            {kpi.change !== undefined && (
              <p className={`text-xs mt-1 ${kpi.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {kpi.change >= 0 ? "▲" : "▼"} {Math.abs(kpi.change)}% vs last period
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Revenue Area */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <h3 className="font-semibold text-white mb-1">Daily Revenue (7 days)</h3>
        <p className="text-xs text-gray-400 mb-6">Combined revenue vs units sold</p>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data?.dailyTrend || []}>
            <defs>
              <linearGradient id="revGradA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="salesGradA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "rgba(14,14,18,0.95)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGradA)" name="Revenue ($)" />
            <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} fill="url(#salesGradA)" name="Units Sold" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid grid-cols-2 gap-6">
        {/* Category Bars */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="font-semibold text-white mb-1">Revenue by Category</h3>
          <p className="text-xs text-gray-400 mb-6">30-day category performance</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.categorySales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "rgba(14,14,18,0.95)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12 }} formatter={(v: any) => `$${Number(v).toFixed(0)}`} />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {(data?.categorySales || []).map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="font-semibold text-white mb-1">Sales Distribution</h3>
          <p className="text-xs text-gray-400 mb-4">Category share of total revenue</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={data?.categorySales || []} dataKey="revenue" cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3}>
                {(data?.categorySales || []).map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "rgba(14,14,18,0.95)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12 }} formatter={(v: any) => `$${Number(v).toFixed(0)}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {(data?.categorySales || []).map((cat: any, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-gray-400 truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top Products Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
        <h3 className="font-semibold text-white mb-6">Top Products by Revenue</h3>
        <div className="space-y-4">
          {(data?.topProducts || []).map((p: any, i: number) => {
            const maxRevenue = data.topProducts[0]?.revenue || 1;
            return (
              <div key={i} className="flex items-center gap-4">
                <span className="text-sm text-gray-500 w-5 text-right">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-white font-medium">{p.name}</span>
                    <span className="text-sm text-emerald-400 font-semibold">${p.revenue.toFixed(0)}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${(p.revenue / maxRevenue) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{p.qty} units sold</p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
