"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart2,
  AlertTriangle,
  Settings,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { cn } from "../lib/utils";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/products", icon: Package, label: "Products" },
  { href: "/dashboard/sales", icon: ShoppingCart, label: "Sales" },
  { href: "/dashboard/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/dashboard/alerts", icon: AlertTriangle, label: "Alerts" },
  { href: "/dashboard/ai-insights", icon: Sparkles, label: "AI Insights" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 flex flex-col border-r border-white/5 bg-gray-950/95 backdrop-blur-xl z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Package size={18} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-base gradient-text">StockIQ</span>
            <p className="text-[10px] text-gray-500">Inventory Intelligence</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-widest px-3 mb-3">
          Main Menu
        </p>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "sidebar-link group",
                isActive
                  ? "active"
                  : "text-gray-400 hover:text-white"
              )}
            >
              <item.icon
                size={18}
                className={cn(
                  "transition-colors",
                  isActive ? "text-indigo-400" : "text-gray-500 group-hover:text-gray-300"
                )}
              />
              <span className="flex-1">{item.label}</span>
              {isActive && (
                <ChevronRight size={14} className="text-indigo-400 opacity-70" />
              )}
              {item.label === "Alerts" && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                  !
                </span>
              )}
              {item.label === "AI Insights" && (
                <span className="flex h-5 items-center rounded-full bg-indigo-500/20 px-1.5 text-indigo-400 text-[10px] font-bold">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
          <UserButton appearance={{ elements: { avatarBox: "w-8 h-8" } }} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">My Account</p>
            <p className="text-xs text-gray-500">Manage profile</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
