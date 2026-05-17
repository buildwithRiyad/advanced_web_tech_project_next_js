'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
  { href: '/admin/logs', label: 'Activity Logs', icon: '📜' },
  { href: '/admin/backup-restore', label: 'Backup / Restore', icon: '💾' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="min-h-screen w-64 border-r border-zinc-200 bg-zinc-950 p-5 text-zinc-300 shadow-lg shadow-zinc-200/40">
      <div className="mb-8 text-2xl font-bold text-white">Admin Panel</div>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              pathname === item.href
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}