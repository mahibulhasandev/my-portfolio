import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Calendar, ExternalLink, Github, Star, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState, LoadingState } from '@/components/StateViews';
import { useSeo } from '@/hooks/useSeo';
import { ApiError, formatMonthYear, isSafeHttpUrl } from '@/services/api';
import { publicApi } from '@/services/portfolioApi';
import type { Project } from '@/types';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: project ? `${project.title} — Mahibul Hasan` : 'Project Details — Mahibul Hasan',
    description: project?.summary || 'Detailed project overview.',
  });

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const data = await publicApi.getProjectBySlug(slug);
      setProject(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load project.');
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading project details..." />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-white">Project Not Found</h1>
        <p className="mt-2 text-slate-400">
          This project does not exist or is not currently published.
        </p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState message={error || 'Unable to load project.'} onRetry={() => void load()} />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-blue-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Projects
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {project.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-[#2563EB]/15 px-3 py-1 text-xs font-medium text-blue-300">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Featured
            </span>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-300">{project.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-400">
          {project.role && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-blue-400" aria-hidden="true" />
              {project.role}
            </span>
          )}
          {(project.started_at || project.completed_at) && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-blue-400" aria-hidden="true" />
              {formatMonthYear(project.started_at)}
              {project.started_at && project.completed_at ? ' — ' : ''}
              {formatMonthYear(project.completed_at)}
            </span>
          )}
        </div>

        {(isSafeHttpUrl(project.repository_url) || isSafeHttpUrl(project.live_url)) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {isSafeHttpUrl(project.live_url) && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Live Demo
              </a>
            )}
            {isSafeHttpUrl(project.repository_url) && (
              <a
                href={project.repository_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#1E2D4A] bg-[#111B2E] px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-[#2563EB]"
              >
                <Github className="h-4 w-4 text-blue-400" aria-hidden="true" />
                Source Code
              </a>
            )}
          </div>
        )}
      </header>

      {project.cover_image_url && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#1E2D4A] bg-[#0B1221]">
          <img
            src={project.cover_image_url}
            alt={project.title}
            className="w-full object-cover"
          />
        </div>
      )}

      {project.technologies.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
            Technologies
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li
                key={tech.id}
                className="rounded-lg border border-[#1E2D4A] bg-[#111B2E] px-3 py-1 text-sm font-medium text-blue-200"
              >
                {tech.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-white">Overview</h2>
        <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-300">
          {project.description}
        </div>
      </section>

      {project.images && project.images.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold text-white">Gallery</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {project.images.map((img) => (
              <figure
                key={img.id}
                className="overflow-hidden rounded-2xl border border-[#1E2D4A] bg-[#0B1221]"
              >
                {img.image_url && (
                  <img
                    src={img.image_url}
                    alt={img.caption || `${project.title} screenshot`}
                    className="aspect-[16/10] w-full object-cover"
                    loading="lazy"
                  />
                )}
                {img.caption && (
                  <figcaption className="px-4 py-2.5 text-xs text-slate-400">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
