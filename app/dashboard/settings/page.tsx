"use client";

import { motion } from "framer-motion";
import { UserProfile } from "@clerk/nextjs";

export default function SettingsPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden"
      >
        <UserProfile
          routing="hash"
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "bg-transparent shadow-none border-0 w-full rounded-none",
              navbar: "hidden",
              pageScrollBox: "p-6",
              profileSection: "mb-8",
              headerTitle: "text-white text-xl",
              headerSubtitle: "text-gray-400",
              badge: "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30",
              profileSectionTitle: "text-gray-400 font-medium border-b border-white/5 pb-2 mb-4",
              profileSectionContent: "text-white",
              formButtonPrimary: "bg-indigo-600 hover:bg-indigo-500 text-white",
              formFieldLabel: "text-gray-400",
              formFieldInput: "bg-white/5 border border-white/10 text-white focus:border-indigo-500",
              formFieldInputShowPasswordButton: "text-gray-400 hover:text-white",
              dividerLine: "bg-white/5",
              dividerText: "text-gray-500",
            },
          }}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h3 className="font-semibold text-white mb-4">Notification Preferences</h3>
        <div className="space-y-4">
          {[
            { id: "stock", label: "Low stock alerts", desc: "Get notified when items drop below threshold" },
            { id: "sales", label: "Daily sales digest", desc: "A summary of your daily store performance" },
            { id: "ai", label: "AI recommendations", desc: "Smart insights from Gemini about your inventory" },
          ].map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-colors">
              <div>
                <p className="font-medium text-white text-sm">{item.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
              </label>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
