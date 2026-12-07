export interface UtmAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  gclid?: string;
  fbclid?: string;
  landingPage?: string;
  referrer?: string;
  capturedAt: number;
}

const UTM_STORAGE_KEY = 'andislab_utm_v1';
const UTM_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/**
 * Parse UTM parameters and ad click IDs from a URL query string.
 */
export function parseUtmFromSearch(search: string): Partial<UtmAttribution> {
  if (!search) return {};
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const utmSource = params.get('utm_source')?.trim() || undefined;
  const utmMedium = params.get('utm_medium')?.trim() || undefined;
  const utmCampaign = params.get('utm_campaign')?.trim() || undefined;
  const utmTerm = params.get('utm_term')?.trim() || undefined;
  const utmContent = params.get('utm_content')?.trim() || undefined;
  const gclid = params.get('gclid')?.trim() || undefined;
  const fbclid = params.get('fbclid')?.trim() || undefined;

  return {
    ...(utmSource ? { utmSource } : {}),
    ...(utmMedium ? { utmMedium } : {}),
    ...(utmCampaign ? { utmCampaign } : {}),
    ...(utmTerm ? { utmTerm } : {}),
    ...(utmContent ? { utmContent } : {}),
    ...(gclid ? { gclid } : {}),
    ...(fbclid ? { fbclid } : {}),
  };
}

function hasAnyAttributionSignal(parsed: Partial<UtmAttribution>): boolean {
  return Boolean(
    parsed.utmSource ||
      parsed.utmMedium ||
      parsed.utmCampaign ||
      parsed.utmTerm ||
      parsed.utmContent ||
      parsed.gclid ||
      parsed.fbclid
  );
}

/**
 * Capture UTM parameters on page load and persist them for 30 days.
 * Preserves existing attribution when navigating internally without UTM params.
 */
export function captureUtmFromUrl(now: number = Date.now()): UtmAttribution | null {
  if (typeof window === 'undefined') return null;

  const parsed = parseUtmFromSearch(window.location.search);
  const existing = getUtmAttribution(now);

  if (hasAnyAttributionSignal(parsed)) {
    const attribution: UtmAttribution = {
      ...parsed,
      // Infer source/medium for auto-tagged Google/Meta clicks if utm_source is omitted
      utmSource: parsed.utmSource || (parsed.gclid ? 'google' : parsed.fbclid ? 'meta' : undefined),
      utmMedium: parsed.utmMedium || (parsed.gclid ? 'cpc' : parsed.fbclid ? 'paid_social' : undefined),
      landingPage: window.location.pathname,
      referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : undefined,
      capturedAt: now,
    };
    try {
      window.localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(attribution));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    return attribution;
  }

  return existing;
}

/**
 * Retrieve stored UTM attribution if present and within the 30-day attribution window.
 */
export function getUtmAttribution(now: number = Date.now()): UtmAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UtmAttribution;
    if (!parsed || typeof parsed.capturedAt !== 'number') return null;
    if (now - parsed.capturedAt > UTM_TTL_MS) {
      window.localStorage.removeItem(UTM_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Format UTM attribution into a compact, human-readable tag for CRM logs & Telegram alerts.
 */
export function formatUtmTag(utm: Partial<UtmAttribution> | null | undefined): string {
  if (!utm) return '';
  const parts = [utm.utmSource, utm.utmMedium, utm.utmCampaign].filter(Boolean);
  if (parts.length === 0 && !utm.gclid && !utm.fbclid) return '';

  const extras: string[] = [];
  if (utm.utmContent) extras.push(`content=${utm.utmContent}`);
  if (utm.utmTerm) extras.push(`term=${utm.utmTerm}`);
  if (utm.gclid) extras.push(`gclid=${utm.gclid}`);
  if (utm.fbclid) extras.push(`fbclid=${utm.fbclid}`);
  if (utm.landingPage) extras.push(`lp=${utm.landingPage}`);

  const base = parts.length > 0 ? parts.join('/') : 'paid_click';
  return extras.length > 0 ? `[UTM: ${base} | ${extras.join(', ')}]` : `[UTM: ${base}]`;
}
