"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Plus,
  X,
  AlertTriangle,
  TrendingDown,
  Package,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  stockQuantity: number;
  category: { name: string };
}

interface Sale {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  soldAt: string;
  note?: string;
  product: { name: string; category: { name: string } };
}

function RecordSaleModal({
  open, onClose, products, onSave
}: { open: boolean; onClose: () => void; products: Product[]; onSave: () => void }) {
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedProduct = products.find(p => p.id === productId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: parseInt(quantity), note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to record sale");
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative glass-card p-6 w-full max-w-md z-10"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Record Sale</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Product *</label>
            <select
              required
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (Stock: {p.stockQuantity})</option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <p className="text-xs text-gray-400">Unit Price: <span className="text-white font-semibold">${selectedProduct.price}</span></p>
              <p className="text-xs text-gray-400 mt-0.5">Available Stock: <span className="text-emerald-400 font-semibold">{selectedProduct.stockQuantity} units</span></p>
            </div>
          )}

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Quantity *</label>
            <input
              required
              type="number"
              min="1"
              max={selectedProduct?.stockQuantity || 9999}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          {selectedProduct && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-sm text-gray-300">
                Total: <span className="text-emerald-400 font-bold text-lg">${(selectedProduct.price * parseInt(quantity || "0")).toFixed(2)}</span>
              </p>
            </div>
          )}

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Note (optional)</label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
              placeholder="e.g. Customer #1234"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm disabled:opacity-50">
              {loading ? "Recording..." : "Record Sale"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalUnits, setTotalUnits] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    const [salesRes, productsRes] = await Promise.all([
      fetch("/api/sales?days=30"),
      fetch("/api/products"),
    ]);
    if (salesRes.ok) {
      const data = await salesRes.json();
      setSales(data);
      setTotalRevenue(data.reduce((s: number, sale: Sale) => s + sale.totalPrice, 0));
      setTotalUnits(data.reduce((s: number, sale: Sale) => s + sale.quantity, 0));
    }
    if (productsRes.ok) setProducts(await productsRes.json());
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Sales</h1>
          <p className="text-gray-400 text-sm mt-1">Recording & history for last 30 days</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-medium transition-all text-sm"
        >
          <Plus size={16} />
          Record Sale
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: "Total Revenue (30d)", value: `$${totalRevenue.toFixed(0)}`, icon: ShoppingCart, color: "from-emerald-500 to-teal-600" },
          { label: "Units Sold", value: totalUnits.toString(), icon: TrendingDown, color: "from-indigo-500 to-purple-600" },
          { label: "Transactions", value: sales.length.toString(), icon: Package, color: "from-cyan-500 to-blue-600" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5 flex items-center gap-4"
          >
            <div className={`w-11 h-11 rounded-xl bg-linear-to-br ${stat.color} flex items-center justify-center`}>
              <stat.icon size={20} className="text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-xs">{stat.label}</p>
              <p className="text-xl font-bold text-white">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Sales Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-12 shimmer rounded-xl" />)}
          </div>
        ) : sales.length === 0 ? (
          <div className="p-16 text-center">
            <ShoppingCart size={40} className="text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">No sales recorded yet.</p>
            <button onClick={() => setModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
              Record Your First Sale
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs text-gray-500 font-medium px-6 py-4">Product</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Category</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Qty</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Unit Price</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Total</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sales.map((sale, i) => (
                  <motion.tr
                    key={sale.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="table-row-hover"
                  >
                    <td className="px-6 py-3 text-sm text-white font-medium">{sale.product.name}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">{sale.product.category.name}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{sale.quantity}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">${sale.unitPrice.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-emerald-400 font-semibold">${sale.totalPrice.toFixed(2)}</td>
                    <td className="px-6 py-3 text-xs text-gray-500">
                      {new Date(sale.soldAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <RecordSaleModal open={modalOpen} onClose={() => setModalOpen(false)} products={products} onSave={fetchData} />
        )}
      </AnimatePresence>
    </div>
  );
}
