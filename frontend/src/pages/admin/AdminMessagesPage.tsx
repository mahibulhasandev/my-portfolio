import { useCallback, useEffect, useState } from 'react';
import { Archive, MailOpen, Mail, Search, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { ContactMessage } from '@/types';

const PAGE_SIZE = 10;

export function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Messages — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Parameters<typeof adminApi.getMessages>[0] = {
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      };
      if (filter === 'unread') {
        params.is_read = false;
        params.is_archived = false;
      } else if (filter === 'read') {
        params.is_read = true;
        params.is_archived = false;
      } else if (filter === 'archived') {
        params.is_archived = true;
      }
      const res = await adminApi.getMessages(params);
      setMessages(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  }, [page, search, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (msg: ContactMessage, payload: { is_read?: boolean; is_archived?: boolean }) => {
    try {
      const updated = await adminApi.updateMessage(msg.id, payload);
      if (selected?.id === msg.id) setSelected(updated);
      showToast('Message updated.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update message.', 'error');
    }
  };

  const openMessage = async (msg: ContactMessage) => {
    setSelected(msg);
    if (!msg.is_read) {
      try {
        const updated = await adminApi.updateMessage(msg.id, { is_read: true });
        setSelected(updated);
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      } catch {
        // Ignore silent auto-read failure
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteMessage(deleteTarget.id);
      if (selected?.id === deleteTarget.id) setSelected(null);
      showToast('Message deleted.', 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Contact Messages</h1>
        <p className="mt-1 text-sm text-slate-400">Review, organize, and archive messages from visitors.</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by sender, email, or subject..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value as typeof filter);
            setPage(1);
          }}
          aria-label="Filter messages"
          className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3 py-2 text-sm text-white"
        >
          <option value="all">All messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : messages.length === 0 ? (
        <EmptyState title="Inbox empty" description="No messages match the current filter." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => void openMessage(msg)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selected?.id === msg.id
                    ? 'border-[#2563EB] bg-[#162238]'
                    : 'border-[#1E2D4A] bg-[#111B2E]/90 hover:border-[#2563EB]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-white">
                    {!msg.is_read && (
                      <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#3B82F6]" />
                    )}
                    {msg.subject}
                  </p>
                  <span className="shrink-0 text-[11px] text-slate-500">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-blue-300">{msg.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{msg.message}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E2D4A] pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">{selected.subject}</h2>
                    <p className="mt-1 text-sm text-slate-300">
                      {selected.name} —{' '}
                      <a href={`mailto:${selected.email}`} className="text-blue-400 hover:underline">
                        {selected.email}
                      </a>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Received {new Date(selected.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void updateStatus(selected, { is_read: !selected.is_read })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs text-slate-200 hover:border-[#2563EB]"
                    >
                      {selected.is_read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                      {selected.is_read ? 'Mark unread' : 'Mark read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateStatus(selected, { is_archived: !selected.is_archived })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs text-slate-200 hover:border-[#2563EB]"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      {selected.is_archived ? 'Unarchive' : 'Archive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selected)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs text-rose-400 hover:border-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                  {selected.message}
                </p>
              </div>
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-[#1E2D4A] p-6 text-sm text-slate-400">
                Select a message from the inbox to read its full contents.
              </div>
            )}
          </div>
        </div>
      )}

      <Pagination page={page} totalCount={totalCount} pageSize={PAGE_SIZE} onPageChange={setPage} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete message?"
        description={`Permanently delete message from "${deleteTarget?.name ?? ''}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
