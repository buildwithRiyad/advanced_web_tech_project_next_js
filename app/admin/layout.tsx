'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Allow login and register pages without auth check
    if (pathname === '/admin/login' || pathname === '/admin/register') {
      setIsLoading(false);
      return;
    }

    const auth = isAuthenticated();
    if (!auth) {
      router.replace('/admin/login');
    } else {
      setUserName(localStorage.getItem('admin_name') || 'Admin');
    }
    setIsLoading(false);
  }, [router, pathname]);

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  // 🔓 Login or register pages – render only children (no sidebar/header)
  if (pathname === '/admin/login' || pathname === '/admin/register') {
    return <>{children}</>;
  }

  // 🔒 Authenticated pages – full layout with header + sidebar
  return (
    <div className="flex min-h-screen flex-col bg-zinc-100 text-zinc-900">
      <Header userName={userName} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-zinc-100 p-6">{children}</main>
      </div>
    </div>
  );
}