'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

type FormState = {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'receptionist' | 'customer';
  nidNumber: string;
};

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    nidNumber: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [patchingRole, setPatchingRole] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api.get(`/admin/${params.id}`);
        setForm({
          name: res.data?.name || '',
          email: res.data?.email || '',
          password: '',
          role: res.data?.role || 'customer',
          nidNumber: res.data?.nidNumber || '',
        });
      } catch {
        setMessage('Failed to load user');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        nidNumber: form.nidNumber,
        ...(form.password ? { password: form.password } : {}),
      };

      await api.put(`/admin/${params.id}`, payload);
      setMessage('User updated successfully');
      router.push(`/admin/users/${params.id}/view`);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePatchRole = async () => {
    setPatchingRole(true);
    setMessage('');
    try {
      await api.patch(`/admin/${params.id}/role`, { role: form.role });
      setMessage(`Role updated to ${form.role} via PATCH`);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Role patch failed');
    } finally {
      setPatchingRole(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Loading user...</p>;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Edit User</h1>
          <p className="text-sm text-zinc-600">Modify user details from admin panel.</p>
        </div>
        <Link href={`/admin/users/${params.id}/view`} className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
          View User
        </Link>
      </div>

      {message && <p className="text-sm text-zinc-600">{message}</p>}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
        <input
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="Full Name"
          className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
        />
        <input
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="Email"
          type="email"
          className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
        />
        <input
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          placeholder="Password (leave blank to keep current)"
          type="password"
          className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
        />
        <select
          value={form.role}
          onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as FormState['role'] }))}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
        >
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="receptionist">Receptionist</option>
          <option value="customer">Customer</option>
        </select>
        <input
          value={form.nidNumber}
          onChange={(e) => setForm((prev) => ({ ...prev, nidNumber: e.target.value }))}
          placeholder="NID Number"
          className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Update User'}
        </button>

        <div className="rounded-md border border-zinc-200 bg-zinc-50 p-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="font-medium text-zinc-900">Quick PATCH role update</p>
              <p className="text-sm text-zinc-600">Uses PATCH /admin/:id/role</p>
            </div>
            <button
              type="button"
              onClick={handlePatchRole}
              disabled={patchingRole}
              className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50"
            >
              {patchingRole ? 'Patching...' : 'Patch Role'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
