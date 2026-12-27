import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

import { Pagination } from '@/components/Pagination';
import { ProjectCard } from '@/components/ProjectCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useSeo } from '@/hooks/useSeo';
import { publicApi } from '@/services/portfolioApi';
import type { Project } from '@/types';

const PAGE_SIZE = 9;

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [technology, setTechnology] = useState('');
  const [allTechs, setAllTechs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: 'Projects — Mahibul Hasan',
    description: 'Browse published software development projects built by Mahibul Hasan.',
  });

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getProjects({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        technology: technology || undefined,
      });
      setProjects(res.results);
      setTotalCount(res.count);
      setAllTechs((prev) => {
        const set = new Set(prev);
        for (const proj of res.results) {
          for (const t of proj.technologies) {
            set.add(t.name);
          }
        }
        return Array.from(set).sort();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [page, search, technology]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setTechnology('');
    setPage(1);
  };

  const hasFilters = useMemo(() => Boolean(search || technology), [search, technology]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">Portfolio</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Projects
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
          Published applications and engineering projects managed through the portfolio CMS.
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/70 p-4 md:flex-row md:items-center">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search projects by title, summary, or tech..."
            aria-label="Search projects"
            className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-[#2563EB] focus:outline-none"
          />
        </form>

        <select
          value={technology}
          onChange={(e) => {
            setTechnology(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by technology"
          className="rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">All technologies</option>
          {allTechs.map((tech) => (
            <option key={tech} value={tech}>
              {tech}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setPage(1);
            setSearch(searchInput.trim());
          }}
          className="rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
        >
          Search
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#1E2D4A] px-3 py-2.5 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <LoadingState label="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadProjects()} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No matching projects found"
          description={
            hasFilters
              ? 'Try clearing your search or selecting another technology filter.'
              : 'Published projects will appear here once added in the Admin Dashboard.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Pagination
            page={page}
            totalCount={totalCount}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
