export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Profile {
  id: number;
  full_name: string;
  professional_title: string;
  headline: string;
  short_bio: string;
  about_me: string;
  email: string;
  phone: string;
  location: string;
  profile_image?: string | null;
  profile_image_url: string | null;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  github_username: string;
  is_available_for_work: boolean;
  availability_text: string;
  updated_at: string;
}

export type SkillCategory =
  | 'programming'
  | 'backend'
  | 'frontend'
  | 'database'
  | 'devops'
  | 'tools'
  | 'other';

export interface Skill {
  id: number;
  name: string;
  category: SkillCategory;
  category_display: string;
  proficiency: number | null;
  icon_name: string;
  display_order: number;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectTechnology {
  id: number;
  name: string;
  display_order: number;
}

export interface ProjectImage {
  id: number;
  image?: string;
  image_url: string | null;
  caption: string;
  display_order: number;
  created_at: string;
}

export type ProjectStatus = 'draft' | 'published';

export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  status: ProjectStatus;
  is_featured: boolean;
  display_order: number;
  cover_image?: string | null;
  cover_image_url: string | null;
  repository_url: string;
  live_url: string;
  role: string;
  started_at: string | null;
  completed_at: string | null;
  technologies: ProjectTechnology[];
  images?: ProjectImage[];
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string | null;
  end_date: string | null;
  period_label: string;
  is_current: boolean;
  grade: string;
  description: string;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export type ExperienceType = 'work' | 'internship' | 'training' | 'freelance' | 'volunteer';

export interface Experience {
  id: number;
  organization: string;
  role: string;
  experience_type: ExperienceType;
  experience_type_display: string;
  location: string;
  start_date: string | null;
  end_date: string | null;
  period_label: string;
  is_current: boolean;
  description: string;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Certification {
  id: number;
  name: string;
  issuing_organization: string;
  issue_date: string;
  expiration_date: string | null;
  credential_id: string;
  credential_url: string;
  description: string;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Resume {
  id: number;
  title: string;
  file?: string;
  filename: string;
  file_size: number;
  is_published: boolean;
  notes: string;
  download_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  ip_address: string | null;
  user_agent: string;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: number;
  site_title: string;
  meta_description: string;
  accent_color: string;
  show_availability: boolean;
  show_github_section: boolean;
  contact_email: string;
  footer_text: string;
  updated_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_superuser: boolean;
  last_login: string | null;
}

export interface DashboardOverview {
  projects: {
    total: number;
    published: number;
    draft: number;
    featured: number;
  };
  skills: number;
  education: number;
  experience: number;
  certifications: number;
  messages: {
    total: number;
    unread: number;
    archived: number;
  };
  active_resume: {
    id: number;
    title: string;
    file_size: number;
    updated_at: string;
  } | null;
  recent_messages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    is_read: boolean;
    created_at: string;
  }>;
}
