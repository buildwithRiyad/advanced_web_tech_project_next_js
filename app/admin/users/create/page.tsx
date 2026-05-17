'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

type FormState = {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'receptionist' | 'customer';
  nidNumber: string;
};

const initialForm: FormState = {
  name: '',
  email: '',
  password: '',
  role: 'customer',
  nidNumber: '',
};

export default function CreateUserPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await api.post('/admin', form);
      setMessage('User created successfully');
      router.push('/admin/users');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Create User</h1>
          <p className="text-sm text-zinc-600">Admin can add a new user here.</p>
        </div>
        <Link href="/admin/users" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
          Back to Users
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
          placeholder="Password"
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
          disabled={loading}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </section>
  );
}
