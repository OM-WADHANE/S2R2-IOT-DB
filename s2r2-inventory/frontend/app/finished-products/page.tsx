"use client";
// app/finished-products/page.tsx
import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { getFinishedProducts, updateFinishedProduct } from "@/lib/api";
import { FinishedProduct } from "@/types";
import { Search, X, Box } from "lucide-react";

function StatusBadge({ status }: { status: FinishedProduct["status"] }) {
  return status === "ACTIVE"
    ? <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-semibold">Active</span>
    : <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-semibold">Hold</span>;
}

export default function FinishedProductsPage() {
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [filtered, setFiltered] = useState<FinishedProduct[]>([]);
  const [search,   setSearch]   = useState("");
  const [status,   setStatus]   = useState("");
  const [loading,  setLoading]  = useState(true);
  const [editing,  setEditing]  = useState<FinishedProduct | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const { products } = await getFinishedProducts();
      setProducts(products);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    setFiltered(products.filter(p => {
      const q = search.toLowerCase();
      const matchText = !q || `${p.name} ${p.unit} ${p.status}`.toLowerCase().includes(q);
      const matchStat = !status || p.status === status;
      return matchText && matchStat;
    }));
  }, [products, search, status]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    await updateFinishedProduct(editing.id, {
      name: editing.name, qty: editing.qty, unit: editing.unit, status: editing.status
    });
    setEditing(null);
    fetchProducts();
  }

  function exportCsv() {
    const header = "ID,Name,Qty,Unit,Status";
    const rows   = filtered.map(p => `${p.id},${p.name},${p.qty},${p.unit},${p.status}`);
    const blob   = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url    = URL.createObjectURL(blob);
    const a      = document.createElement("a");
    a.href = url; a.download = "finished-products.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const totalQty  = products.reduce((s, p) => s + p.qty, 0);
  const readyCount = products.filter(p => p.status === "ACTIVE").length;

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Finished Products</h2>
          <p className="text-gray-500 text-sm">Edit, filter, and export finished inventory</p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, unit, or status…"
                className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="HOLD">Hold</option>
            </select>
            <button
              onClick={exportCsv}
              className="px-4 py-2 rounded-lg bg-sky-600 text-white text-sm hover:bg-sky-700"
            >
              Export CSV
            </button>
            <button
              onClick={() => { setSearch(""); setStatus(""); }}
              className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-sm"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-sm text-gray-700 dark:text-gray-300">
          <strong>Summary:</strong> Total products <strong>{products.length}</strong>, total qty{" "}
          <strong>{totalQty}</strong>, ready stock <strong>{readyCount}</strong>, visible{" "}
          <strong>{filtered.length}</strong>.
        </div>

        {/* Cards */}
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow h-40 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Box size={64} className="mx-auto mb-4 opacity-30" />
            <p>No finished products found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {filtered.map(product => (
              <div key={product.id} className="bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-gray-800 dark:text-white">{product.name}</h3>
                  <StatusBadge status={product.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                  <div><p className="text-gray-400 text-xs">Qty</p><p className="font-semibold text-blue-600">{product.qty}</p></div>
                  <div><p className="text-gray-400 text-xs">Unit</p><p className="font-semibold">{product.unit}</p></div>
                  <div><p className="text-gray-400 text-xs">Category</p><p className="font-semibold">{product.category}</p></div>
                  <div><p className="text-gray-400 text-xs">ID</p><p className="font-semibold">FP-{product.id}</p></div>
                </div>
                <button
                  onClick={() => setEditing(product)}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Table View */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
          <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-900">
            Table View
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300">
                <tr>
                  {["Name","Qty","Unit","Status"].map(h => (
                    <th key={h} className="text-left px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-t dark:border-gray-700">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3">{p.qty}</td>
                    <td className="px-4 py-3">{p.unit}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md p-5">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold text-lg text-gray-800 dark:text-white">Edit Product</h4>
              <button onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Name</label>
                <input
                  value={editing.name}
                  onChange={e => setEditing({ ...editing, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-800 dark:border-gray-700"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Qty</label>
                <input
                  type="number"
                  min={0}
                  value={editing.qty}
                  onChange={e => setEditing({ ...editing, qty: Number(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-800 dark:border-gray-700"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Unit</label>
                <input
                  value={editing.unit}
                  onChange={e => setEditing({ ...editing, unit: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-800 dark:border-gray-700"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Status</label>
                <select
                  value={editing.status}
                  onChange={e => setEditing({ ...editing, status: e.target.value as FinishedProduct["status"] })}
                  className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="HOLD">Hold</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
