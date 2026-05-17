'use client';
import { useRouter } from 'next/navigation';
import { removeToken } from '@/lib/auth';

export default function Header({ userName }: { userName?: string }) {
  const router = useRouter();

  const handleLogout = () => {
    removeToken();
    router.push('/admin/login');
  };

  return (
    <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4 text-zinc-900 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 font-bold text-white">
          {userName?.[0]?.toUpperCase() || 'A'}
        </div>
        <span className="font-semibold">{userName || 'Admin'}</span>
      </div>
      <button
        onClick={handleLogout}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
      >
        Logout
      </button>
    </header>
  );
}