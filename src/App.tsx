import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { SiteSettings } from './types';
import { fetchSiteSettings } from './lib/api';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FastTargetPopup } from './components/FastTargetPopup';
import { Footer } from './components/Footer';
import { GlobalLoader } from './components/GlobalLoader';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const FALLBACK_SETTINGS: SiteSettings = {
  brandName: 'ZeroG Estates',
  contactPhone: '',
  contactEmail: '',
  whatsappNumber: '',
  address: 'Gujranwala, Punjab, Pakistan',
  officeHours: 'Monday – Saturday · 10:00 AM – 7:00 PM PKT',
  socialLinks: {
    instagram: '',
    facebook: '',
    linkedin: '',
    youtube: '',
  },
  statistics: {
    propertiesListed: 120,
    areasCovered: 8,
    happyClients: 340,
    yearsOfExperience: 6,
    isDemoValues: true,
  },
  updatedAt: '',
};

interface RouteState {
  pathname: string;
  search: string;
  hash: string;
}

function getMajorRouteKey(pathname: string): string {
  if (pathname === '/' || pathname === '') return 'home';
  if (pathname.startsWith('/properties/')) return `property:${pathname}`;
  if (pathname.startsWith('/properties')) return 'properties';
  if (pathname.startsWith('/about')) return 'about';
  if (pathname.startsWith('/contact')) return 'contact';
  if (pathname.startsWith('/admin')) return 'admin';
  return 'home';
}

