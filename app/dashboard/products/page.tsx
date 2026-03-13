"use client";

import { useEffect, useState, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package,
  AlertTriangle,
  CheckCircle,
  X,
  Filter,
} from "lucide-react";
import { generateSKU } from "../../../lib/utils";

interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string;
  categoryId: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  supplier?: string;
  category: { id: string; name: string };
}

interface Category {
  id: string;
  name: string;
}

const DEMO_CATEGORIES: Category[] = [
  { id: "electronics", name: "Electronics" },
  { id: "peripherals", name: "Peripherals" },
  { id: "accessories", name: "Accessories" },
  { id: "audio", name: "Audio" },
  { id: "storage", name: "Storage" },
];

function StockBadge({ qty, threshold }: { qty: number; threshold: number }) {
  if (qty === 0) return <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium">Out of Stock</span>;
  if (qty <= threshold * 0.5) return <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 font-medium">Critical</span>;
  if (qty <= threshold) return <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">Low</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">In Stock</span>;
}

function ProductModal({
  open,
  onClose,
  product,
  categories,
  onSave,
  onLocalCreate,
}: {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  categories: Category[];
  onSave: () => void;
  onLocalCreate?: (data: {
    name: string;
    sku: string;
    description?: string;
    categoryId: string;
    price: number;
    stockQuantity: number;
    lowStockThreshold: number;
    supplier?: string;
  }) => void;
}) {
  const isEdit = !!product;
  const [formData, setFormData] = useState({
    name: product?.name || "",
    sku: product?.sku || "",
    description: product?.description || "",
    categoryId: product?.categoryId || "",
    price: product?.price?.toString() || "",
    stockQuantity: product?.stockQuantity?.toString() || "",
    lowStockThreshold: product?.lowStockThreshold?.toString() || "10",
    supplier: product?.supplier || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setFormData({
        name: product?.name || "",
        sku: product?.sku || generateSKU(""),
        description: product?.description || "",
        categoryId: product?.categoryId || (categories[0]?.id || ""),
        price: product?.price?.toString() || "",
        stockQuantity: product?.stockQuantity?.toString() || "",
        lowStockThreshold: product?.lowStockThreshold?.toString() || "10",
        supplier: product?.supplier || "",
      });
      setError("");
    }
  }, [open, product, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const url = isEdit ? `/api/products/${product!.id}` : "/api/products";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");
      onSave();
      onClose();
    } catch (err: any) {
      // If API/database is unavailable in demo mode, fall back to local-only products
      if (!isEdit && onLocalCreate) {
        onLocalCreate({
          name: formData.name,
          sku: formData.sku,
          description: formData.description || undefined,
          categoryId: formData.categoryId,
          price: parseFloat(formData.price || "0"),
          stockQuantity: parseInt(formData.stockQuantity || "0", 10),
          lowStockThreshold: parseInt(formData.lowStockThreshold || "10", 10) || 10,
          supplier: formData.supplier || undefined,
        });
        onClose();
        return;
      }
      setError(err.message || "Failed to save product");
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
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative glass-card p-6 w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{isEdit ? "Edit Product" : "Add Product"}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Product Name *</label>
              <input
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="e.g. Wireless Mouse"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (!isEdit) setFormData(prev => ({ ...prev, name: e.target.value, sku: generateSKU(e.target.value) }));
                }}
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">SKU *</label>
              <input
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="e.g. WM-001"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Category *</label>
            <select
              required
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Price ($) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Stock Quantity *</label>
              <input
                required
                type="number"
                min="0"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="0"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Low Stock Threshold</label>
              <input
                type="number"
                min="1"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="10"
                value={formData.lowStockThreshold}
                onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Supplier</label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="Supplier name"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Description</label>
            <textarea
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors resize-none"
              placeholder="Optional product description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors text-sm disabled:opacity-50"
            >
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryFilter) params.set("category", categoryFilter);
    const res = await fetch(`/api/products?${params}`);
    if (res.ok) {
      setProducts(await res.json());
    } else {
      // In demo fallback mode, keep whatever local products we have
      setProducts([]);
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        setCategories(await res.json());
      } else {
        setCategories(DEMO_CATEGORIES);
      }
    } catch {
      // If backend is down or DB is misconfigured, fall back to static demo categories
      setCategories(DEMO_CATEGORIES);
    }
  };

  useEffect(() => { fetchProducts(); fetchCategories(); }, []);
  useEffect(() => { if (!loading) fetchProducts(); }, [search, categoryFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    fetchProducts();
  };

  const allProducts = [...localProducts, ...products];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-gray-400 text-sm mt-1">{allProducts.length} products in inventory</p>
        </div>
        <button
          onClick={() => { setEditProduct(null); setModalOpen(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl font-medium transition-all text-sm"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-12 shimmer rounded-xl" />)}
          </div>
        ) : allProducts.length === 0 ? (
          <div className="p-16 text-center">
            <Package size={40} className="text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No products found. Add your first product or load demo data from the dashboard.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs text-gray-500 font-medium px-6 py-4">Product</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">SKU</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Category</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Price</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Stock</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Status</th>
                  <th className="text-right text-xs text-gray-500 font-medium px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allProducts.map((product, i) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="table-row-hover"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center">
                          <Package size={14} className="text-indigo-400" />
                        </div>
                        <div>
                          <p className="text-sm text-white font-medium">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.supplier || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-400 font-mono">{product.sku}</td>
                    <td className="px-4 py-4">
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                        {product.category?.name}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-white font-medium">${product.price.toFixed(2)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white">{product.stockQuantity}</span>
                        <span className="text-xs text-gray-500">/ {product.lowStockThreshold} min</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <StockBadge qty={product.stockQuantity} threshold={product.lowStockThreshold} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditProduct(product); setModalOpen(true); }}
                          className="p-2 rounded-lg hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-400 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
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
          <ProductModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            product={editProduct}
            categories={categories}
            onSave={fetchProducts}
            onLocalCreate={(data) => {
              const category = categories.find((c) => c.id === data.categoryId) || DEMO_CATEGORIES[0];
              setLocalProducts((prev) => [
                {
                  id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
                  name: data.name,
                  sku: data.sku,
                  description: data.description,
                  categoryId: data.categoryId,
                  price: data.price,
                  stockQuantity: data.stockQuantity,
                  lowStockThreshold: data.lowStockThreshold,
                  supplier: data.supplier,
                  category: { id: category.id, name: category.name },
                },
                ...prev,
              ]);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
