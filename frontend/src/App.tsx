import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/features/toast/ToastContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AdminCertificationsPage } from '@/pages/admin/AdminCertificationsPage';
import { AdminEducationPage } from '@/pages/admin/AdminEducationPage';
import { AdminExperiencePage } from '@/pages/admin/AdminExperiencePage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminMessagesPage } from '@/pages/admin/AdminMessagesPage';
import { AdminProfilePage } from '@/pages/admin/AdminProfilePage';
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage';
import { AdminResumePage } from '@/pages/admin/AdminResumePage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminSkillsPage } from '@/pages/admin/AdminSkillsPage';
import { DashboardOverviewPage } from '@/pages/admin/DashboardOverviewPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { HomePage } from '@/pages/public/HomePage';
import { ProjectDetailPage } from '@/pages/public/ProjectDetailPage';
import { ProjectsPage } from '@/pages/public/ProjectsPage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold tracking-widest text-blue-400 uppercase">404</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 text-slate-400">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
      >
        Back to Home
      </Link>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Portfolio */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

      {/* Protected Admin CMS */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<DashboardOverviewPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
          <Route path="/admin/projects" element={<AdminProjectsPage />} />
          <Route path="/admin/skills" element={<AdminSkillsPage />} />
          <Route path="/admin/education" element={<AdminEducationPage />} />
          <Route path="/admin/experience" element={<AdminExperiencePage />} />
          <Route path="/admin/certifications" element={<AdminCertificationsPage />} />
          <Route path="/admin/resume" element={<AdminResumePage />} />
          <Route path="/admin/messages" element={<AdminMessagesPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
