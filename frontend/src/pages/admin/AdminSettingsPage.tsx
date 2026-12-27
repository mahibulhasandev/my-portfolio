import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';

import { ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { SiteSettings } from '@/types';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({ title: 'Site Settings — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSettings(await adminApi.getSettings());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateSettings({
        site_title: settings.site_title,
        meta_description: settings.meta_description,
        accent_color: settings.accent_color,
        show_availability: settings.show_availability,
        show_github_section: settings.show_github_section,
        contact_email: settings.contact_email,
        footer_text: settings.footer_text,
      });
      setSettings(updated);
      showToast('Site settings saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading settings..." />;
  if (error || !settings) return <ErrorState message={error || 'Settings unavailable.'} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure SEO defaults, visibility toggles, contact email, and accent color.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Site Title</label>
          <input
            type="text"
            required
            value={settings.site_title}
            onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Meta Description</label>
          <textarea
            rows={3}
            value={settings.meta_description}
            onChange={(e) => setSettings({ ...settings, meta_description: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Accent Color (Hex)</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.accent_color}
                onChange={(e) => setSettings({ ...settings, accent_color: e.target.value.toUpperCase() })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-[#1E2D4A] bg-[#0B1221] p-1"
                aria-label="Pick accent color"
              />
              <input
                type="text"
                value={settings.accent_color}
                onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                className="flex-1 rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Public Contact Email</label>
            <input
              type="email"
              value={settings.contact_email}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Footer Text</label>
          <input
            type="text"
            value={settings.footer_text}
            onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="space-y-2.5 rounded-xl border border-[#1E2D4A] bg-[#0B1221] p-4">
          <label className="flex items-center gap-2.5 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={settings.show_availability}
              onChange={(e) => setSettings({ ...settings, show_availability: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Show availability badge on Hero (also requires profile availability enabled)
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={settings.show_github_section}
              onChange={(e) => setSettings({ ...settings, show_github_section: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Show GitHub Profile section on homepage
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
