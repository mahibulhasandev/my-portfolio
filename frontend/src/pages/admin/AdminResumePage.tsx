import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Trash2, Upload } from 'lucide-react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError, formatBytes } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Resume } from '@/types';

export function AdminResumePage() {
  const { showToast } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [publishNow, setPublishNow] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Resume | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({ title: 'Resume Management — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getResumes({ page_size: 50 });
      setResumes(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load resumes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a PDF file.', 'error');
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Only PDF (.pdf) files are allowed.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('PDF file size must not exceed 5 MB.', 'error');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('notes', notes.trim());
      fd.append('file', file);
      fd.append('is_published', String(publishNow));
      await adminApi.uploadResume(fd);
      showToast('Resume uploaded successfully.', 'success');
      setTitle('');
      setNotes('');
      setFile(null);
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const togglePublish = async (resume: Resume) => {
    try {
      if (resume.is_published) {
        await adminApi.unpublishResume(resume.id);
        showToast('Resume unpublished.', 'info');
      } else {
        await adminApi.publishResume(resume.id);
        showToast(`"${resume.title}" is now the public resume.`, 'success');
      }
      await load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteResume(deleteTarget.id);
      showToast('Resume deleted.', 'success');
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
        <h1 className="text-2xl font-bold text-white">Resume Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload PDF resumes. Only one resume can be published at a time for public download.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="space-y-4 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6"
      >
        <h2 className="text-base font-semibold text-white">Upload New Resume PDF</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="resume-title" className="mb-1 block text-sm text-slate-200">
              Title *
            </label>
            <input
              id="resume-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mahibul Hasan Resume 2026"
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="resume-file" className="mb-1 block text-sm text-slate-200">
              PDF File (max 5 MB) *
            </label>
            <input
              id="resume-file"
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-[#2563EB] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1D4ED8]"
            />
          </div>
        </div>
        <div>
          <label htmlFor="resume-notes" className="mb-1 block text-sm text-slate-200">
            Notes (optional)
          </label>
          <input
            id="resume-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Version details..."
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Publish immediately (replaces currently published resume)
          </label>
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : resumes.length === 0 ? (
        <EmptyState
          title="No resumes uploaded"
          description="Upload a PDF resume above to offer a download on your public portfolio."
        />
      ) : (
        <div className="space-y-3">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                resume.is_published
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-[#1E2D4A] bg-[#111B2E]/90'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    resume.is_published
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-[#0B1221] text-slate-400'
                  }`}
                >
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{resume.title}</h3>
                    {resume.is_published && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Published
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {resume.filename} • {formatBytes(resume.file_size)}
                  </p>
                  {resume.notes && <p className="mt-1 text-xs text-slate-300">{resume.notes}</p>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {resume.download_url && (
                  <a
                    href={resume.download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#2563EB]"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void togglePublish(resume)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    resume.is_published
                      ? 'border border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                  }`}
                >
                  {resume.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(resume)}
                  aria-label={`Delete ${resume.title}`}
                  className="rounded-lg border border-[#1E2D4A] p-1.5 text-rose-400 hover:border-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete resume?"
        description={`Delete "${deleteTarget?.title ?? ''}" permanently?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
