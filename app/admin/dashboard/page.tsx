'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { getPusherClient } from '@/lib/pusher';

type LogItem = {
  timestamp?: string;
  action?: string;
  target?: string;
  details?: string;
};

type RealtimeNote = {
  id: number;
  title: string;
  body: string;
  timestamp: string;
};

export default function DashboardPage() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [notifications, setNotifications] = useState<RealtimeNote[]>([]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/logs/all');
      setLogs(Array.isArray(res.data) ? res.data : []);
      setMessage('');
    } catch {
      setMessage('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return;

    const channel = pusher.subscribe('admin-notifications');
    const onNotification = (data: { title?: string; body?: string; timestamp?: string }) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          title: data.title || 'Notification',
          body: data.body || 'New realtime update received.',
          timestamp: data.timestamp || new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 5));
    };

    channel.bind('dashboard-update', onNotification);

    return () => {
      channel.unbind('dashboard-update', onNotification);
      pusher.unsubscribe('admin-notifications');
    };
  }, []);

  const handleBackup = async () => {
    setActionLoading(true);
    setMessage('');
    try {
      await api.post('/admin/backup');
      setMessage('Backup created successfully');

      await fetch('/api/pusher/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'admin-notifications',
          event: 'dashboard-update',
          data: {
            title: 'Backup created',
            body: 'A new backup was created from the dashboard.',
            timestamp: new Date().toISOString(),
          },
        }),
      });
    } catch {
      setMessage('Backup failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-zinc-600">Admin overview, quick actions, and recent system activity.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={loadDashboard}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100"
        >
          Refresh
        </button>
        <button
          onClick={handleBackup}
          disabled={actionLoading}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {actionLoading ? 'Processing...' : 'Create Backup'}
        </button>
        <Link href="/admin/logs" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
          View Logs
        </Link>
        <Link href="/admin/backup-restore" className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100">
          Backup / Restore
        </Link>
      </div>
      {message && <p className="text-sm text-zinc-600">{message}</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 p-4">
          <p className="text-sm text-zinc-500">Recent Logs</p>
          <p className="mt-1 text-2xl font-semibold">{loading ? '...' : logs.length}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-4">
          <p className="text-sm text-zinc-500">Admin Access</p>
          <p className="mt-1 text-2xl font-semibold">Enabled</p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-4">
          <p className="text-sm text-zinc-500">Data Flow</p>
          <p className="mt-1 text-2xl font-semibold">Axios</p>
        </div>
      </div>
      <div className="rounded-lg border border-zinc-200">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <Link href="/admin/logs" className="text-sm text-zinc-600 hover:text-zinc-900">
            See all
          </Link>
        </div>
        <div className="space-y-3 p-4">
          {loading ? (
            <p className="text-sm text-zinc-500">Loading recent logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-zinc-500">No logs available.</p>
          ) : (
            logs.slice(0, 3).map((log, index) => (
              <div key={index} className="rounded-md bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
                <span className="text-zinc-500">{log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Now'}</span>{' '}
                <span className="font-medium text-zinc-900">{log.action || 'Action'}</span>{' '}
                {log.target ? <span>→ {log.target}</span> : null}{' '}
                {log.details ? <span className="text-zinc-500">({log.details})</span> : null}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="text-lg font-semibold">Realtime Notifications</h2>
          <span className="text-xs rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">PusherJS</span>
        </div>
        <div className="space-y-3 p-4">
          {notifications.length === 0 ? (
            <p className="text-sm text-zinc-500">No realtime notifications yet. Click “Create Backup” to test Pusher.</p>
          ) : (
            notifications.map((note) => (
              <div key={note.id} className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                <div className="font-semibold">{note.title}</div>
                <div>{note.body}</div>
                <div className="mt-1 text-xs text-emerald-700">{new Date(note.timestamp).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}