"use client";
// components/AppShell.tsx
// Wrap every authenticated page with <AppShell>
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { isLoggedIn } from "@/lib/api";
import Header  from "./Header";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sidebarOpen,      setSidebarOpen]      = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!isLoggedIn()) router.replace("/login");
  }, [router]);

  // Restore collapsed state from localStorage
  useEffect(() => {
    setSidebarCollapsed(localStorage.getItem("s2r2-sidebar-collapsed") === "1");
  }, []);

  function handleCollapse() {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    localStorage.setItem("s2r2-sidebar-collapsed", next ? "1" : "0");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        sidebarOpen={sidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        onMenuToggle={() => setSidebarOpen(v => !v)}
        onSidebarCollapse={handleCollapse}
      />
      <div className="flex flex-1">
        <Sidebar
          open={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="flex-1 p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
