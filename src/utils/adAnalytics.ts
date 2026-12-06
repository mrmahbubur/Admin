export interface AdTrackingPayload {
  adId: string;
  advertiser: string;
  title: string;
  placement: string;
  format?: string;
  url?: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const recordedImpressions = new Set<string>();

function dispatchGtagEvent(eventName: string, params: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(['event', eventName, params]);
    }
  } catch {
    // Ignore analytics transport restrictions in ad-blocked browsers
  }
}

export function trackAdImpression(payload: AdTrackingPayload): void {
  const dedupeKey = `${payload.placement}:${payload.adId}`;
  if (recordedImpressions.has(dedupeKey)) return;
  recordedImpressions.add(dedupeKey);

  dispatchGtagEvent('view_promotion', {
    promotion_id: payload.adId,
    promotion_name: payload.title,
    creative_name: payload.advertiser,
    creative_slot: payload.placement,
    ad_format: payload.format || 'partner_link',
  });
}

export function trackAdClick(payload: AdTrackingPayload): void {
  dispatchGtagEvent('select_promotion', {
    promotion_id: payload.adId,
    promotion_name: payload.title,
    creative_name: payload.advertiser,
    creative_slot: payload.placement,
    ad_format: payload.format || 'partner_link',
    destination_url: payload.url || '',
  });
}
