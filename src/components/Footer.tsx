import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { VERIFIED_SOCIAL_PROFILES } from '../data/siteFacts';
import { resolveInternalHref, resolvePublicAsset } from '../utils/sitePaths';

interface FooterProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currentRoute?: string;
  onNavigate?: (targetRoute: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const Footer: React.FC<FooterProps> = ({
  darkMode,
  onToggleDarkMode,
  currentRoute = '/',
  onNavigate,
}) => {
  const { adminProfile, websites, servicesCatalog, yearly } = useStudio();
  const avatarSrc =
    adminProfile.avatarUrl && /^https?:\/\//i.test(adminProfile.avatarUrl)
      ? adminProfile.avatarUrl
      : resolvePublicAsset('mrs_profile_avatar.webp', currentRoute);

  const navLinkProps = (targetRoute: string) => ({
    href: resolveInternalHref(targetRoute, currentRoute),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => onNavigate?.(targetRoute, e),
  });

  return (
    <footer className="bg-[#070b14] text-[#94a3b8] text-[13.5px] pt-16 pb-10 border-t border-[#1c273b]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-[#1c273b]">
          {/* Col 1: M R S Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={avatarSrc}
                alt={adminProfile.avatarAltText || `${adminProfile.siteName} official profile portrait`}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border-2 border-[#38bdf8]/75 bg-[#0c121e]"
              />
              <div>
                <h4 className="font-display text-white font-bold text-[17px] leading-tight">
                  {adminProfile.siteName}
                </h4>
                <div className="text-[11.5px] font-mono text-[#38bdf8] font-medium">
                  {adminProfile.location}
                </div>
              </div>
            </div>
            <p className="leading-relaxed text-[#64748b] text-[13px]">
              {adminProfile.roleTitle} · Certified: {adminProfile.certification}.
            </p>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#1c273b] bg-[#0c121e] hover:border-[#334155] text-[12.5px] font-medium text-[#e2e8f0] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#38bdf8]" /> : <Moon className="w-3.5 h-3.5 text-[#3b82f6]" />}
              <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
            </button>
          </div>

          {/* Col 2: Static Site Pages */}
          <div className="space-y-3.5">
            <h4 className="text-white font-semibold text-[14px]">Pages &amp; Trust</h4>
            <ul className="space-y-2.5 text-[#94a3b8]">
              <li>
                <a {...navLinkProps('/')} className="hover:text-white transition-colors">
                  Home Overview
                </a>
              </li>
              <li>
                <a {...navLinkProps('/websites/')} className="hover:text-white transition-colors">
                  Websites Directory ({websites.length})
                </a>
              </li>
              <li>
                <a {...navLinkProps('/services/')} className="hover:text-white transition-colors">
                  All Services ({servicesCatalog.length})
                </a>
              </li>
              <li>
                <a {...navLinkProps('/services/technical-admin/')} className="hover:text-white transition-colors">
                  Technical &amp; Admin Services
                </a>
              </li>
              <li>
                <a {...navLinkProps('/services/iptv-plans/')} className="hover:text-white transition-colors">
                  IPTV Streaming Plans
                </a>
              </li>
              <li>
                <a {...navLinkProps('/guides/')} className="hover:text-white transition-colors">
                  Guides &amp; Templates
                </a>
              </li>
              <li>
                <a {...navLinkProps('/about/')} className="hover:text-white transition-colors">
                  About {adminProfile.siteName}
                </a>
              </li>
              <li>
                <a {...navLinkProps('/contact/')} className="hover:text-white transition-colors">
                  Contact {adminProfile.siteName}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Websites Network */}
          <div className="space-y-3.5">
            <h4 className="text-white font-semibold text-[14px]">Websites Network</h4>
            <ul className="space-y-2.5 text-[#94a3b8]">
              {websites.slice(0, 7).map((site) => (
                <li key={site.id}>
                  <a
                    href={site.slug ? resolveInternalHref(`/websites/${site.slug}/`, currentRoute) : site.url}
                    onClick={
                      site.slug
                        ? (e) => onNavigate?.(`/websites/${site.slug}/`, e)
                        : undefined
                    }
                    className="hover:text-white transition-colors flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{site.name}</span>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        site.status === 'online' ? 'text-emerald-400' : 'text-[#64748b]'
                      }`}
                    >
                      {site.status === 'online' ? 'Live' : 'Ready'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Verified Profiles & Legal */}
          <div className="space-y-3.5">
            <h4 className="text-white font-semibold text-[14px]">Verified Profiles &amp; Legal</h4>
            <ul className="space-y-2.5 text-[#94a3b8]">
              {VERIFIED_SOCIAL_PROFILES.map((profile) => (
                <li key={profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center justify-between gap-2"
                  >
                    <span>{profile.label}</span>
                    <span className="text-[11.5px] font-mono text-[#64748b] truncate">{profile.handle}</span>
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-[#1c273b] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px]">
                <a {...navLinkProps('/privacy/')} className="hover:text-white transition-colors underline underline-offset-4">
                  Privacy Policy
                </a>
                <span aria-hidden="true" className="text-[#475569]">·</span>
                <a {...navLinkProps('/terms/')} className="hover:text-white transition-colors underline underline-offset-4">
                  Terms of Service
                </a>
                <span aria-hidden="true" className="text-[#475569]">·</span>
                <a {...navLinkProps('/disclosure/')} className="hover:text-white transition-colors underline underline-offset-4">
                  Affiliate Disclosure
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#64748b]">
          <div>
            © <span className="tabular-nums">{yearly.currentYear}</span>{' '}
            <strong className="text-[#e2e8f0]">{adminProfile.siteName}</strong>. All rights reserved.
          </div>
          <div className="text-[12px] font-mono tabular-nums text-[#64748b]">
            Official Digital Hub · Est. {yearly.establishedYear}
          </div>
        </div>
      </div>
    </footer>
  );
};
