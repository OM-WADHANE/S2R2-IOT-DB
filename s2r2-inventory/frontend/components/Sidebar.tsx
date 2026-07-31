"use client";
// components/Sidebar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Truck, Box, Users, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/",                 label: "Dashboard",       icon: LayoutDashboard },
  { href: "/raw-materials",    label: "Raw Materials",   icon: Truck            },
  { href: "/finished-products",label: "Finished Products",icon: Box             },
  { href: "/clients",          label: "Clients",         icon: Users            },
];

interface SidebarProps {
  open:      boolean;
  collapsed: boolean;
  onClose:   () => void;
}

export default function Sidebar({ open, collapsed, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "app-sidebar bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700",
          "shadow-sm p-4 min-h-screen z-50",
          open ? "open" : "",
          collapsed ? "collapsed" : "",
        ].join(" ")}
      >
        {/* Header row — mobile close button */}
        <div className="flex justify-between items-center mb-6 gap-2">
          <h2 className="sidebar-title text-lg font-semibold text-gray-700 dark:text-gray-200">
            Navigation
          </h2>
          <button
            onClick={onClose}
            className="md:hidden text-gray-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        <nav>
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(href);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onClose}
                    title={label}
                    className={[
                      "nav-link flex items-center p-3 rounded-lg transition text-sm font-medium",
                      active
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
                        : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800",
                    ].join(" ")}
                  >
                    <Icon size={18} className="nav-icon shrink-0 mr-3" />
                    <span className="nav-label">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
