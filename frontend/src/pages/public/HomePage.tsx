import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Github, Mail } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';

import { Hero } from '@/components/Hero';
import {
  CertificationsSection,
  EducationSection,
  ExperienceSection,
  SkillsSection,
} from '@/components/PortfolioSections';
import { ProjectCard } from '@/components/ProjectCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useSeo } from '@/hooks/useSeo';
import type { PublicSiteContext } from '@/layouts/PublicLayout';
import { isSafeHttpUrl } from '@/services/api';
import { publicApi } from '@/services/portfolioApi';
import type { Certification, Education, Experience, Profile, Project, Resume, Skill } from '@/types';

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function HomePage() {
  const { settings } = useOutletContext<PublicSiteContext>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [resume, setResume] = useState<Omit<Resume, 'file'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: settings?.site_title || 'Mahibul Hasan — Python Django Developer',
    description:
      settings?.meta_description ||
      'Portfolio of Mahibul Hasan, Python Django Developer building reliable web applications with Python, Django & React.',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prof, skillList, projectRes, eduList, expList, certList] = await Promise.all([
        publicApi.getProfile(),
        publicApi.getSkills(),
        publicApi.getProjects({ featured: true, page_size: 6 }),
        publicApi.getEducation(),
        publicApi.getExperience(),
        publicApi.getCertifications(),
      ]);
      setProfile(prof);
      setSkills(skillList);
      setProjects(projectRes.results);
      setEducation(eduList);
      setExperience(expList);
      setCertifications(certList);

      try {
        const resInfo = await publicApi.getResume();
        setResume(resInfo);
      } catch {
        setResume(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20">
        <LoadingState label="Loading portfolio..." />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20">
        <ErrorState
          title="Could not load portfolio"
          message={error || 'Profile information is unavailable right now.'}
          onRetry={() => void loadData()}
        />
      </div>
    );
  }

  const showGithub = settings?.show_github_section ?? true;

  return (
    <div>
      <Hero
        profile={profile}
        settings={settings}
        resume={resume}
        resumeDownloadUrl={publicApi.getResumeDownloadUrl()}
      />

      {/* About Me Preview */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About"
          title="About Me"
          action={
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 transition hover:text-blue-300"
            >
              Read more
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 sm:p-8">
          <p className="max-w-3xl whitespace-pre-line text-base leading-relaxed text-slate-300">
            {profile.about_me || profile.short_bio || 'Profile details can be updated in the Admin Dashboard.'}
          </p>
        </div>
      </section>

      {/* Technical Skills */}
      <section id="skills" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Capabilities" title="Technical Skills" />
        <SkillsSection skills={skills} />
      </section>

      {/* Featured Projects */}
      <section id="projects" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Selected Work"
          title="Featured Projects"
          action={
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 transition hover:text-blue-300"
            >
              View All Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        {projects.length === 0 ? (
          <EmptyState
            title="No featured projects yet"
            description="Published featured projects will appear here automatically."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* Education */}
      <section id="education" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Academic Background" title="Education" />
        <EducationSection items={education} />
      </section>

      {/* Experience & Training */}
      <section id="experience" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Journey" title="Experience & Training" />
        <ExperienceSection items={experience} />
      </section>

      {/* Certifications */}
      <section id="certifications" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Credentials" title="Certifications" />
        <CertificationsSection items={certifications} />
      </section>

      {/* GitHub Profile */}
      {showGithub && (
        <section id="github" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#1E2D4A] bg-gradient-to-br from-[#0F1B33] to-[#111B2E] p-8 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB]/20 text-blue-400">
                <Github className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">
                  Open Source & Code
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">GitHub Profile</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                  {isSafeHttpUrl(profile.github_url)
                    ? `Explore repositories and source code${profile.github_username ? ` (@${profile.github_username})` : ''} on GitHub.`
                    : 'Connect your GitHub URL and username in the Admin Profile settings to link directly to your repositories here.'}
                </p>
              </div>
            </div>
            {isSafeHttpUrl(profile.github_url) && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                Visit GitHub
              </a>
            )}
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <section id="contact" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#2563EB]/35 bg-[#111B2E]/90 p-8 text-center sm:p-12">
          <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">
            Get In Touch
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Interested in working together?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Reach out for Python & Django developer roles, internships, or project collaborations.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-[#1D4ED8]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Send a Message
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
