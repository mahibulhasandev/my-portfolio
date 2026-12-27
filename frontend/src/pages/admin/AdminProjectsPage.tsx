import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pagination } from '@/components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Project, ProjectStatus } from '@/types';

const PAGE_SIZE = 10;

interface ProjectFormState {
  title: string;
  slug: string;
  summary: string;
  description: string;
  status: ProjectStatus;
  is_featured: boolean;
  display_order: number;
  repository_url: string;
  live_url: string;
  role: string;
  started_at: string;
  completed_at: string;
  technologiesText: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  status: 'draft',
  is_featured: false,
  display_order: 0,
  repository_url: '',
  live_url: '',
  role: '',
  started_at: '',
  completed_at: '',
  technologiesText: '',
};

export function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Projects — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getProjects({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setProjects(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setCoverFile(null);
    setFormOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description: project.description ?? '',
      status: project.status,
      is_featured: project.is_featured,
      display_order: project.display_order,
      repository_url: project.repository_url ?? '',
      live_url: project.live_url ?? '',
      role: project.role ?? '',
      started_at: project.started_at ?? '',
      completed_at: project.completed_at ?? '',
      technologiesText: project.technologies.map((t) => t.name).join(', '),
    });
    setCoverFile(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const techs = form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const formData = new FormData();
      formData.append('title', form.title);
      if (form.slug.trim()) formData.append('slug', form.slug.trim());
      formData.append('summary', form.summary);
      formData.append('description', form.description);
      formData.append('status', form.status);
      formData.append('is_featured', String(form.is_featured));
      formData.append('display_order', String(form.display_order));
      formData.append('repository_url', form.repository_url);
      formData.append('live_url', form.live_url);
      formData.append('role', form.role);
      if (form.started_at) formData.append('started_at', form.started_at);
      if (form.completed_at) formData.append('completed_at', form.completed_at);
      formData.append('technology_names', JSON.stringify(techs));
      if (coverFile) formData.append('cover_image', coverFile);

      if (editing) {
        await adminApi.updateProject(editing.id, formData);
        showToast('Project updated.', 'success');
      } else {
        await adminApi.createProject(formData);
        showToast('Project created.', 'success');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteProject(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}".`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadGallery = async () => {
    if (!editing || !galleryFile) return;
    try {
      const fd = new FormData();
      fd.append('image', galleryFile);
      fd.append('caption', galleryCaption);
      await adminApi.uploadProjectImage(editing.id, fd);
      setGalleryFile(null);
      setGalleryCaption('');
      showToast('Gallery image uploaded.', 'success');
      const refreshed = await adminApi.getProjects({ search: editing.slug, page_size: 5 });
      const updated = refreshed.results.find((p) => p.id === editing.id);
      if (updated) setEditing(updated);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gallery upload failed.', 'error');
    }
  };

  const handleDeleteGallery = async (imageId: number) => {
    if (!editing) return;
    try {
      await adminApi.deleteProjectImage(editing.id, imageId);
      setEditing({
        ...editing,
        images: editing.images?.filter((img) => img.id !== imageId),
      });
      showToast('Gallery image removed.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to remove image.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage draft and published portfolio projects, technologies, and screenshots.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects..."
            aria-label="Search admin projects"
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2 pr-3 pl-9 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter projects by status"
          className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {formOpen && (
        <section className="rounded-2xl border border-[#2563EB]/40 bg-[#111B2E] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {editing ? `Edit Project: ${editing.title}` : 'Create New Project'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-white"
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">
                  Slug (auto-generated if blank)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-200">Summary *</label>
              <input
                type="text"
                required
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-200">Description *</label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Display Order</label>
                <input
                  type="number"
                  min={0}
                  value={form.display_order}
                  onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Featured project
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-200">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                placeholder="Python, Django, React, PostgreSQL"
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Repository URL</label>
                <input
                  type="url"
                  value={form.repository_url}
                  onChange={(e) => setForm({ ...form, repository_url: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Live URL</label>
                <input
                  type="url"
                  value={form.live_url}
                  onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Role</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Start Date</label>
                <input
                  type="date"
                  value={form.started_at}
                  onChange={(e) => setForm({ ...form, started_at: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-200">Completed Date</label>
                <input
                  type="date"
                  value={form.completed_at}
                  onChange={(e) => setForm({ ...form, completed_at: e.target.value })}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-200">Cover Image</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-[#2563EB] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1D4ED8]"
              />
            </div>

            {editing && (
              <div className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] p-4">
                <h3 className="text-sm font-semibold text-white">Gallery Images</h3>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setGalleryFile(e.target.files?.[0] ?? null)}
                    className="text-xs text-slate-300"
                  />
                  <input
                    type="text"
                    value={galleryCaption}
                    onChange={(e) => setGalleryCaption(e.target.value)}
                    placeholder="Optional caption"
                    className="rounded-lg border border-[#1E2D4A] bg-[#111B2E] px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={!galleryFile}
                    onClick={() => void handleUploadGallery()}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </button>
                </div>
                {editing.images && editing.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editing.images.map((img) => (
                      <div key={img.id} className="relative overflow-hidden rounded-lg border border-[#1E2D4A]">
                        {img.image_url && (
                          <img src={img.image_url} alt={img.caption} className="h-20 w-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteGallery(img.id)}
                          aria-label="Delete gallery image"
                          className="absolute top-1 right-1 rounded bg-black/70 p-1 text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-[#1E2D4A] px-4 py-2 text-sm text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <LoadingState label="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create your first project or adjust the search/status filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#1E2D4A] bg-[#0B1221] text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/80">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-[#162238]/60">
                  <td className="px-5 py-4">
                    <p className="font-medium text-white">{project.title}</p>
                    <p className="text-xs text-slate-400">/{project.slug}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        project.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {project.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {project.is_featured ? (
                      <Star className="h-4 w-4 fill-blue-400 text-blue-400" aria-label="Featured" />
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-slate-300">{project.display_order}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        aria-label={`Edit ${project.title}`}
                        className="rounded-lg border border-[#1E2D4A] p-2 text-slate-300 hover:border-[#2563EB] hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        aria-label={`Delete ${project.title}`}
                        className="rounded-lg border border-[#1E2D4A] p-2 text-rose-400 hover:border-rose-500 hover:bg-rose-500/10"
                      >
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
        title="Delete project?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title ?? ''}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
