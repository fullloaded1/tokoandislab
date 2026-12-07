import { trackEvent } from './analytics';
import { getUtmAttribution, UtmAttribution } from './utm';

export interface WhatsAppLeadBeaconPayload {
  source: string;
  text?: string;
  productId?: string;
  productName?: string;
  inquiryNo?: string;
  leadName?: string;
  leadInstitution?: string;
  leadPhone?: string;
  promoPhase?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  landingPage?: string;
}

function resolveUtmFields(extra?: Partial<WhatsAppLeadBeaconPayload>): Partial<UtmAttribution> {
  const stored = getUtmAttribution();
  return {
    utmSource: extra?.utmSource ?? stored?.utmSource,
    utmMedium: extra?.utmMedium ?? stored?.utmMedium,
    utmCampaign: extra?.utmCampaign ?? stored?.utmCampaign,
    utmTerm: extra?.utmTerm ?? stored?.utmTerm,
    utmContent: extra?.utmContent ?? stored?.utmContent,
    landingPage: extra?.landingPage ?? stored?.landingPage,
  };
}

/**
 * Mengirim log klik WhatsApp ke `/api/wa-redirect` secara non-blocking
 * menggunakan `navigator.sendBeacon` (fallback `fetch` dengan `keepalive: true`)
 * agar:
 * 1. Tidak memutus user-gesture stack (aman dari popup blocker Safari iOS / mobile).
 * 2. Semua klik WA dari Navbar, Hero, Promo, Detail Produk, Cart, & Brand Page
 *    tercatat di Admin CRM (`WhatsAppLog`) dan memicu notifikasi Telegram.
 */
export function sendWhatsAppLeadBeacon(payload: WhatsAppLeadBeaconPayload): void {
  if (typeof window === 'undefined') return;

  const utm = resolveUtmFields(payload);
  const body = JSON.stringify({
    source: payload.source || 'whatsapp_button',
    text: payload.text || '',
    productId: payload.productId,
    productName: payload.productName,
    inquiryNo: payload.inquiryNo,
    leadName: payload.leadName,
    leadInstitution: payload.leadInstitution,
    leadPhone: payload.leadPhone,
    utmSource: utm.utmSource,
    utmMedium: utm.utmMedium,
    utmCampaign: utm.utmCampaign,
    utmTerm: utm.utmTerm,
    utmContent: utm.utmContent,
    landingPage: utm.landingPage,
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/wa-redirect', blob);
      if (sent) return;
    }
  } catch {
    // fallback ke fetch keepalive
  }

  try {
    fetch('/api/wa-redirect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore tracking transport errors
  }
}

/**
 * Melacak klik WhatsApp ke GA4 (`generate_lead`) sekaligus mengirim beacon ke
 * `/api/wa-redirect` (DB + Telegram) TANPA me-redirect tab utama (`window.location.href`).
 */
export function trackWhatsApp(
  waUrlOrMeta: string,
  source?: string,
  extra?: Partial<WhatsAppLeadBeaconPayload>
) {
  let parsedSource = source || extra?.source || 'whatsapp_button';
  let parsedText = extra?.text || '';

  if (waUrlOrMeta) {
    try {
      const queryIndex = waUrlOrMeta.indexOf('?');
      if (queryIndex !== -1) {
        const params = new URLSearchParams(waUrlOrMeta.slice(queryIndex + 1));
        if (!source && params.get('source')) {
          parsedSource = params.get('source') || parsedSource;
        }
        if (!parsedText && params.get('text')) {
          parsedText = params.get('text') || '';
        }
      }
    } catch {
      // fallback to defaults
    }
  }

  const utm = resolveUtmFields(extra);

  trackEvent('generate_lead', {
    lead_channel: 'whatsapp',
    lead_source: parsedSource,
    item_id: extra?.productId,
    item_name: extra?.productName,
    promo_phase: extra?.promoPhase,
    ...(utm.utmSource ? { utm_source: utm.utmSource } : {}),
    ...(utm.utmMedium ? { utm_medium: utm.utmMedium } : {}),
    ...(utm.utmCampaign ? { utm_campaign: utm.utmCampaign } : {}),
    ...(utm.utmTerm ? { utm_term: utm.utmTerm } : {}),
    ...(utm.utmContent ? { utm_content: utm.utmContent } : {}),
  });

  sendWhatsAppLeadBeacon({
    source: parsedSource,
    text: parsedText,
    productId: extra?.productId,
    productName: extra?.productName,
    inquiryNo: extra?.inquiryNo,
    leadName: extra?.leadName,
    leadInstitution: extra?.leadInstitution,
    leadPhone: extra?.leadPhone,
    ...utm,
  });
}

export function trackCatalogDownload(pdfType: string, placement: string) {
  trackEvent('catalog_pdf_downloaded', {
    pdf_type: pdfType,
    placement,
  });
}
