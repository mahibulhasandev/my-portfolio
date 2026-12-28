import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError, formatMonthYear } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Experience, ExperienceType } from '@/types';

const PAGE_SIZE = 10;

const EXP_TYPES: Array<{ value: ExperienceType; label: string }> = [
  { value: 'work', label: 'Work' },
  { value: 'internship', label: 'Internship' },
  { value: 'training', label: 'Training' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'volunteer', label: 'Volunteer' },
];

const EMPTY_EXP = {
  organization: '',
  role: '',
  experience_type: 'training' as ExperienceType,
  location: '',
  start_date: '',
  end_date: '',
  period_label: '',
  is_current: false,
  description: '',
  display_order: 0,
};

export function AdminExperiencePage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Experience[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [form, setForm] = useState(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Experience — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getExperience({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        experience_type: typeFilter || undefined,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load experience.');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_EXP);
    setFormOpen(true);
  };

  const openEdit = (item: Experience) => {
    setEditing(item);
    setForm({
      organization: item.organization,
      role: item.role,
      experience_type: item.experience_type,
      location: item.location,
      start_date: item.start_date ?? '',
      end_date: item.end_date ?? '',
      period_label: item.period_label ?? '',
      is_current: item.is_current,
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
        await adminApi.updateExperience(editing.id, payload);
        showToast('Experience updated.', 'success');
      } else {
        await adminApi.createExperience(payload);
        showToast('Experience added.', 'success');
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
      await adminApi.deleteExperience(deleteTarget.id);
      showToast('Experience deleted.', 'success');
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
          <h1 className="text-2xl font-bold text-white">Experience & Training</h1>
          <p className="mt-1 text-sm text-slate-400">Manage jobs, internships, freelance work, and training.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]">
          <Plus className="h-4 w-4" /> Add Experience
        </button>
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
            placeholder="Search experience..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3 py-2 text-sm text-white"
        >
          <option value="">All types</option>
          {EXP_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#2563EB]/40 bg-[#111B2E] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">{editing ? 'Edit Experience' : 'Add Experience'}</h2>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form">
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-200">Role *</label>
              <input type="text" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Organization *</label>
              <input type="text" required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Type</label>
              <select value={form.experience_type} onChange={(e) => setForm({ ...form, experience_type: e.target.value as ExperienceType })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white">
                {EXP_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Duration / Period Label</label>
              <input type="text" value={form.period_label} onChange={(e) => setForm({ ...form, period_label: e.target.value })} placeholder="e.g. 3 Months • Completed" className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white" />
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
            Currently active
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
        <EmptyState title="No experience entries yet" description="Add roles, internships, or training programs." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-white">
                  {item.role} <span className="ml-2 text-xs text-blue-300">({item.experience_type_display})</span>
                </h3>
                <p className="text-sm text-slate-300">{item.organization}</p>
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
        title="Delete experience?"
        description={`Delete "${deleteTarget?.role ?? ''}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
