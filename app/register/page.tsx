'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerBaseSchema, RegisterFormData } from '@/lib/validations/userValidation';
import api from '@/lib/api';


export default function AdminRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nidNumber: '',
  });
  const [nidImage, setNidImage] = useState<File | null>(null);
  const [role, setRole] = useState<'admin' | 'manager' | 'receptionist' | 'customer'>('customer');
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Validation (Zod fields + manual password match)
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof RegisterFormData, string>> = {};

    // Zod validation
    const result = registerBaseSchema.safeParse(form);
    if (!result.success && result.error) {
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof RegisterFormData;
        if (path && path !== 'confirmPassword') {
          newErrors[path] = issue.message;
        }
      });
    }

    // Manual password match
    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof RegisterFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('password', form.password);
      fd.append('role', role);
      fd.append('nidNumber', form.nidNumber);
      if (nidImage) fd.append('nidImage', nidImage);

      // ✅ Call the admin create endpoint
      await api.post('/admin', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('✅ Admin account created! Redirecting to login...');
      setTimeout(() => router.push('/admin/login'), 2000);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setServerError(msg || 'Registration failed. Possibly an admin already exists.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-md">
        <h1 className="text-3xl font-bold mb-2 text-white">Create Admin Account</h1>
        <p className="text-slate-400 text-sm mb-6">First admin registration – one time only</p>

        {serverError && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm">
            ❌ {serverError}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-500/20 border border-green-500 rounded text-green-400 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">Full Name</label>
            <input
              name="name"
              className={`w-full p-3 rounded bg-slate-700 text-white border ${errors.name ? 'border-red-500' : 'border-slate-600'} focus:border-indigo-500 outline-none`}
              value={form.name}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">Email</label>
            <input
              name="email"
              type="email"
              className={`w-full p-3 rounded bg-slate-700 text-white border ${errors.email ? 'border-red-500' : 'border-slate-600'} focus:border-indigo-500 outline-none`}
              value={form.email}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* NID Number */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">NID Number (13 or 17 digits)</label>
            <input
              name="nidNumber"
              className={`w-full p-3 rounded bg-slate-700 text-white border ${errors.nidNumber ? 'border-red-500' : 'border-slate-600'} focus:border-indigo-500 outline-none`}
              value={form.nidNumber}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.nidNumber && <p className="text-red-400 text-xs mt-1">{errors.nidNumber}</p>}
          </div>

          {/* NID Image */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">NID Image (optional, JPEG/PNG, max 2MB)</label>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={e => setNidImage(e.target.files?.[0] || null)}
              className="w-full text-slate-300"
              disabled={loading}
            />
          </div>

          {/* Role select */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">Role</label>
            <select value={role} onChange={e => setRole(e.target.value as any)} disabled={loading} className="w-full p-3 rounded bg-slate-700 text-white">
              <option value="customer">Customer</option>
              <option value="receptionist">Receptionist</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Password */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">Password</label>
            <input
              name="password"
              type="password"
              className={`w-full p-3 rounded bg-slate-700 text-white border ${errors.password ? 'border-red-500' : 'border-slate-600'} focus:border-indigo-500 outline-none`}
              value={form.password}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-1">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              className={`w-full p-3 rounded bg-slate-700 text-white border ${errors.confirmPassword ? 'border-red-500' : 'border-slate-600'} focus:border-indigo-500 outline-none`}
              value={form.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 py-3 rounded font-bold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating admin...' : 'Register as Admin'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400">
          Already have an account?{' '}
          <Link href="/admin/login" className="text-indigo-400 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}