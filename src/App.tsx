import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WebsiteSlideshow } from './components/WebsiteSlideshow';
import { ServicesCatalogSection } from './components/ServicesCatalogSection';
import { AboutCredentials } from './components/AboutCredentials';
import { SkillsSection } from './components/SkillsSection';
import { SponsorsSection } from './components/SponsorsSection';
import { ContactSection } from './components/ContactSection';
import { SubPagesView } from './components/SubPagesView';
import { Footer } from './components/Footer';
import { StudioProvider, useStudio } from './context/StudioContext';
import { getPageMeta } from './utils/pageMeta';
import {
  getClientSiteBaseUrl,
  getRouteDepth,
  normalizeRoutePath,
  readInitialRoutePath,
  resolveInternalHref,
} from './utils/sitePaths';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[M R S ErrorBoundary]', error);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] dark:bg-[#070b14] text-[#0f172a] dark:text-[#f1f5f9] p-6">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">M R S</h1>
            <p className="text-sm text-[#475569] dark:text-[#94a3b8]">
              A temporary display error occurred. Try restoring the view or reload the page.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 py-2 rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-[#f1f5f9] text-sm font-semibold cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface MainLayoutProps {
  initialRoute?: string;
}

function MainLayout({ initialRoute }: MainLayoutProps) {
  const { adminProfile } = useStudio();
  const [currentRoute, setCurrentRoute] = useState<string>(() =>
    initialRoute ? normalizeRoutePath(initialRoute) : readInitialRoutePath()
  );

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = localStorage.getItem('mrs_tech_theme_mode');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // Ignore storage restriction
    }
    return true;
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback(
    (targetRoute: string, e?: React.MouseEvent<HTMLAnchorElement>) => {
      if (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
      }
      const nextNorm = normalizeRoutePath(targetRoute);
      const href = resolveInternalHref(nextNorm, currentRoute);
      try {
        window.history.pushState({ route: nextNorm }, '', href);
      } catch {
        // Fallback if pushState is restricted
      }
      setCurrentRoute(nextNorm);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentRoute]
  );

  useEffect(() => {
    const siteBaseUrl = getClientSiteBaseUrl();
    const meta = getPageMeta(currentRoute, siteBaseUrl);
    document.title = meta.title;
    document.documentElement.dataset.mrsRoute = meta.route;
    document.documentElement.dataset.mrsDepth = String(getRouteDepth(meta.route));

    const setMetaTag = (selector: string, attr: 'content' | 'href', val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };

    setMetaTag('meta[name="description"]', 'content', meta.description);
    setMetaTag('meta[name="robots"]', 'content', meta.robots);
    setMetaTag('meta[property="og:title"]', 'content', meta.title);
    setMetaTag('meta[property="og:description"]', 'content', meta.description);
    setMetaTag('meta[property="og:type"]', 'content', meta.ogType);
    setMetaTag('meta[property="og:url"]', 'content', meta.canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'content', meta.ogImage);
    setMetaTag('meta[property="og:site_name"]', 'content', adminProfile.siteName || 'M R S');
    setMetaTag('meta[name="twitter:title"]', 'content', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'content', meta.description);
    setMetaTag('meta[name="twitter:image"]', 'content', meta.ogImage);
    setMetaTag('link[rel="canonical"]', 'href', meta.canonicalUrl);

    if (typeof document.head !== 'undefined') {
      const existingLd = document.head.querySelectorAll('script[type="application/ld+json"]');
      existingLd.forEach((node) => node.remove());
      meta.jsonLd.forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-mrs-jsonld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }
  }, [currentRoute, adminProfile.siteName]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', darkMode ? '#070b14' : '#f4f7fb');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mrs_tech_theme_mode', next ? 'dark' : 'light');
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const isHomepage = currentRoute === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] dark:bg-[#070b14] text-[#0f172a] dark:text-[#f1f5f9] transition-colors duration-200">
      <Navbar currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="flex-1">
        {isHomepage ? (
          <>
            <Hero
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
              currentRoute={currentRoute}
              onNavigate={handleNavigate}
            />
            <WebsiteSlideshow currentRoute={currentRoute} onNavigate={handleNavigate} />
            <ServicesCatalogSection currentRoute={currentRoute} onNavigate={handleNavigate} />
            <AboutCredentials currentRoute={currentRoute} onNavigate={handleNavigate} />
            <SkillsSection />
            <SponsorsSection currentRoute={currentRoute} onNavigate={handleNavigate} />
            <ContactSection currentRoute={currentRoute} onNavigate={handleNavigate} />
          </>
        ) : (
          <SubPagesView route={currentRoute} onNavigate={handleNavigate} />
        )}
      </main>

      <Footer
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function App({ initialRoute }: { initialRoute?: string } = {}) {
  return (
    <ErrorBoundary>
      <StudioProvider>
        <MainLayout initialRoute={initialRoute} />
      </StudioProvider>
    </ErrorBoundary>
  );
}
