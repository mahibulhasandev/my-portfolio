import { useCallback, useEffect, useState } from 'react';
import { Download, MapPin, Mail } from 'lucide-react';

import profilePlaceholder from '@/assets/profile-placeholder.svg';
import {
  CertificationsSection,
  EducationSection,
  ExperienceSection,
  SkillsSection,
} from '@/components/PortfolioSections';
import { ErrorState, LoadingState } from '@/components/StateViews';
import { useSeo } from '@/hooks/useSeo';
import { publicApi } from '@/services/portfolioApi';
import type { Certification, Education, Experience, Profile, Resume, Skill } from '@/types';

export function AboutPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [resume, setResume] = useState<Omit<Resume, 'file'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: 'About — Mahibul Hasan',
    description: 'Learn more about Mahibul Hasan, Python Django Developer — skills, education, experience, and certifications.',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prof, skillList, eduList, expList, certList] = await Promise.all([
        publicApi.getProfile(),
        publicApi.getSkills(),
        publicApi.getEducation(),
        publicApi.getExperience(),
        publicApi.getCertifications(),
      ]);
      setProfile(prof);
      setSkills(skillList);
      setEducation(eduList);
      setExperience(expList);
      setCertifications(certList);
      try {
        setResume(await publicApi.getResume());
      } catch {
        setResume(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load about page data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading profile..." />;
  if (error || !profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <ErrorState message={error || 'Profile unavailable.'} onRetry={() => void load()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid items-start gap-8 rounded-3xl border border-[#1E2D4A] bg-[#111B2E]/85 p-6 sm:p-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <img
            src={profile.profile_image_url || profilePlaceholder}
            alt={profile.full_name}
            className="aspect-square w-full max-w-xs rounded-2xl border border-[#1E2D4A] object-cover"
          />
          <div className="mt-4 space-y-2 text-sm text-slate-300">
            {profile.location && (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-400" aria-hidden="true" />
                {profile.location}
              </p>
            )}
            {profile.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-400" aria-hidden="true" />
                <a href={`mailto:${profile.email}`} className="transition hover:text-white">
                  {profile.email}
                </a>
              </p>
            )}
          </div>
          {resume && (
            <a
              href={publicApi.getResumeDownloadUrl()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resume
            </a>
          )}
        </div>
        <div className="md:col-span-8">
          <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">About Me</p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{profile.full_name}</h1>
          <p className="mt-1 text-lg font-medium text-blue-300">{profile.professional_title}</p>
          <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-slate-300">
            {profile.about_me || profile.short_bio}
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-white">Technical Skills</h2>
        <SkillsSection skills={skills} />
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-white">Education</h2>
        <EducationSection items={education} />
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-white">Experience & Training</h2>
        <ExperienceSection items={experience} />
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-white">Certifications</h2>
        <CertificationsSection items={certifications} />
      </section>
    </div>
  );
}
