"use client";
// app/page.tsx — Dashboard
import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import StatCard  from "@/components/ui/StatCard";
import { getDashboardStats } from "@/lib/api";
import { DashboardStats } from "@/types";
import { Truck, Box, Users, AlertTriangle, Search } from "lucide-react";

export default function DashboardPage() {
  const [stats,   setStats]   = useState<DashboardStats | null>(null);
  const [search,  setSearch]  = useState("");
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error("Dashboard stats error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const id = setInterval(fetchStats, 15_000);
    return () => clearInterval(id);
  }, [fetchStats]);

  const raw      = stats?.raw_materials;
  const finished = stats?.finished_products;
  const clients  = stats?.clients;
  const maxVal   = Math.max(...(stats?.stock_movement?.values ?? [1]), 1);

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Page heading + search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard Overview</h2>
            <p className="text-gray-500 text-sm">Live stats synced with database records</p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search modules or quick links"
              className="w-full border rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
        </div>

        {/* Stat Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow h-24 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              href="/raw-materials"
              label="Raw Materials"
              value={raw?.total_items ?? 0}
              sub={`Low Stock: ${raw?.low_stock_count ?? 0}`}
              subColor="text-amber-600"
              icon={Truck}
              iconBg="bg-amber-50"
            />
            <StatCard
              href="/finished-products"
              label="Finished Products"
              value={finished?.total_products ?? 0}
              sub={`Ready Stock: ${finished?.ready_stock ?? 0}`}
              subColor="text-emerald-600"
              icon={Box}
              iconBg="bg-emerald-50"
            />
            <StatCard
              href="/clients"
              label="Clients"
              value={clients?.total_clients ?? 0}
              sub={`New This Month: ${clients?.new_this_month ?? 0}`}
              subColor="text-sky-600"
              icon={Users}
              iconBg="bg-sky-50"
            />
            <StatCard
              label="Low Stock Alerts"
              value={stats?.low_stock_alerts?.length ?? 0}
              sub="Items below minimum threshold"
              subColor="text-red-600"
              icon={AlertTriangle}
              iconBg="bg-red-50"
            />
          </div>
        )}

        {/* Summary bar */}
        {stats && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-sm text-gray-700 dark:text-gray-300">
            <strong>Summary: </strong>
            Raw materials total <strong>{raw?.total_items ?? 0}</strong> ({raw?.low_stock_count ?? 0} low stock), 
            finished products total <strong>{finished?.total_products ?? 0}</strong> ({finished?.ready_stock ?? 0} ready), 
            clients total <strong>{clients?.total_clients ?? 0}</strong> ({clients?.new_this_month ?? 0} new this month).
          </div>
        )}

        {/* Three-column grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Quick Actions + Stock Bars */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {[
                { href: "/raw-materials",     label: "Raw Materials",     cls: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
                { href: "/finished-products", label: "Finished Products", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" },
                { href: "/clients",           label: "Manage Clients",    cls: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
              ].map(({ href, label, cls }) => (
                <a key={href} href={href} className={`px-3 py-2 rounded-lg text-sm text-center font-medium ${cls}`}>
                  {label}
                </a>
              ))}
            </div>

            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Stock Movement Snapshot</h4>
            <div className="space-y-2">
              {(stats?.stock_movement?.labels ?? []).map((label, idx) => {
                const val   = stats?.stock_movement?.values[idx] ?? 0;
                const width = Math.max(4, (val / maxVal) * 100);
                return (
                  <div key={label}>
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                      <span>{label}</span>
                      <span>{val}</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded mt-1">
                      <div className="h-2 bg-blue-500 rounded transition-all" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Low Stock Alerts */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Low Stock Alerts</h3>
            <div className="space-y-2 text-sm">
              {stats?.low_stock_alerts?.length ? (
                stats.low_stock_alerts.map(item => (
                  <div key={item.id} className="border dark:border-gray-700 rounded-lg p-2">
                    <div className="font-medium text-gray-800 dark:text-white">{item.name}</div>
                    <div className="text-xs text-gray-500">
                      Qty {item.quantity} {item.unit} | Min {item.min_stock}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No low stock alerts.</p>
              )}
            </div>
          </section>

          {/* Recent Activity */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Recent Activity</h3>
            <div className="space-y-3 text-sm">
              {stats?.recent_activity?.length ? (
                stats.recent_activity.map((item, i) => (
                  <div key={i} className="border-l-4 border-blue-500 pl-3">
                    <div className="font-medium capitalize text-gray-700 dark:text-gray-300">
                      {item.module.replace("_", " ")} — {item.action}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">{item.label}</div>
                    <div className="text-xs text-gray-400">
                      {new Date(item.event_time).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No recent activity.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
