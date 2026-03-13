"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BarChart3,
  Package,
  TrendingUp,
  Zap,
  Shield,
  Brain,
  ArrowRight,
  CheckCircle,
  Star,
} from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Live dashboards with revenue trends, category breakdowns, and sales velocity.",
    color: "from-indigo-500 to-purple-600",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    desc: "Google Gemini analyzes your stock and tells you exactly what to restock and when.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: Package,
    title: "Smart Inventory Tracking",
    desc: "Track stock levels with automated alerts before you run out.",
    color: "from-violet-500 to-indigo-600",
  },
  {
    icon: TrendingUp,
    title: "Sales Intelligence",
    desc: "Record every sale, see trends, and predict future demand with precision.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: Zap,
    title: "Predictive Restocking",
    desc: "Know exactly when to reorder — before your shelves go empty.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    desc: "Bank-grade authentication and data security for your business.",
    color: "from-rose-500 to-pink-600",
  },
];

const stats = [
  { value: "10,000+", label: "Products Tracked" },
  { value: "$2.4M+", label: "Revenue Monitored" },
  { value: "99.9%", label: "Uptime" },
  { value: "3.2x", label: "Faster Restocking" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-gray-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Package size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">StockIQ</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#stats" className="hover:text-white transition-colors">Stats</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-all hover:shadow-lg hover:shadow-indigo-500/25"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-cyan-600/8 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-2 mb-8 text-sm text-indigo-400">
              <Zap size={14} />
              AI-Powered Inventory Management
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
          >
            Know your stock.
            <br />
            <span className="gradient-text">Predict your sales.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            The intelligent inventory platform that uses AI to predict restocking needs,
            analyze sales trends, and keep your business always one step ahead.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <Link
              href="/sign-up"
              className="flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-0.5"
            >
              Start for Free
              <ArrowRight size={20} />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 glass text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:bg-white/10"
            >
              View Dashboard
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-4 flex items-center justify-center gap-6 text-sm text-gray-500"
          >
            {["No credit card required", "Free 30-day trial", "Cancel anytime"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-indigo-400" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="max-w-6xl mx-auto mt-16"
        >
          <div className="glass-card p-2 glow-indigo">
            <div className="bg-gray-900 rounded-xl p-6 min-h-[300px] border border-white/5">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <div className="ml-4 flex-1 h-6 bg-white/5 rounded-md" />
              </div>
              {/* Mock dashboard UI */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Total Revenue", value: "$124,580", change: "+12%", color: "indigo" },
                  { label: "Products", value: "342", change: "+5", color: "purple" },
                  { label: "Low Stock", value: "8", change: "urgent", color: "amber" },
                  { label: "Sales Today", value: "$4,230", change: "+22%", color: "emerald" },
                ].map((stat, i) => (
                  <div key={i} className={`bg-${stat.color}-500/10 border border-${stat.color}-500/20 rounded-xl p-4`}>
                    <p className="text-xs text-gray-400 mb-2">{stat.label}</p>
                    <p className="text-xl font-bold text-white">{stat.value}</p>
                    <p className={`text-xs text-${stat.color}-400 mt-1`}>{stat.change}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 bg-white/3 rounded-xl p-4 h-40">
                  <p className="text-xs text-gray-400 mb-3">Revenue Trend</p>
                  <div className="flex items-end gap-2 h-24">
                    {[35, 55, 40, 70, 60, 85, 75, 90, 65, 80, 95, 88].map((h, i) => (
                      <div key={i}
                        className="flex-1 rounded-t-sm bg-linear-to-t from-indigo-600 to-purple-500 opacity-80"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="bg-white/3 rounded-xl p-4 h-40">
                  <p className="text-xs text-gray-400 mb-3">AI Insight</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2 bg-amber-500/10 rounded-lg p-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5" />
                      <p className="text-xs text-gray-300">SSD 2TB stock depletes in 3 days</p>
                    </div>
                    <div className="flex items-start gap-2 bg-indigo-500/10 rounded-lg p-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5" />
                      <p className="text-xs text-gray-300">Wireless Mouse sales up 32% this week</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 px-6 border-y border-white/5">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Everything you need to{" "}
              <span className="gradient-text">run smarter</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Built for modern businesses that want to stay ahead — not just stay stocked.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 hover:border-indigo-500/30 transition-all group"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-linear-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-card p-12 glow-indigo">
            <h2 className="text-4xl font-bold mb-4">
              Ready to take control of your inventory?
            </h2>
            <p className="text-gray-400 mb-8 text-lg">
              Join thousands of businesses using AI to manage smarter.
            </p>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-10 py-4 rounded-xl font-semibold text-lg transition-all hover:shadow-2xl hover:shadow-indigo-500/30"
            >
              Get Started for Free
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Package size={12} className="text-white" />
            </div>
            <span className="font-bold text-sm gradient-text">StockIQ</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 StockIQ. Built with ❤️ for hackathons.</p>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} className="text-amber-400 fill-amber-400" />
            ))}
            <span className="text-gray-400 text-xs ml-2">4.9/5 rating</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
