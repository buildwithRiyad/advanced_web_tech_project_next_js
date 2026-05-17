'use client';
import { useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function BackupRestorePage() {
  const [backupData, setBackupData] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleBackup = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await api.post('/admin/backup');
      setBackupData(res.data.snapshot);
      setMessage({ type: 'success', text: 'Backup created successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Backup failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!backupData) {
      setMessage({ type: 'error', text: 'No backup snapshot available. Create backup first.' });
      return;
    }
    if (!confirm('Restoring will replace all current data. Are you sure?')) return;
    setLoading(true);
    setMessage(null);
    try {
      await api.post('/admin/restore', { snapshot: backupData });
      setMessage({ type: 'success', text: 'Restore completed successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Restore failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Backup & Restore</h1>
          <p className="text-sm text-zinc-600">Create snapshots and restore from the latest backup.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/dashboard" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
            Dashboard
          </Link>
          <Link href="/admin/logs" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
            Logs
          </Link>
        </div>
      </div>
      {message && (
        <div className={`mb-4 p-3 rounded border ${message.type === 'success' ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400'}`}>
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}
      <div className="flex gap-4 mb-6">
        <button onClick={handleBackup} disabled={loading} className="bg-green-600 px-6 py-2 rounded font-bold hover:bg-green-700 transition disabled:opacity-50">
          {loading ? 'Processing...' : 'Create Backup'}
        </button>
        <button onClick={handleRestore} disabled={loading} className="bg-yellow-600 px-6 py-2 rounded font-bold hover:bg-yellow-700 transition disabled:opacity-50">
          Restore from Backup
        </button>
      </div>
      {backupData && (
        <div className="rounded-lg border border-zinc-200 p-4">
          <p className="font-bold">Backup Info:</p>
          <p>Users: {backupData.users?.length || 0}</p>
          <p>Logs: {backupData.logs?.length || 0}</p>
        </div>
      )}
    </div>
  );
}