import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError, formatMonthYear } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Certification } from '@/types';

const PAGE_SIZE = 10;

const EMPTY_CERT = {
  name: '',
  issuing_organization: '',
  issue_date: '',
  expiration_date: '',
  credential_id: '',
  credential_url: '',
  description: '',
  display_order: 0,
};

export function AdminCertificationsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Certification[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Certification | null>(null);
  const [form, setForm] = useState(EMPTY_CERT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Certifications — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCertifications({ page, page_size: PAGE_SIZE, search: search || undefined });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load certifications.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_CERT);
    setFormOpen(true);
  };

  const openEdit = (item: Certification) => {
    setEditing(item);
    setForm({
      name: item.name,
      issuing_organization: item.issuing_organization,
      issue_date: item.issue_date,
      expiration_date: item.expiration_date ?? '',
      credential_id: item.credential_id,
      credential_url: item.credential_url,
      description: item.description,
      display_order: item.display_order,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, expiration_date: form.expiration_date || null };
    try {
      if (editing) {
        await adminApi.updateCertification(editing.id, payload);
        showToast('Certification updated.', 'success');
      } else {
        await adminApi.createCertification(payload);
        showToast('Certification added.', 'success');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save certification.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteCertification(deleteTarget.id);
      showToast('Certification deleted.', 'success');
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Certifications</h1>
          <p className="mt-1 text-sm text-slate-400">Manage certificates and verification links.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]">
          <Plus className="h-4 w-4" /> Add Certification
        </button>
      </div>

      <div className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search certifications..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#2563EB]/40 bg-[#111B2E] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">{editing ? 'Edit Certification' : 'Add Certification'}</h2>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form">
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-200">Name *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Issuing Organization *</label>
              <input type="text" required value={form.issuing_organization} onChange={(e) => setForm({ ...form, issuing_organization: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Issue Date *</label>
              <input type="date" required value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Expiration Date</label>
              <input type="date" value={form.expiration_date} onChange={(e) => setForm({ ...form, expiration_date: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Credential ID</label>
              <input type="text" value={form.credential_id} onChange={(e) => setForm({ ...form, credential_id: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Credential URL</label>
              <input type="url" value={form.credential_url} onChange={(e) => setForm({ ...form, credential_url: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-200">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#1E2D4A] px-4 py-2 text-sm text-slate-300">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState title="No certifications yet" description="Add certifications and credential links." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-white">{item.name}</h3>
                <p className="text-sm text-blue-300">{item.issuing_organization}</p>
                <p className="mt-1 text-xs text-slate-400">Issued {formatMonthYear(item.issue_date)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-[#1E2D4A] p-2 text-slate-300 hover:border-[#2563EB]">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-lg border border-[#1E2D4A] p-2 text-rose-400 hover:border-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalCount={totalCount} pageSize={PAGE_SIZE} onPageChange={setPage} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete certification?"
        description={`Delete "${deleteTarget?.name ?? ''}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
