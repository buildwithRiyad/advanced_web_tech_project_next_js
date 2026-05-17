'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '@/lib/api';

type User = {
  id: string | number;
  name: string;
  email: string;
  role: string;
  nidNumber?: string;
};

export default function ViewUserPage() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api.get(`/admin/${params.id}`);
        setUser(res.data);
      } catch {
        setError('Failed to load user');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [params.id]);

  if (loading) return <p className="text-sm text-zinc-500">Loading user...</p>;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">View User</h1>
          <p className="text-sm text-zinc-600">User details from admin panel.</p>
        </div>
        <Link href="/admin/users" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
          Back to Users
        </Link>
      </div>

      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : user ? (
        <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-6 text-sm">
          <p><span className="font-medium">ID:</span> {user.id}</p>
          <p><span className="font-medium">Name:</span> {user.name}</p>
          <p><span className="font-medium">Email:</span> {user.email}</p>
          <p><span className="font-medium">Role:</span> {user.role}</p>
          {user.nidNumber ? <p><span className="font-medium">NID:</span> {user.nidNumber}</p> : null}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={`/admin/users/${user.id}/edit`} className="rounded-md bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800">
              Edit User
            </Link>
            <Link href="/admin/users/create" className="rounded-md border border-zinc-300 px-4 py-2 hover:bg-zinc-100">
              Create Another
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
