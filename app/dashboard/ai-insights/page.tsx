"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Brain, TrendingUp, AlertTriangle, ShieldCheck, HeartPulse } from "lucide-react";
import { AIInsight } from "../../../lib/ai";

export default function AIInsightsPage() {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [healthScore, setHealthScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ai-insights", { method: "POST" })
      .then((r) => r.json())
      .then((data) => {
        if (data.insights) setInsights(data.insights);
        if (data.healthScore !== undefined) setHealthScore(data.healthScore);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  const getInsightStyle = (type: string) => {
    switch (type) {
      case "warning":
        return { icon: AlertTriangle, color: "amber", ring: "border-amber-500/30", bg: "bg-amber-500/10" };
      case "success":
        return { icon: TrendingUp, color: "emerald", ring: "border-emerald-500/30", bg: "bg-emerald-500/10" };
      case "opportunity":
        return { icon: Sparkles, color: "indigo", ring: "border-indigo-500/30", bg: "bg-indigo-500/10" };
      default:
        return { icon: Brain, color: "cyan", ring: "border-cyan-500/30", bg: "bg-cyan-500/10" };
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center animate-pulse">
            <Brain size={24} className="text-indigo-400" />
          </div>
          <div>
            <div className="h-6 w-48 shimmer rounded-md mb-2" />
            <div className="h-4 w-64 shimmer rounded-md" />
          </div>
        </div>
        <div className="h-40 shimmer rounded-xl w-64 mb-8" />
        <div className="grid grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-40 shimmer rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Brain size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Insights</h1>
            <p className="text-gray-400 text-sm mt-1">Powered by Google Gemini</p>
          </div>
        </div>
      </div>

      {healthScore !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-6 w-fit relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-linear-to-br from-indigo-500/10 to-purple-600/10 pointer-events-none" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                <circle
                  cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                  className={healthScore >= 80 ? "text-emerald-500" : healthScore >= 50 ? "text-amber-500" : "text-red-500"}
                  strokeDasharray={40 * 2 * Math.PI}
                  strokeDashoffset={40 * 2 * Math.PI - (healthScore / 100) * (40 * 2 * Math.PI)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-white">{healthScore}</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <HeartPulse size={16} className={healthScore >= 80 ? "text-emerald-400" : healthScore >= 50 ? "text-amber-400" : "text-red-400"} />
                <h3 className="font-semibold text-white">Inventory Health Score</h3>
              </div>
              <p className="text-sm text-gray-400 max-w-[200px]">
                {healthScore >= 80
                  ? "Your inventory is in great shape!"
                  : healthScore >= 50
                  ? "Needs attention. Check warnings below."
                  : "Critical action required to prevent stockouts."}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, i) => {
          const style = getInsightStyle(insight.type);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card p-6 border ${style.ring} group hover:scale-[1.02] transition-transform duration-300`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${style.color === 'emerald' ? 'from-emerald-500 to-teal-600' : style.color === 'amber' ? 'from-amber-500 to-orange-600' : style.color === 'indigo' ? 'from-indigo-500 to-purple-600' : 'from-cyan-500 to-blue-600'} flex items-center justify-center shrink-0 shadow-lg shadow-${style.color}-500/20`}>
                  <style.icon size={22} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white">{insight.title}</h3>
                    {insight.type === "opportunity" && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">Opportunity</span>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">{insight.message}</p>
                  {insight.product && (
                    <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 w-fit border border-white/10">
                      <ShieldCheck size={14} className="text-indigo-400" />
                      <span className="text-xs text-gray-400 font-medium">Target:</span>
                      <span className="text-xs text-white font-medium">{insight.product}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
        {insights.length === 0 && !loading && (
          <div className="col-span-full py-12 text-center text-gray-400">
            No insights could be generated. Try adding more sales data.
          </div>
        )}
      </div>
    </div>
  );
}
