"use client";
// components/Header.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Menu, ChevronLeft, ChevronRight, Moon, Sun, UserCircle, ChevronDown, LogOut } from "lucide-react";
import { logout } from "@/lib/api";

interface HeaderProps {
  sidebarOpen:      boolean;
  sidebarCollapsed: boolean;
  onMenuToggle:     () => void;
  onSidebarCollapse:() => void;
}

export default function Header({
  sidebarOpen,
  sidebarCollapsed,
  onMenuToggle,
  onSidebarCollapse,
}: HeaderProps) {
  const router = useRouter();
  const [dark, setDark]         = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [username, setUsername] = useState("User");

  useEffect(() => {
    const stored = localStorage.getItem("s2r2_theme") === "dark";
    setDark(stored);
    document.documentElement.classList.toggle("dark", stored);
    setUsername(localStorage.getItem("s2r2_username") || "User");
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("s2r2_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="bg-blue-600 text-white shadow-md sticky top-0 z-30">
      <div className="flex items-center justify-between p-4 gap-3">
        {/* Left: menu buttons + logo */}
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          {/* Hamburger — mobile */}
          <button
            onClick={onMenuToggle}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          {/* Collapse — desktop */}
          <button
            onClick={onSidebarCollapse}
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-lg hover:bg-white/10 transition"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {/* Logo */}
          <div className="brand-logo" aria-label="S2R2 Logo" role="img" />
        </div>

        {/* Title */}
        <h1 className="text-sm md:text-xl font-bold text-center flex-1 truncate">
          Inventory Management System | S2R2
        </h1>

        {/* Right: theme + user */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={e => { e.stopPropagation(); setUserOpen(v => !v); }}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-lg px-2 py-1"
            >
              <UserCircle size={22} />
              <span className="hidden md:inline text-sm font-medium capitalize">
                {username}
              </span>
              <ChevronDown size={14} />
            </button>

            {userOpen && (
              <>
                <div className="fixed inset-0" onClick={() => setUserOpen(false)} />
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg shadow-lg z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
