import { useCallback, useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';

import profilePlaceholder from '@/assets/profile-placeholder.svg';
import { ErrorState, LoadingState } from '@/components/StateViews';
import { useToast } from '@/features/toast/ToastContext';
import { useSeo } from '@/hooks/useSeo';
import { ApiError } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { Profile } from '@/types';

export function AdminProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({ title: 'Profile — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getProfile();
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Profile image must not exceed 5 MB.', 'error');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const formData = new FormData();
      const fields: Array<keyof Profile> = [
        'full_name',
        'professional_title',
        'headline',
        'short_bio',
        'about_me',
        'email',
        'phone',
        'location',
        'github_url',
        'linkedin_url',
        'website_url',
        'github_username',
        'availability_text',
      ];
      for (const field of fields) {
        formData.append(field, String(profile[field] ?? ''));
      }
      formData.append('is_available_for_work', String(profile.is_available_for_work));
      if (imageFile) {
        formData.append('profile_image', imageFile);
      }

      const updated = await adminApi.updateProfile(formData);
      setProfile(updated);
      setImageFile(null);
      setImagePreview(null);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading profile..." />;
  if (error || !profile) return <ErrorState message={error || 'Profile unavailable.'} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Update your personal branding, hero headline, bio, social links, and profile photo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6"
      >
        <div className="flex flex-col items-start gap-6 border-b border-[#1E2D4A] pb-6 sm:flex-row sm:items-center">
          <img
            src={imagePreview || profile.profile_image_url || profilePlaceholder}
            alt={profile.full_name}
            className="h-28 w-28 rounded-2xl border border-[#1E2D4A] object-cover"
          />
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-[#2563EB]">
              <Upload className="h-4 w-4 text-blue-400" aria-hidden="true" />
              Choose Profile Photo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <p className="mt-2 text-xs text-slate-400">JPG, PNG, or WebP. Max 5 MB.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Full Name</label>
            <input
              type="text"
              required
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Professional Title</label>
            <input
              type="text"
              required
              value={profile.professional_title}
              onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Hero Headline</label>
          <input
            type="text"
            required
            value={profile.headline}
            onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Short Bio (Hero)</label>
          <textarea
            rows={3}
            value={profile.short_bio}
            onChange={(e) => setProfile({ ...profile, short_bio: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">About Me</label>
          <textarea
            rows={5}
            value={profile.about_me}
            onChange={(e) => setProfile({ ...profile, about_me: e.target.value })}
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Phone</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">GitHub URL</label>
            <input
              type="url"
              value={profile.github_url}
              onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
              placeholder="https://github.com/username"
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">GitHub Username</label>
            <input
              type="text"
              value={profile.github_username}
              onChange={(e) => setProfile({ ...profile, github_username: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">LinkedIn URL</label>
            <input
              type="url"
              value={profile.linkedin_url}
              onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
              placeholder="https://linkedin.com/in/username"
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">Website URL</label>
            <input
              type="url"
              value={profile.website_url}
              onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
              className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#1E2D4A] bg-[#0B1221] p-4">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-200">
            <input
              type="checkbox"
              checked={profile.is_available_for_work}
              onChange={(e) => setProfile({ ...profile, is_available_for_work: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Available for work / internships
          </label>
          <input
            type="text"
            value={profile.availability_text}
            onChange={(e) => setProfile({ ...profile, availability_text: e.target.value })}
            placeholder="e.g. Open to Python/Django developer roles"
            className="w-full rounded-lg border border-[#1E2D4A] bg-[#111B2E] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
