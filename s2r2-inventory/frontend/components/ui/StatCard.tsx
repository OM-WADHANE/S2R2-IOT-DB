// components/ui/StatCard.tsx
import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label:    string;
  value:    number | string;
  sub?:     string;
  subColor?: string;
  href?:    string;
  icon?:    LucideIcon;
  iconBg?:  string;
}

export default function StatCard({
  label, value, sub, subColor = "text-gray-500", href, icon: Icon, iconBg = "bg-blue-50",
}: StatCardProps) {
  const inner = (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow hover:shadow-lg transition flex items-start gap-4">
      {Icon && (
        <div className={`${iconBg} rounded-lg p-3 shrink-0`}>
          <Icon className="text-blue-600 dark:text-blue-400" size={20} />
        </div>
      )}
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{value}</p>
        {sub && <p className={`text-xs mt-1 ${subColor}`}>{sub}</p>}
      </div>
    </div>
  );

  if (href) return <Link href={href} className="block cursor-pointer">{inner}</Link>;
  return inner;
}
