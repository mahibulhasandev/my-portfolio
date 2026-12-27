import { ArrowUpRight, Code2, ExternalLink, Github, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

import { isSafeHttpUrl } from '@/services/api';
import type { Project } from '@/types';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/85 transition duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/70 hover:shadow-xl hover:shadow-blue-950/30">
      <Link
        to={`/projects/${project.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-[#0B1221]"
        aria-label={`View details for ${project.title}`}
      >
        {project.cover_image_url ? (
          <img
            src={project.cover_image_url}
            alt={project.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F1B33] via-[#111B2E] to-[#172554]/60">
            <Code2 className="h-12 w-12 text-[#3B82F6]/60" aria-hidden="true" />
          </div>
        )}
        {project.is_featured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-[#070D19]/85 px-2.5 py-1 text-xs font-medium text-blue-300 backdrop-blur">
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-white transition group-hover:text-blue-400">
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>
        </div>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
          {project.summary}
        </p>

        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.technologies.map((tech) => (
              <li
                key={tech.id}
                className="rounded-md border border-[#1E2D4A] bg-[#0B1221] px-2.5 py-0.5 text-xs font-medium text-slate-300"
              >
                {tech.name}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[#1E2D4A]/80 pt-4 text-sm">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 font-medium text-blue-400 transition hover:text-blue-300"
          >
            View Details
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-3 text-slate-400">
            {isSafeHttpUrl(project.repository_url) && (
              <a
                href={project.repository_url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
                aria-label={`${project.title} GitHub repository`}
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {isSafeHttpUrl(project.live_url) && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
                aria-label={`${project.title} live demo`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
