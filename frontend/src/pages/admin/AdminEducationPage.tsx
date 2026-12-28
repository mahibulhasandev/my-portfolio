import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError, formatMonthYear } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Education } from '@/types';

const PAGE_SIZE = 10;

const EMPTY_EDU = {
  institution: '',
  degree: '',
  field_of_study: '',
  start_date: '',
  end_date: '',
  period_label: '',
  is_current: false,
  grade: '',
  description: '',
  display_order: 0,
};

export function AdminEducationPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Education[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Education | null>(null);
  const [form, setForm] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Education — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getEducation({ page, page_size: PAGE_SIZE, search: search || undefined });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load education.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_EDU);
    setFormOpen(true);
  };

  const openEdit = (item: Education) => {
    setEditing(item);
    setForm({
      institution: item.institution,
      degree: item.degree,
      field_of_study: item.field_of_study,
      start_date: item.start_date ?? '',
      end_date: item.end_date ?? '',
      period_label: item.period_label ?? '',
      is_current: item.is_current,
      grade: item.grade,
      description: item.description,
      display_order: item.display_order,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      start_date: form.start_date || null,
      end_date: form.is_current || !form.end_date ? null : form.end_date,
    };
    try {
      if (editing) {
        await adminApi.updateEducation(editing.id, payload);
        showToast('Education record updated.', 'success');
      } else {
        await adminApi.createEducation(payload);
        showToast('Education record added.', 'success');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteEducation(deleteTarget.id);
      showToast('Education record deleted.', 'success');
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
          <h1 className="text-2xl font-bold text-white">Education</h1>
          <p className="mt-1 text-sm text-slate-400">Manage degrees, diplomas, and academic records.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]">
          <Plus className="h-4 w-4" /> Add Education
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
            placeholder="Search education..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#2563EB]/40 bg-[#111B2E] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">{editing ? 'Edit Education' : 'Add Education'}</h2>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form">
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-200">Institution</label>
              <input type="text" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Degree *</label>
              <input type="text" required value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Field of Study</label>
              <input type="text" value={form.field_of_study} onChange={(e) => setForm({ ...form, field_of_study: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Grade / CGPA</label>
              <input type="text" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Period / Passing Year Label</label>
              <input type="text" value={form.period_label} onChange={(e) => setForm({ ...form, period_label: e.target.value })} placeholder="e.g. Passing Year: 2026 • Completed" className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Start Date (optional)</label>
              <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">End Date (optional)</label>
              <input type="date" disabled={form.is_current} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white disabled:opacity-40" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} className="h-4 w-4 accent-[#2563EB]" />
            Currently studying here
          </label>
          <div>
            <label className="mb-1 block text-sm text-slate-200">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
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
        <EmptyState title="No education entries yet" description="Add your academic background." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-white">{item.degree}</h3>
                <p className="text-sm text-blue-300">{item.institution}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {item.period_label ||
                    (item.start_date
                      ? `${formatMonthYear(item.start_date)} — ${
                          item.is_current ? 'Present' : formatMonthYear(item.end_date)
                        }`
                      : '')}
                </p>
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
        title="Delete education entry?"
        description={`Delete "${deleteTarget?.degree ?? ''}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
