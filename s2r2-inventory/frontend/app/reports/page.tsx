"use client";
// app/reports/page.tsx
import AppShell from "@/components/AppShell";

export default function ReportsPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Reports</h2>
        <p className="text-gray-500 text-sm mb-6">
          Use the Dashboard and module export buttons to generate raw material, finished product, and client reports.
        </p>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center text-gray-400">
          <p className="text-lg">Full report builder coming soon.</p>
        </div>
      </div>
    </AppShell>
  );
}
