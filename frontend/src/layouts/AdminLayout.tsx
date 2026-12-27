import { useState } from 'react';
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Terminal,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/features/toast/ToastContext';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Wrench },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Signed out successfully.', 'info');
      navigate('/admin/login', { replace: true });
    } catch {
      showToast('Could not sign out cleanly.', 'error');
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[#1E2D4A] px-5">
        <Link to="/admin/dashboard" className="inline-flex items-center gap-2.5 font-semibold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Terminal className="h-4 w-4 text-white" aria-hidden="true" />
          </span>
          <span className="text-sm tracking-tight">Portfolio CMS</span>
        </Link>
        <button
          type="button"
          className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-300 hover:bg-[#111B2E] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#1E2D4A] p-3">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-[#1E2D4A] bg-[#111B2E] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-[#2563EB] hover:text-white"
        >
          View Live Site
          <ExternalLink className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
        </Link>
        <div className="px-2 py-1 text-xs text-slate-400">
          Signed in as <strong className="text-slate-200">{user?.username}</strong>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#070D19] text-[#F8FAFC]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#1E2D4A] bg-[#0B1221] lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-[#1E2D4A] bg-[#0B1221]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#1E2D4A] bg-[#070D19]/90 px-4 backdrop-blur lg:px-8">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-[#1E2D4A] bg-[#111B2E] px-3 py-1.5 text-sm text-slate-200 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar menu"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="hidden text-sm font-medium text-slate-400 lg:block">
            Mahibul Hasan — Admin CMS
          </span>
          <span className="text-xs text-slate-400">{user?.email}</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
