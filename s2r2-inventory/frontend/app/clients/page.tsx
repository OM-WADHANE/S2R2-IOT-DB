"use client";
// app/clients/page.tsx
import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { getClients, createClient, updateClient, deleteClient } from "@/lib/api";
import { Client } from "@/types";
import { Search, X, UserPlus, Users } from "lucide-react";

const EMPTY_CLIENT: Omit<Client, "id" | "createdAt"> = {
  clientName: "", companyName: "", phone: "", email: "", address: "", gstNo: "", status: "ACTIVE",
};

export default function ClientsPage() {
  const [clients,  setClients]  = useState<Client[]>([]);
  const [filtered, setFiltered] = useState<Client[]>([]);
  const [search,   setSearch]   = useState("");
  const [status,   setStatus]   = useState("");
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState<Partial<Client> | null>(null);
  const [isNew,    setIsNew]    = useState(false);

  const fetchClients = useCallback(async () => {
    try {
      const { clients } = await getClients();
      setClients(clients);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(clients.filter(c => {
      const hay = `${c.clientName} ${c.companyName} ${c.phone} ${c.email} ${c.address}`.toLowerCase();
      return (!q || hay.includes(q)) && (!status || c.status === status);
    }));
  }, [clients, search, status]);

  function openAdd()             { setIsNew(true);  setModal({ ...EMPTY_CLIENT }); }
  function openEdit(c: Client)   { setIsNew(false); setModal({ ...c }); }
  function closeModal()          { setModal(null); }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    if (isNew) {
      await createClient(modal);
    } else {
      await updateClient(modal.id!, modal);
    }
    closeModal();
    fetchClients();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this client?")) return;
    await deleteClient(id);
    fetchClients();
  }

  function exportExcel() {
    // Simple CSV export (xlsx library can be added the same way as the original)
    const header = "ID,Client Name,Company,Phone,Email,Address,GST,Status";
    const rows   = filtered.map(c =>
      [c.id, c.clientName, c.companyName, c.phone, c.email, c.address, c.gstNo, c.status].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "clients.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const activeCount = clients.filter(c => c.status === "ACTIVE").length;

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Clients</h2>
          <p className="text-gray-500 text-sm">Cards + editable table with full export toolset</p>
        </div>

        {/* Toolbar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search clients…"
                className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700"
            >
              <UserPlus size={14} /> Add Client
            </button>
            <button
              onClick={exportExcel}
              className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700"
            >
              Export CSV
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-sm text-gray-700 dark:text-gray-300">
          <strong>Client Summary:</strong> Total <strong>{clients.length}</strong>, active{" "}
          <strong>{activeCount}</strong>, visible <strong>{filtered.length}</strong>.
        </div>

        {/* Cards */}
        {loading ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow h-44 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Users size={64} className="mx-auto mb-4 opacity-30" />
            <p>No clients found</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(c => (
              <div key={c.id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{c.clientName}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
                    {c.status.toLowerCase()}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3">{c.companyName}</p>
                <div className="text-xs text-gray-500 space-y-1 mb-4">
                  <p>📞 {c.phone || "—"}</p>
                  <p>✉️ {c.email || "—"}</p>
                  <p>📍 {c.address || "—"}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openEdit(c)}
                    className="py-1.5 rounded bg-blue-600 text-white text-xs hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="py-1.5 rounded bg-red-100 text-red-600 text-xs hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
          <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold text-sm bg-gray-50 dark:bg-gray-900">
            Editable Table
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300">
                <tr>
                  {["ID","Client Name","Company","Phone","Email","Address","Status","Created","Actions"].map(h => (
                    <th key={h} className="text-left px-3 py-2 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-3 py-2">{c.id}</td>
                    <td className="px-3 py-2 font-medium">{c.clientName}</td>
                    <td className="px-3 py-2">{c.companyName}</td>
                    <td className="px-3 py-2">{c.phone}</td>
                    <td className="px-3 py-2">{c.email}</td>
                    <td className="px-3 py-2">{c.address}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${c.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
                        {c.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-3 py-2">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-3 py-2 flex gap-1">
                      <button onClick={() => openEdit(c)} className="text-blue-600 hover:underline">Edit</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold text-lg text-gray-800 dark:text-white">
                {isNew ? "Add Client" : "Edit Client"}
              </h4>
              <button onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="grid md:grid-cols-2 gap-3">
              {(["clientName","companyName","phone","email","address","gstNo"] as const).map(field => (
                <div key={field} className={field === "address" ? "md:col-span-2" : ""}>
                  <label className="text-xs text-gray-500 capitalize">{field.replace(/([A-Z])/g, " $1")}</label>
                  <input
                    value={(modal as Record<string, string>)[field] || ""}
                    onChange={e => setModal({ ...modal, [field]: e.target.value })}
                    required={field === "clientName"}
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-500">Status</label>
                <select
                  value={modal.status || "ACTIVE"}
                  onChange={e => setModal({ ...modal, status: e.target.value as Client["status"] })}
                  className="w-full border rounded-lg px-3 py-2 mt-1 text-sm dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
