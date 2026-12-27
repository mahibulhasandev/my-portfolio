import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Hero } from '@/components/Hero';
import { Navbar } from '@/components/Navbar';
import { ProjectCard } from '@/components/ProjectCard';
import type { Profile, Project } from '@/types';

const mockProfile: Profile = {
  id: 1,
  full_name: 'Mahibul Hasan',
  professional_title: 'Python Django Developer',
  headline: 'Building reliable web applications with Python, Django & React.',
  short_bio: 'Full-stack developer focused on Python and Django.',
  about_me: 'About text',
  email: 'mahibul@example.com',
  phone: '',
  location: 'Dhaka',
  profile_image_url: null,
  github_url: 'https://github.com/mahibul',
  linkedin_url: 'https://linkedin.com/in/mahibul',
  website_url: '',
  github_username: 'mahibul',
  is_available_for_work: true,
  availability_text: 'Open to Django roles',
  updated_at: '2026-01-01T00:00:00Z',
};

const mockProject: Project = {
  id: 1,
  title: 'HMS Software Mechanics M10',
  slug: 'hms-software-mechanics-m10',
  summary: 'Initial project summary.',
  status: 'published',
  is_featured: true,
  display_order: 1,
  cover_image_url: null,
  repository_url: '',
  live_url: '',
  role: '',
  started_at: null,
  completed_at: null,
  technologies: [
    { id: 1, name: 'Python', display_order: 0 },
    { id: 2, name: 'Django', display_order: 1 },
  ],
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

describe('Public Components', () => {
  it('renders Hero with availability only when enabled in settings', () => {
    const { rerender } = render(
      <MemoryRouter>
        <Hero
          profile={mockProfile}
          settings={{
            id: 1,
            site_title: 'Site',
            meta_description: '',
            accent_color: '#2563EB',
            show_availability: false,
            show_github_section: true,
            contact_email: '',
            footer_text: '',
            updated_at: '',
          }}
          resume={null}
          resumeDownloadUrl="/api/v1/public/resume/download/"
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Mahibul Hasan' })).toBeInTheDocument();
    expect(screen.queryByText('Open to Django roles')).not.toBeInTheDocument();
    expect(screen.queryByText('Download Resume')).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <Hero
          profile={mockProfile}
          settings={{
            id: 1,
            site_title: 'Site',
            meta_description: '',
            accent_color: '#2563EB',
            show_availability: true,
            show_github_section: true,
            contact_email: '',
            footer_text: '',
            updated_at: '',
          }}
          resume={{
            id: 1,
            title: 'CV',
            filename: 'cv.pdf',
            file_size: 1024,
            is_published: true,
            notes: '',
            download_url: '/api/v1/public/resume/download/',
            created_at: '',
            updated_at: '',
          }}
          resumeDownloadUrl="/api/v1/public/resume/download/"
        />
      </MemoryRouter>,
    );
    expect(screen.getByText('Open to Django roles')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Download Resume/i })).toBeInTheDocument();
  });

  it('renders ProjectCard with technologies and detail link', () => {
    render(
      <MemoryRouter>
        <ProjectCard project={mockProject} />
      </MemoryRouter>,
    );
    expect(screen.getByText('HMS Software Mechanics M10')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Django')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Details' })).toHaveAttribute(
      'href',
      '/projects/hms-software-mechanics-m10',
    );
  });

  it('toggles mobile navigation menu in Navbar', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    );
    const btn = screen.getByRole('button', { name: /Open navigation menu/i });
    await user.click(btn);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();
  });

  it('triggers ConfirmDialog callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        open={true}
        title="Delete item?"
        description="Cannot be undone."
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
