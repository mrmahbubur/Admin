import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe } from 'lucide-react';
import { getDisplayBannerAd } from '../data/displayAdsData';
import { AFFILIATE_DISCLOSURE_SHORT } from '../data/siteFacts';
import { trackAdClick, trackAdImpression } from '../utils/adAnalytics';
import { resolveInternalHref } from '../utils/sitePaths';

interface DisplayAdBannerProps {
  adId: string;
  placement?: string;
  variant:
    | 'feature-split'
    | 'leaderboard'
    | 'compact-banner'
    | 'sidebar-rectangle'
    | 'gallery-card'
    | 'skyscraper-card'
    | 'badge-card';
}

export const DisplayAdBanner: React.FC<DisplayAdBannerProps> = ({
  adId,
  placement = 'site_banner',
  variant,
}) => {
  const ad = getDisplayBannerAd(adId);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ad) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      trackAdImpression({
        adId: ad.id,
        advertiser: ad.advertiser,
        title: ad.title,
        placement,
        format: variant,
        url: ad.href,
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trackAdImpression({
            adId: ad.id,
            advertiser: ad.advertiser,
            title: ad.title,
            placement,
            format: variant,
            url: ad.href,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ad, placement, variant]);

  if (!ad) return null;

  const handleAdClick = () => {
    trackAdClick({
      adId: ad.id,
      advertiser: ad.advertiser,
      title: ad.title,
      placement,
      format: variant,
      url: ad.href,
    });
  };

  const fallbackBox = (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-br from-[#e9eff7] to-[#dbe3ee] dark:from-[#111a2b] dark:to-[#0c121e]">
      <Globe className="w-6 h-6 text-[#2563eb] dark:text-[#38bdf8]" aria-hidden="true" />
      <span className="font-display font-bold text-sm text-[#0f172a] dark:text-white">{ad.advertiser}</span>
      <span className="text-xs text-[#475569] dark:text-[#94a3b8] line-clamp-2 max-w-[26ch]">{ad.title}</span>
    </div>
  );

  if (variant === 'feature-split') {
    return (
      <div ref={containerRef}>
        <article className="rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] tech-surface overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <a
              href={ad.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={handleAdClick}
              className="lg:col-span-8 block relative bg-[#f8fafc] dark:bg-[#070b14] aspect-[1200/628] overflow-hidden group border-b lg:border-b-0 lg:border-r border-[#dbe3ee] dark:border-[#1c273b]"
              aria-label={`${ad.advertiser} — ${ad.title}`}
            >
              {imgFailed ? (
                fallbackBox
              ) : (
                <img
                  src={ad.imgSrc}
                  alt={ad.alt}
                  width={ad.width}
                  height={ad.height}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                />
              )}
            </a>

            <div className="lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                  <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8]">{ad.advertiser}</span>
                  <span>Sponsored Feature</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0f172a] dark:text-white tracking-tight leading-snug text-balance">
                  {ad.title}
                </h3>

                <p className="text-[14px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                  {ad.tagline}
                </p>
              </div>

              <div className="pt-4 border-t border-[#dbe3ee] dark:border-[#1c273b] space-y-3">
                <div className="text-[11.5px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                  <span>{AFFILIATE_DISCLOSURE_SHORT} </span>
                  <a
                    href={resolveInternalHref('/disclosure/')}
                    className="text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                  >
                    Affiliate Disclosure
                  </a>
                </div>
                <a
                  href={ad.href}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={handleAdClick}
                  className="w-full whitespace-nowrap inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] dark:bg-[#3b82f6] dark:hover:bg-[#2563eb] text-white text-[13.5px] font-bold transition-colors"
                >
                  <span>{ad.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  if (variant === 'leaderboard' || variant === 'compact-banner') {
    const isCompact = variant === 'compact-banner';
    return (
      <div ref={containerRef}>
        <aside
          aria-label={`${ad.advertiser} Sponsored Banner`}
          className="rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] tech-surface p-4 sm:p-5"
        >
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1 text-center lg:text-left min-w-0">
              <div className="flex items-center justify-center lg:justify-start gap-2 text-[11.5px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8]">{ad.advertiser}</span>
                <span aria-hidden="true">·</span>
                <span>Sponsored Partner</span>
              </div>
              <div className="font-display text-[16px] font-bold text-[#0f172a] dark:text-white leading-snug">
                {ad.title}
              </div>
              <p className="text-[13px] text-[#475569] dark:text-[#94a3b8] line-clamp-1">
                {ad.tagline}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full lg:w-auto justify-center">
              <a
                href={ad.href}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={handleAdClick}
                className={`block w-full ${
                  isCompact ? 'max-w-[320px] aspect-[320/100]' : 'max-w-[468px] aspect-[468/90]'
                } rounded-xl overflow-hidden border border-[#dbe3ee] dark:border-[#1c273b] bg-white transition-transform hover:scale-[1.01]`}
                aria-label={`${ad.advertiser} — ${ad.title}`}
              >
                {imgFailed ? (
                  fallbackBox
                ) : (
                  <img
                    src={ad.imgSrc}
                    alt={ad.alt}
                    width={ad.width}
                    height={ad.height}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-contain bg-white"
                  />
                )}
              </a>

              <a
                href={ad.href}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={handleAdClick}
                className="whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-[#f4f7fb] dark:bg-[#070b14] hover:border-[#2563eb] dark:hover:border-[#38bdf8] text-[12.5px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:text-[#2563eb] dark:hover:text-[#38bdf8] transition-colors"
              >
                <span>{ad.ctaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  if (variant === 'sidebar-rectangle') {
    return (
      <div ref={containerRef}>
        <aside
          aria-label={`${ad.advertiser} Sponsored Spotlight`}
          className="rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-[#f4f7fb] dark:bg-[#0c121e] tech-surface overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-between gap-2 text-[11.5px] font-mono">
            <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8]">{ad.advertiser}</span>
            <span className="text-[#64748b] dark:text-[#94a3b8]">Sponsored</span>
          </div>

          <div className="p-5 flex flex-col items-center gap-4">
            <a
              href={ad.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={handleAdClick}
              className="block w-full max-w-[300px] aspect-[300/250] rounded-xl overflow-hidden border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#070b14] group"
              aria-label={`${ad.advertiser} — ${ad.title}`}
            >
              {imgFailed ? (
                fallbackBox
              ) : (
                <img
                  src={ad.imgSrc}
                  alt={ad.alt}
                  width={ad.width}
                  height={ad.height}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              )}
            </a>

            <div className="w-full flex items-center justify-between gap-3 pt-1">
              <div className="min-w-0">
                <div className="font-semibold text-[13.5px] text-[#0f172a] dark:text-white truncate">
                  {ad.title}
                </div>
                <div className="text-[12px] text-[#64748b] dark:text-[#94a3b8] truncate">
                  {ad.tagline}
                </div>
              </div>

              <a
                href={ad.href}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={handleAdClick}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] dark:bg-[#3b82f6] dark:hover:bg-[#2563eb] text-white text-[12px] font-semibold transition-colors"
              >
                <span>{ad.ctaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  if (variant === 'skyscraper-card') {
    return (
      <div ref={containerRef} className="min-w-[220px] sm:min-w-0 snap-start">
        <a
          href={ad.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          onClick={handleAdClick}
          className="h-full group rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] tech-surface hover:border-[#2563eb] dark:hover:border-[#38bdf8] transition-colors overflow-hidden flex flex-col justify-between"
        >
          <div>
            <div className="px-4 py-2.5 border-b border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8] truncate">{ad.advertiser}</span>
              <span className="text-[#64748b] dark:text-[#94a3b8] shrink-0">Sponsored</span>
            </div>

            <div className="h-[380px] sm:h-[420px] p-4 bg-[#f8fafc] dark:bg-[#070b14] border-b border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-center overflow-hidden">
              {imgFailed ? (
                fallbackBox
              ) : (
                <img
                  src={ad.imgSrc}
                  alt={ad.alt}
                  width={ad.width}
                  height={ad.height}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="max-h-full max-w-full w-auto h-full rounded-md object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
              )}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between gap-3 text-[12px]">
            <div className="min-w-0">
              <div className="font-semibold text-[13.5px] text-[#0f172a] dark:text-white truncate group-hover:text-[#2563eb] dark:group-hover:text-[#38bdf8] transition-colors">
                {ad.title}
              </div>
              <div className="text-[12px] text-[#64748b] dark:text-[#94a3b8] truncate">
                {ad.tagline}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-[#2563eb] dark:text-[#38bdf8] shrink-0">
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
          </div>
        </a>
      </div>
    );
  }

  if (variant === 'badge-card') {
    return (
      <div ref={containerRef}>
        <a
          href={ad.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          onClick={handleAdClick}
          className="h-full group p-4 sm:p-5 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] tech-surface hover:border-[#2563eb] dark:hover:border-[#38bdf8] transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
            <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8]">{ad.advertiser}</span>
            <span className="text-[#64748b] dark:text-[#94a3b8] tabular-nums">
              {ad.width}×{ad.height} · Ad
            </span>
          </div>

          <div className="h-[84px] rounded-xl bg-white border border-[#dbe3ee] dark:border-[#1c273b] px-4 flex items-center justify-center overflow-hidden">
            {imgFailed ? (
              <span className="font-display font-bold text-sm text-[#0f172a]">{ad.advertiser}</span>
            ) : (
              <img
                src={ad.imgSrc}
                alt={ad.alt}
                width={ad.width}
                height={ad.height}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{ maxWidth: `${ad.width}px`, maxHeight: `${ad.height}px` }}
                className="w-auto h-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="font-semibold text-[#0f172a] dark:text-white truncate group-hover:text-[#2563eb] dark:group-hover:text-[#38bdf8] transition-colors">
              {ad.title}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#2563eb] dark:text-[#38bdf8] shrink-0">
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </a>
      </div>
    );
  }

  // variant === 'gallery-card'
  return (
    <div ref={containerRef} className="h-full">
      <a
        href={ad.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleAdClick}
        className="h-full group rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] tech-surface hover:border-[#2563eb] dark:hover:border-[#38bdf8] transition-colors overflow-hidden flex flex-col justify-between"
      >
        <div>
          <div className="px-5 py-3 border-b border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-between gap-2 text-[11.5px] font-mono">
            <span className="font-semibold text-[#2563eb] dark:text-[#38bdf8]">{ad.advertiser}</span>
            <span className="text-[#64748b] dark:text-[#94a3b8]">Sponsored Display</span>
          </div>

          <div className="h-64 p-4 bg-[#f8fafc] dark:bg-[#070b14] border-b border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-center overflow-hidden">
            {imgFailed ? (
              fallbackBox
            ) : (
              <img
                src={ad.imgSrc}
                alt={ad.alt}
                width={ad.width}
                height={ad.height}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="max-h-full max-w-full w-auto h-auto rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            )}
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-display text-[17px] font-bold text-[#0f172a] dark:text-white leading-snug group-hover:text-[#2563eb] dark:group-hover:text-[#38bdf8] transition-colors">
              {ad.title}
            </h3>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {ad.tagline}
            </p>
          </div>

          <div className="pt-3 border-t border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-between text-[12.5px]">
            <span className="font-mono text-[#64748b] dark:text-[#94a3b8] tabular-nums">
              {ad.width}×{ad.height} Creative
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#2563eb] dark:text-[#38bdf8]">
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </a>
    </div>
  );
};
