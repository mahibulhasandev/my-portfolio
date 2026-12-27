import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { publicApi } from '@/services/portfolioApi';
import type { Profile, SiteSettings } from '@/types';

export interface PublicSiteContext {
  profile: Profile | null;
  settings: SiteSettings | null;
}

export function PublicLayout() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([publicApi.getProfile(), publicApi.getSettings()]).then(
      ([profileRes, settingsRes]) => {
        if (!active) return;
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value);
        if (settingsRes.status === 'fulfilled') {
          setSettings(settingsRes.value);
          if (settingsRes.value.accent_color) {
            document.documentElement.style.setProperty('--accent-color', settingsRes.value.accent_color);
          }
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to main content
      </a>
      <Navbar brandName={profile?.full_name || 'Mahibul Hasan'} />
      <main id="main-content" className="flex-1">
        <Outlet context={{ profile, settings } satisfies PublicSiteContext} />
      </main>
      <Footer profile={profile} settings={settings} />
    </div>
  );
}
