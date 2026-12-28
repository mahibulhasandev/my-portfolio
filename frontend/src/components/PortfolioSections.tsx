import { Award, Briefcase, ExternalLink, GraduationCap, Layers } from 'lucide-react';

import { EmptyState } from '@/components/StateViews';
import { formatMonthYear, isSafeHttpUrl } from '@/services/api';
import type { Certification, Education, Experience, Skill } from '@/types';

export function SkillsSection({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) {
    return (
      <EmptyState
        title="No skills listed yet"
        description="Technical skills can be added anytime from the Admin Dashboard."
      />
    );
  }

  const grouped = skills.reduce<Record<string, { label: string; items: Skill[] }>>((acc, skill) => {
    const key = skill.category;
    if (!acc[key]) {
      acc[key] = { label: skill.category_display || key, items: [] };
    }
    acc[key].items.push(skill);
    return acc;
  }, {});

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {Object.entries(grouped).map(([key, group]) => (
        <div
          key={key}
          className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 transition hover:border-[#2563EB]/50"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]/15 text-blue-400">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-white">{group.label}</h3>
          </div>
          {group.items.every((s) => s.proficiency === null) ? (
            <ul className="flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <li
                  key={skill.id}
                  className="rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-sm font-medium text-slate-200"
                >
                  {skill.name}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-3.5">
              {group.items.map((skill) =>
                skill.proficiency === null ? (
                  <li key={skill.id} className="text-sm font-medium text-slate-200">
                    {skill.name}
                  </li>
                ) : (
                  <li key={skill.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-200">{skill.name}</span>
                      <span className="text-xs text-slate-400">{skill.proficiency}%</span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-[#0B1221]"
                      role="progressbar"
                      aria-label={`${skill.name} proficiency`}
                      aria-valuenow={skill.proficiency}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
                        style={{ width: `${skill.proficiency}%` }}
                      />
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export function EducationSection({ items }: { items: Education[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No education entries yet"
        description="Education history can be configured in the Admin Dashboard."
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((edu) => (
        <article
          key={edu.id}
          className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 transition hover:border-[#2563EB]/50"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/15 text-blue-400">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-white">{edu.degree}</h3>
                {edu.institution && (
                  <p className="text-sm font-medium text-blue-300">{edu.institution}</p>
                )}
                {edu.field_of_study && (
                  <p className="mt-0.5 text-sm text-slate-400">{edu.field_of_study}</p>
                )}
              </div>
            </div>
            <div className="text-xs font-medium text-slate-400 sm:text-right">
              <p>
                {edu.period_label ||
                  (edu.start_date
                    ? `${formatMonthYear(edu.start_date)} — ${
                        edu.is_current ? 'Present' : formatMonthYear(edu.end_date) || 'Completed'
                      }`
                    : '')}
              </p>
              {edu.grade && <p className="mt-1 text-slate-300">{edu.grade}</p>}
            </div>
          </div>
          {edu.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {edu.description}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

export function ExperienceSection({ items }: { items: Experience[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No experience or training entries yet"
        description="Work experience, internships, and training entries can be added from the Admin Dashboard."
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((exp) => (
        <article
          key={exp.id}
          className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 transition hover:border-[#2563EB]/50"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/15 text-blue-400">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-white">{exp.role}</h3>
                  <span className="rounded-full border border-[#1E2D4A] bg-[#0B1221] px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    {exp.experience_type_display}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-300">
                  {exp.organization}
                  {exp.location ? ` • ${exp.location}` : ''}
                </p>
              </div>
            </div>
            <p className="text-xs font-medium text-slate-400">
              {exp.period_label ||
                (exp.start_date
                  ? `${formatMonthYear(exp.start_date)} — ${
                      exp.is_current ? 'Present' : formatMonthYear(exp.end_date) || 'Completed'
                    }`
                  : '')}
            </p>
          </div>
          {exp.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {exp.description}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

export function CertificationsSection({ items }: { items: Certification[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No certifications added yet"
        description="Certifications and credential links can be managed from the Admin Dashboard."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((cert) => (
        <article
          key={cert.id}
          className="flex h-full flex-col rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/80 p-6 transition hover:border-[#2563EB]/50"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/15 text-blue-400">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-white">{cert.name}</h3>
              <p className="text-sm text-blue-300">{cert.issuing_organization}</p>
              <p className="mt-1 text-xs text-slate-400">
                Issued {formatMonthYear(cert.issue_date)}
                {cert.expiration_date ? ` • Expires ${formatMonthYear(cert.expiration_date)}` : ''}
              </p>
            </div>
          </div>
          {cert.description && (
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{cert.description}</p>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs">
            {cert.credential_id ? (
              <span className="text-slate-400">ID: {cert.credential_id}</span>
            ) : (
              <span />
            )}
            {isSafeHttpUrl(cert.credential_url) && (
              <a
                href={cert.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-400 transition hover:text-blue-300"
              >
                Verify Credential
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
