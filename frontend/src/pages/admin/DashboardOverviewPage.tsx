import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { ErrorState, LoadingState } from '@/components/StateViews';
import { useSeo } from '@/hooks/useSeo';
import { formatBytes } from '@/services/api';
import { adminApi } from '@/services/portfolioApi';
import type { DashboardOverview } from '@/types';

export function DashboardOverviewPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({ title: 'Dashboard — Admin CMS' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await adminApi.getDashboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading dashboard..." />;
  if (error || !data) return <ErrorState message={error || 'No data available.'} onRetry={() => void load()} />;

  const cards = [
    {
      label: 'Projects',
      value: data.projects.total,
      sub: `${data.projects.published} published • ${data.projects.draft} draft`,
      icon: FolderKanban,
      to: '/admin/projects',
    },
    {
      label: 'Unread Messages',
      value: data.messages.unread,
      sub: `${data.messages.total} total messages`,
      icon: Mail,
      to: '/admin/messages',
    },
    {
      label: 'Skills',
      value: data.skills,
      sub: 'Technical capabilities',
      icon: Wrench,
      to: '/admin/skills',
    },
    {
      label: 'Education',
      value: data.education,
      sub: 'Academic records',
      icon: GraduationCap,
      to: '/admin/education',
    },
    {
      label: 'Experience',
      value: data.experience,
      sub: 'Roles & training',
      icon: Briefcase,
      to: '/admin/experience',
    },
    {
      label: 'Certifications',
      value: data.certifications,
      sub: 'Credentials listed',
      icon: Award,
      to: '/admin/certifications',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your public portfolio content, resume, and incoming contact messages.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-5 transition hover:border-[#2563EB]/70"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">{card.label}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/15 text-blue-400 transition group-hover:bg-[#2563EB] group-hover:text-white">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-white">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Messages</h2>
            <Link to="/admin/messages" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              View all
            </Link>
          </div>
          {data.recent_messages.length === 0 ? (
            <p className="text-sm text-slate-400">No messages received yet.</p>
          ) : (
            <ul className="divide-y divide-[#1E2D4A]">
              {data.recent_messages.map((msg) => (
                <li key={msg.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {!msg.is_read && (
                        <span
                          className="mr-2 inline-block h-2 w-2 rounded-full bg-[#3B82F6]"
                          aria-label="Unread"
                        />
                      )}
                      {msg.subject}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {msg.name} ({msg.email})
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/90 p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Active Resume</h2>
            <Link to="/admin/resume" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              Manage
            </Link>
          </div>
          {data.active_resume ? (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <FileText className="mt-0.5 h-5 w-5 text-emerald-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">{data.active_resume.title}</p>
                <p className="mt-1 text-xs text-emerald-300">
                  Published • {formatBytes(data.active_resume.file_size)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Updated {new Date(data.active_resume.updated_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#1E2D4A] p-5 text-sm text-slate-400">
              No resume is currently published. Upload and publish a PDF from the Resume page to enable
              the public download button.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