function scrollAfterNavigation(hash: string) {
  if (hash) {
    const id = hash.replace(/^#/, '');
    window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 120);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function AppShell() {
  const [route, setRoute] = useState<RouteState>(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  }));
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);

  // Admin session token held strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [formBusy, setFormBusy] = useState(false);

  // Global luxury dark loading screen (~0.8s progress bar, 0.45s fade-out, blocks double clicks)
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loaderMode, setLoaderMode] = useState<'initial' | 'route'>('initial');
  const [loaderProgress, setLoaderProgress] = useState(14);
  const isNavigatingRef = useRef(true);
  const navTimerRefs = useRef<number[]>([]);

  const clearNavTimers = () => {
    for (const id of navTimerRefs.current) {
      window.clearTimeout(id);
    }
    navTimerRefs.current = [];
  };

  // Load site settings from database & run initial anti-gravity loading screen (~0.8s)
  useEffect(() => {
    const controller = new AbortController();
    isNavigatingRef.current = true;

    const p1 = window.setTimeout(() => setLoaderProgress(52), 180);
    const p2 = window.setTimeout(() => setLoaderProgress(86), 540);

    const minDisplayPromise = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 780);
    });

    const settingsPromise = fetchSiteSettings(controller.signal)
      .then((data) => setSettings(data))
      .catch(() => undefined);

    void Promise.all([minDisplayPromise, settingsPromise]).then(() => {
      if (controller.signal.aborted) return;
      setLoaderProgress(100);
      const doneTimer = window.setTimeout(() => {
        setLoaderVisible(false);
        isNavigatingRef.current = false;
      }, 140);
      navTimerRefs.current.push(doneTimer);
    });

    return () => {
      controller.abort();
      window.clearTimeout(p1);
      window.clearTimeout(p2);
    };
  }, []);

  // Support browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      const nextHash = window.location.hash || '';
      setRoute({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
        hash: nextHash,
      });
      scrollAfterNavigation(nextHash);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Smooth client-side route navigation blocking double clicks while loading
  const navigate = useCallback((target: string) => {
    if (isNavigatingRef.current) return;

    const url = new URL(target, window.location.origin);
    const nextPathname = url.pathname || '/';
    const nextSearch = url.search || '';
    const nextHash = url.hash || '';

    if (
      nextPathname === window.location.pathname &&
      nextSearch === window.location.search
    ) {
      if (nextHash) {
        window.history.replaceState({}, '', `${nextPathname}${nextSearch}${nextHash}`);
      }
      scrollAfterNavigation(nextHash);
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearNavTimers();

    if (prefersReduced) {
      window.history.pushState({}, '', `${nextPathname}${nextSearch}${nextHash}`);
      setRoute({ pathname: nextPathname, search: nextSearch, hash: nextHash });
      if (nextHash) {
        const el = document.getElementById(nextHash.slice(1));
        el?.scrollIntoView({ behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    isNavigatingRef.current = true;
    setLoaderMode('route');
    setLoaderProgress(16);
    setLoaderVisible(true);

    const t1 = window.setTimeout(() => {
      setLoaderProgress(62);
      window.history.pushState({}, '', `${nextPathname}${nextSearch}${nextHash}`);
      setRoute({ pathname: nextPathname, search: nextSearch, hash: nextHash });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 300);

    const t2 = window.setTimeout(() => {
      setLoaderProgress(100);
    }, 660);

    const t3 = window.setTimeout(() => {
      setLoaderVisible(false);
      isNavigatingRef.current = false;
      if (nextHash) {
        scrollAfterNavigation(nextHash);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 800);

    navTimerRefs.current = [t1, t2, t3];
  }, []);

  useEffect(() => () => clearNavTimers(), []);

  // Sync document title per route
  useEffect(() => {
    const p = route.pathname;
    if (p === '/properties') {
      document.title = `Explore Properties — ${settings.brandName} | Gujranwala`;
    } else if (p.startsWith('/properties/')) {
      document.title = `Property Details — ${settings.brandName} | Gujranwala`;
    } else if (p === '/about') {
      document.title = `About — ${settings.brandName} | Gujranwala`;
    } else if (p === '/contact') {
      document.title = `Contact — ${settings.brandName} | Gujranwala`;
    } else if (p === '/admin') {
      document.title = `Admin Console — ${settings.brandName}`;
    } else {
      document.title = `${settings.brandName} — Real Estate Beyond Limits | Gujranwala`;
    }
  }, [route.pathname, settings.brandName]);

  const routeKey = useMemo(() => getMajorRouteKey(route.pathname), [route.pathname]);

  const renderPage = () => {
    const p = route.pathname;
    if (p === '/' || p === '') {
      return <HomePage settings={settings} onNavigate={navigate} />;
    }
    if (p === '/properties') {
      return <PropertiesPage initialQuery={route.search} onNavigate={navigate} />;
    }
    if (p.startsWith('/properties/')) {
      const id = decodeURIComponent(p.slice('/properties/'.length).split('/')[0] || '');
      return (
        <PropertyDetailsPage
          propertyId={id}
          settings={settings}
          onNavigate={navigate}
          onFormBusyChange={setFormBusy}
        />
      );
    }
    if (p === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (p === '/contact') {
      return (
        <ContactPage
          settings={settings}
          onNavigate={navigate}
          onFormBusyChange={setFormBusy}
        />
      );
    }
    if (p === '/admin') {
      return (
        <AdminPage
          token={adminToken}
          onTokenChange={setAdminToken}
          settings={settings}
          onSettingsUpdated={setSettings}
          onFormBusyChange={setFormBusy}
        />
      );
    }
    return <HomePage settings={settings} onNavigate={navigate} />;
  };

  return (
    <div className="relative flex min-h-screen flex-col text-[#eef1ff]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#3b6cff] focus:px-5 py-2.5 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <AmbientBackdrop />

      <GlobalLoader
        visible={loaderVisible}
        progress={loaderProgress}
        mode={loaderMode}
      />

      <Navbar
        currentPath={route.pathname}
        brandName={settings.brandName}
        onNavigate={navigate}
        disabled={loaderVisible}
      />

      {/* Top padding accounts for fixed floating glass pill navbar */}
      <main id="main-content" className="flex-1 pt-[88px] sm:pt-[96px]">
        {renderPage()}
      </main>

      <Footer settings={settings} onNavigate={navigate} />

      <FastTargetPopup
        routeKey={routeKey}
        loaderActive={loaderVisible}
        formBusy={formBusy}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppShell />
      </MotionConfig>
    </ErrorBoundary>
  );
}
