import { ArrowRight, Download, Github, Linkedin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

import profilePlaceholder from '@/assets/profile-placeholder.svg';
import { isSafeHttpUrl } from '@/services/api';
import type { Profile, Resume, SiteSettings } from '@/types';

interface HeroProps {
  profile: Profile;
  settings: SiteSettings | null;
  resume: Omit<Resume, 'file'> | null;
  resumeDownloadUrl: string;
}

export function Hero({ profile, settings, resume, resumeDownloadUrl }: HeroProps) {
  const showAvailability =
    Boolean(settings?.show_availability) &&
    profile.is_available_for_work &&
    Boolean(profile.availability_text.trim());

  const imageSrc = profile.profile_image_url || profilePlaceholder;

  return (
    <section
      aria-label="Introduction"
      className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="animate-fade-in-up lg:col-span-7">
          {showAvailability && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              {profile.availability_text}
            </div>
          )}

          <p className="inline-flex items-center gap-2 text-sm font-medium tracking-wide text-blue-400 uppercase">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {profile.professional_title}
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {profile.full_name}
          </h1>

          <p className="mt-4 text-xl font-medium leading-snug text-slate-200 sm:text-2xl">
            {profile.headline}
          </p>

          {profile.short_bio && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              {profile.short_bio}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-[#1D4ED8]"
            >
              View Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {resume && (
              <a
                href={resumeDownloadUrl}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1E2D4A] bg-[#111B2E] px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-[#2563EB] hover:bg-[#162238]"
              >
                <Download className="h-4 w-4 text-blue-400" aria-hidden="true" />
                Download Resume
              </a>
            )}
          </div>

          {(isSafeHttpUrl(profile.github_url) || isSafeHttpUrl(profile.linkedin_url)) && (
            <div className="mt-7 flex flex-wrap items-center gap-4">
              {isSafeHttpUrl(profile.github_url) && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  <Github className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  GitHub
                </a>
              )}
              {isSafeHttpUrl(profile.linkedin_url) && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  <Linkedin className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  LinkedIn
                </a>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="relative w-full max-w-sm">
            <div
              className="absolute -inset-2 rounded-[2rem] bg-gradient-to-tr from-[#2563EB]/30 via-transparent to-blue-400/20 blur-xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-3xl border border-[#1E2D4A] bg-[#0B1221] p-2 shadow-2xl">
              <img
                src={imageSrc}
                alt={profile.full_name}
                className="aspect-square w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
