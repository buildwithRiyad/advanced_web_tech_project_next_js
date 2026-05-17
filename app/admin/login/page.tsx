'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { setToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validations/userValidation';   // ✅ single import

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/admin/login', { email, password });
      setToken(res.data.access_token);
      localStorage.setItem('admin_name', email.split('@')[0]);
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-white">Admin Login</h1>
        {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400">❌ {error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <input type="email" placeholder="Email" className="w-full p-3 rounded bg-slate-700 text-white" value={email} onChange={e => setEmail(e.target.value)} disabled={loading} required />
          <input type="password" placeholder="Password" className="w-full p-3 rounded bg-slate-700 text-white" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} required />
          {/* role selection removed from login; choose role during registration */}
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 py-3 rounded font-bold disabled:opacity-50">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="mt-6 text-center text-slate-400">
          No account? <Link href="/admin/register" className="text-indigo-400 hover:underline">Register as Admin</Link>
        </p>
      </div>
    </div>
  );
}