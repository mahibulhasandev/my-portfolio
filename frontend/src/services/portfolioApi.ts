import { apiRequest, buildApiUrl } from './api';
import type {
  AdminUser,
  Certification,
  ContactMessage,
  DashboardOverview,
  Education,
  Experience,
  PaginatedResponse,
  Profile,
  Project,
  Resume,
  SiteSettings,
  Skill,
} from '@/types';

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const publicApi = {
  getProfile: () => apiRequest<Profile>('/api/v1/public/profile/'),
  getSettings: () => apiRequest<SiteSettings>('/api/v1/public/settings/'),
  getSkills: () => apiRequest<Skill[]>('/api/v1/public/skills/'),
  getEducation: () => apiRequest<Education[]>('/api/v1/public/education/'),
  getExperience: () => apiRequest<Experience[]>('/api/v1/public/experience/'),
  getCertifications: () => apiRequest<Certification[]>('/api/v1/public/certifications/'),
  getResume: () => apiRequest<Omit<Resume, 'file'>>('/api/v1/public/resume/'),
  getResumeDownloadUrl: () => buildApiUrl('/api/v1/public/resume/download/'),
  getProjects: (params: { featured?: boolean; search?: string; technology?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Project>>(`/api/v1/public/projects/${buildQuery(params)}`),
  getProjectBySlug: (slug: string) => apiRequest<Project>(`/api/v1/public/projects/${encodeURIComponent(slug)}/`),
  submitContact: (payload: { name: string; email: string; subject: string; message: string; website?: string }) =>
    apiRequest<{ id: number; detail: string }>('/api/v1/contact/messages/', {
      method: 'POST',
      body: payload,
    }),
};

export const authApi = {
  me: () => apiRequest<AdminUser>('/api/v1/auth/me/'),
  login: (username: string, password: string) =>
    apiRequest<{ detail: string; user: AdminUser }>('/api/v1/auth/login/', {
      method: 'POST',
      body: { username, password },
    }),
  logout: () =>
    apiRequest<{ detail: string }>('/api/v1/auth/logout/', {
      method: 'POST',
    }),
};

export const adminApi = {
  getDashboard: () => apiRequest<DashboardOverview>('/api/v1/admin/dashboard/'),

  getProfile: () => apiRequest<Profile>('/api/v1/admin/profile/'),
  updateProfile: (payload: FormData | Partial<Profile>) =>
    apiRequest<Profile>('/api/v1/admin/profile/', { method: 'PATCH', body: payload }),

  getSettings: () => apiRequest<SiteSettings>('/api/v1/admin/settings/'),
  updateSettings: (payload: Partial<SiteSettings>) =>
    apiRequest<SiteSettings>('/api/v1/admin/settings/', { method: 'PATCH', body: payload }),

  getProjects: (params: { status?: string; is_featured?: boolean; search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Project>>(`/api/v1/admin/projects/${buildQuery(params)}`),
  createProject: (payload: FormData | Record<string, unknown>) =>
    apiRequest<Project>('/api/v1/admin/projects/', { method: 'POST', body: payload }),
  updateProject: (id: number, payload: FormData | Record<string, unknown>) =>
    apiRequest<Project>(`/api/v1/admin/projects/${id}/`, { method: 'PATCH', body: payload }),
  deleteProject: (id: number) =>
    apiRequest<void>(`/api/v1/admin/projects/${id}/`, { method: 'DELETE' }),
  uploadProjectImage: (projectId: number, formData: FormData) =>
    apiRequest<Project['images']>(`/api/v1/admin/projects/${projectId}/images/`, {
      method: 'POST',
      body: formData,
    }),
  deleteProjectImage: (projectId: number, imageId: number) =>
    apiRequest<void>(`/api/v1/admin/projects/${projectId}/images/${imageId}/`, {
      method: 'DELETE',
    }),

  getSkills: (params: { category?: string; search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Skill>>(`/api/v1/admin/skills/${buildQuery(params)}`),
  createSkill: (payload: Partial<Skill>) =>
    apiRequest<Skill>('/api/v1/admin/skills/', { method: 'POST', body: payload }),
  updateSkill: (id: number, payload: Partial<Skill>) =>
    apiRequest<Skill>(`/api/v1/admin/skills/${id}/`, { method: 'PATCH', body: payload }),
  deleteSkill: (id: number) =>
    apiRequest<void>(`/api/v1/admin/skills/${id}/`, { method: 'DELETE' }),

  getEducation: (params: { search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Education>>(`/api/v1/admin/education/${buildQuery(params)}`),
  createEducation: (payload: Partial<Education>) =>
    apiRequest<Education>('/api/v1/admin/education/', { method: 'POST', body: payload }),
  updateEducation: (id: number, payload: Partial<Education>) =>
    apiRequest<Education>(`/api/v1/admin/education/${id}/`, { method: 'PATCH', body: payload }),
  deleteEducation: (id: number) =>
    apiRequest<void>(`/api/v1/admin/education/${id}/`, { method: 'DELETE' }),

  getExperience: (params: { experience_type?: string; search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Experience>>(`/api/v1/admin/experience/${buildQuery(params)}`),
  createExperience: (payload: Partial<Experience>) =>
    apiRequest<Experience>('/api/v1/admin/experience/', { method: 'POST', body: payload }),
  updateExperience: (id: number, payload: Partial<Experience>) =>
    apiRequest<Experience>(`/api/v1/admin/experience/${id}/`, { method: 'PATCH', body: payload }),
  deleteExperience: (id: number) =>
    apiRequest<void>(`/api/v1/admin/experience/${id}/`, { method: 'DELETE' }),

  getCertifications: (params: { search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Certification>>(`/api/v1/admin/certifications/${buildQuery(params)}`),
  createCertification: (payload: Partial<Certification>) =>
    apiRequest<Certification>('/api/v1/admin/certifications/', { method: 'POST', body: payload }),
  updateCertification: (id: number, payload: Partial<Certification>) =>
    apiRequest<Certification>(`/api/v1/admin/certifications/${id}/`, { method: 'PATCH', body: payload }),
  deleteCertification: (id: number) =>
    apiRequest<void>(`/api/v1/admin/certifications/${id}/`, { method: 'DELETE' }),

  getResumes: (params: { search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<Resume>>(`/api/v1/admin/resume/${buildQuery(params)}`),
  uploadResume: (formData: FormData) =>
    apiRequest<Resume>('/api/v1/admin/resume/', { method: 'POST', body: formData }),
  updateResume: (id: number, formData: FormData | Partial<Resume>) =>
    apiRequest<Resume>(`/api/v1/admin/resume/${id}/`, { method: 'PATCH', body: formData }),
  publishResume: (id: number) =>
    apiRequest<Resume>(`/api/v1/admin/resume/${id}/publish/`, { method: 'POST' }),
  unpublishResume: (id: number) =>
    apiRequest<Resume>(`/api/v1/admin/resume/${id}/unpublish/`, { method: 'POST' }),
  deleteResume: (id: number) =>
    apiRequest<void>(`/api/v1/admin/resume/${id}/`, { method: 'DELETE' }),

  getMessages: (params: { is_read?: boolean; is_archived?: boolean; search?: string; page?: number; page_size?: number } = {}) =>
    apiRequest<PaginatedResponse<ContactMessage>>(`/api/v1/admin/messages/${buildQuery(params)}`),
  updateMessage: (id: number, payload: { is_read?: boolean; is_archived?: boolean }) =>
    apiRequest<ContactMessage>(`/api/v1/admin/messages/${id}/`, { method: 'PATCH', body: payload }),
  deleteMessage: (id: number) =>
    apiRequest<void>(`/api/v1/admin/messages/${id}/`, { method: 'DELETE' }),
};
