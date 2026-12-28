import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Skill, SkillCategory } from '@/types';

const PAGE_SIZE = 10;

const CATEGORIES: Array<{ value: SkillCategory; label: string }> = [
  { value: 'programming', label: 'Programming' },
  { value: 'backend', label: 'Backend' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'database', label: 'Database' },
  { value: 'devops', label: 'DevOps & Deployment' },
  { value: 'tools', label: 'Tools & Workflow' },
  { value: 'other', label: 'Other' },
];

export function AdminSkillsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Skill[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('backend');
  const [proficiency, setProficiency] = useState<string>('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Skills — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getSkills({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        category: categoryFilter || undefined,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load skills.');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategory('backend');
    setProficiency('');
    setDisplayOrder(0);
    setIsFeatured(true);
    setFormOpen(true);
  };

  const openEdit = (item: Skill) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setProficiency(item.proficiency === null ? '' : String(item.proficiency));
    setDisplayOrder(item.display_order);
    setIsFeatured(item.is_featured);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedProf = proficiency.trim() === '' ? null : Number(proficiency);
    const payload = {
      name,
      category,
      proficiency: parsedProf,
      display_order: displayOrder,
      is_featured: isFeatured,
    };
    try {
      if (editing) {
        await adminApi.updateSkill(editing.id, payload);
        showToast('Skill updated.', 'success');
      } else {
        await adminApi.createSkill(payload);
        showToast('Skill added.', 'success');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteSkill(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}".`, 'success');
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
          <h1 className="text-2xl font-bold text-white">Skills</h1>
          <p className="mt-1 text-sm text-slate-400">Manage technical skills and proficiency levels.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" /> Add Skill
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
            placeholder="Search skills..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#2563EB]/40 bg-[#111B2E] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">{editing ? 'Edit Skill' : 'New Skill'}</h2>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form">
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm text-slate-200">Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">
                Proficiency % (optional)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                placeholder="Leave blank if unset"
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-200">Display Order</label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Featured
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#1E2D4A] px-4 py-2 text-sm text-slate-300">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white">
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState title="No skills found" description="Add a technical skill to get started." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead className="border-b border-[#1E2D4A] bg-[#0B1221] text-xs font-semibold text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Skill</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Proficiency</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/80">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#162238]/60">
                  <td className="px-5 py-3.5 font-medium text-white">{item.name}</td>
                  <td className="px-4 py-3.5 text-slate-300">{item.category_display}</td>
                  <td className="px-4 py-3.5 text-slate-300">
                    {item.proficiency === null ? '—' : `${item.proficiency}%`}
                  </td>
                  <td className="px-4 py-3.5 text-slate-400">{item.display_order}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-[#1E2D4A] p-1.5 text-slate-300 hover:border-[#2563EB]">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-lg border border-[#1E2D4A] p-1.5 text-rose-400 hover:border-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalCount={totalCount} pageSize={PAGE_SIZE} onPageChange={setPage} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete skill?"
        description={`Remove "${deleteTarget?.name ?? ''}" from your portfolio?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
