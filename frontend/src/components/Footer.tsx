import { Github, Linkedin, Mail, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

import { isSafeHttpUrl } from '@/services/api';
import type { Profile, SiteSettings } from '@/types';

interface FooterProps {
  profile: Profile | null;
  settings: SiteSettings | null;
}

export function Footer({ profile, settings }: FooterProps) {
  const year = new Date().getFullYear();
  const brand = profile?.full_name || 'Mahibul Hasan';
  const contactEmail = settings?.contact_email || profile?.email || '';

  return (
    <footer className="mt-20 border-t border-[#1E2D4A] bg-[#050A14]/90">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-base font-semibold text-white">{brand}</p>
            <p className="mt-1 text-sm text-slate-400">
              {profile?.professional_title || 'Python Django Developer'}
            </p>
            {settings?.footer_text && (
              <p className="mt-2 text-xs text-slate-500">{settings.footer_text}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-400">
            <Link to="/about" className="transition hover:text-white">
              About
            </Link>
            <Link to="/projects" className="transition hover:text-white">
              Projects
            </Link>
            <Link to="/contact" className="transition hover:text-white">
              Contact
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-blue-400"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#1E2D4A]/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {year} {brand}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {isSafeHttpUrl(profile?.github_url) && (
              <a
                href={profile!.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-slate-200"
                aria-label="GitHub profile"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {isSafeHttpUrl(profile?.linkedin_url) && (
              <a
                href={profile!.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-slate-200"
                aria-label="LinkedIn profile"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="transition hover:text-slate-200"
                aria-label="Send email"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
