"use client";
// app/raw-materials/page.tsx
import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { getRawMaterials } from "@/lib/api";
import { RawMaterial } from "@/types";
import { Search, FileSpreadsheet, FileText } from "lucide-react";

function StatusBadge({ status }: { status: RawMaterial["status"] }) {
  const map = {
    active: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    low:    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
    out:    "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  } as const;
  const label = { active: "In Stock", low: "Low Stock", out: "Out of Stock" } as const;
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${map[status]}`}>
      {label[status]}
    </span>
  );
}

export default function RawMaterialsPage() {
  const [items,    setItems]    = useState<RawMaterial[]>([]);
  const [filtered, setFiltered] = useState<RawMaterial[]>([]);
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("");
  const [status,   setStatus]   = useState("");
  const [loading,  setLoading]  = useState(true);

  const fetchItems = useCallback(async () => {
    try {
      const { items } = await getRawMaterials();
      setItems(items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  // Client-side filter (can also move to server via query params)
  useEffect(() => {
    setFiltered(items.filter(item => {
      const q = search.toLowerCase();
      const matchText = !q || `${item.name} ${item.description} ${item.supplier}`.toLowerCase().includes(q);
      const matchCat  = !category || item.category === category;
      const matchStat = !status   || item.status === status;
      return matchText && matchCat && matchStat;
    }));
  }, [items, search, category, status]);

  function exportCsv() {
    const header = ["ID","Name","Category","Quantity","Unit","Supplier","Location","Min Stock","Price","Status"].join(",");
    const rows   = filtered.map(i =>
      [i.id, i.name, i.category, i.quantity, i.unit, i.supplier, i.location, i.minStock, i.price, i.status].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "raw-materials.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const lowCount = items.filter(i => i.status === "low" || i.status === "out").length;

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Raw Materials Inventory</h2>
          <p className="text-gray-500 text-sm">Complete list with search, filter, and export</p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
          <div className="flex flex-col md:flex-row gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search materials…"
                className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">All Categories</option>
              <option>Electronics</option>
              <option>Sensors</option>
              <option>Components</option>
            </select>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">All Status</option>
              <option value="active">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
            <button
              onClick={exportCsv}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-sm hover:bg-sky-700"
            >
              <FileText size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-sm text-gray-700 dark:text-gray-300">
          <strong>Summary:</strong> Total items <strong>{items.length}</strong>, combined qty{" "}
          <strong>{totalQty}</strong>, low/out of stock <strong>{lowCount}</strong>, showing{" "}
          <strong>{filtered.length}</strong>.
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow h-52 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <FileSpreadsheet size={64} className="mx-auto mb-4 opacity-30" />
            <p>No materials found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(item => (
              <div key={item.id} className="bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">{item.name}</h3>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{item.description}</p>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <p className="text-gray-400 text-xs">Quantity</p>
                    <p className="font-semibold text-blue-600">{item.quantity} {item.unit}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Min Stock</p>
                    <p className="font-semibold">{item.minStock} {item.unit}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Supplier</p>
                    <p className="font-semibold">{item.supplier}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Location</p>
                    <p className="font-semibold">{item.location}</p>
                  </div>
                </div>
                <div className="border-t dark:border-gray-700 pt-3 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-400">Unit Price</p>
                    <p className="font-bold text-green-600">₹{item.price.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Last Updated</p>
                    <p className="text-xs font-medium">{new Date(item.lastUpdated).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
