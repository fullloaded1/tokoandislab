import { money } from './money';
import {
  aggregateCampaignRomi,
  AggregatedRomiResult,
  CampaignRomiInput,
} from './romi';

export interface WaLogAttributionRow {
  id: string;
  source: string;
  status: string;
  messageText: string | null;
  inquiryNo: string | null;
  leadInstitution: string | null;
  productName: string | null;
  createdAt: Date | string;
}

export interface InquiryAttributionRow {
  id: string;
  inquiryNo: string;
  status: string;
  notes: string | null;
  createdAt: Date | string;
  quotation: {
    status: string;
    totalAmount: string;
  } | null;
}

export interface DirectOrderAttributionRow {
  id: string;
  orderNo: string;
  status: string;
  totalAmount: string;
  createdAt: Date | string;
}

export interface ChannelRawSummary {
  channel: string;
  campaignName?: string;
  leadsCount: number;
  qualifiedLeadsCount: number;
  wonDealsCount: number;
  grossRevenue: string;
}

export interface ChannelOverride {
  channel: string;
  adSpend: string;
  grossMarginPercent: string;
}

const UTM_TAG_REGEX = /\[UTM:\s*([^\]|]+?)(?:\s*\|\s*([^\]]+))?\]/i;

function normalizeChannel(source?: string, medium?: string, extras?: string): string {
  const s = (source || '').trim().toLowerCase();
  const m = (medium || '').trim().toLowerCase();
  const ext = (extras || '').toLowerCase();

  if (s === 'google' && (m === 'cpc' || m === 'ppc' || m === 'paid' || ext.includes('gclid='))) {
    return 'google_ads';
  }
  if ((s === 'meta' || s === 'facebook' || s === 'instagram' || s === 'ig' || s === 'fb') &&
      (m === 'paid_social' || m === 'cpc' || m === 'paid' || ext.includes('fbclid='))) {
    return 'meta_ads';
  }
  if (m === 'organic' || s === 'seo' || s === 'google_organic') {
    return 'seo_organic';
  }
  if (ext.includes('gclid=')) return 'google_ads';
  if (ext.includes('fbclid=')) return 'meta_ads';

  if (s && m) return `${s}_${m}`;
  if (s) return s;
  return 'paid_other';
}

/**
 * Extract channel and campaign name from a `[UTM: source/medium/campaign | ...]` tag
 * embedded in WhatsAppLog.messageText or Inquiry.notes.
 */
export function parseUtmChannelFromText(
  text: string | null | undefined,
  fallbackChannel = 'whatsapp_direct'
): { channel: string; campaignName?: string } {
  if (!text) return { channel: fallbackChannel };

  const match = text.match(UTM_TAG_REGEX);
  if (!match) return { channel: fallbackChannel };

  const baseParts = match[1]
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const extras = match[2] || '';

  if (baseParts.length === 0) {
    return { channel: fallbackChannel };
  }

  const [source, medium, ...campaignParts] = baseParts;
  const campaignName = campaignParts.length > 0 ? campaignParts.join('/') : undefined;
  const channel =
    source === 'paid_click'
      ? normalizeChannel(undefined, undefined, extras)
      : normalizeChannel(source, medium, extras);

  return { channel, campaignName };
}

const PAID_DIRECT_ORDER_STATUSES = new Set([
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'COMPLETED',
]);

/**
 * Aggregate raw CRM & order records into per-channel attribution summaries
 * using Prisma.Decimal for all revenue sums.
 */
export function buildChannelAttributionSummaries(input: {
  waLogs: WaLogAttributionRow[];
  inquiries: InquiryAttributionRow[];
  directOrders: DirectOrderAttributionRow[];
}): ChannelRawSummary[] {
  const buckets = new Map<
    string,
    {
      channel: string;
      leadsCount: number;
      qualifiedLeadsCount: number;
      wonDealsCount: number;
      revenues: string[];
      campaigns: Set<string>;
    }
  >();

  const getBucket = (channel: string) => {
    let bucket = buckets.get(channel);
    if (!bucket) {
      bucket = {
        channel,
        leadsCount: 0,
        qualifiedLeadsCount: 0,
        wonDealsCount: 0,
        revenues: [],
        campaigns: new Set<string>(),
      };
      buckets.set(channel, bucket);
    }
    return bucket;
  };

  const inquiryNumbers = new Set(input.inquiries.map((inq) => inq.inquiryNo));

  for (const log of input.waLogs) {
    const { channel, campaignName } = parseUtmChannelFromText(log.messageText, 'whatsapp_direct');
    const bucket = getBucket(channel);
    if (campaignName) bucket.campaigns.add(campaignName);

    bucket.leadsCount += 1;
    if (log.status === 'OFFERS' || log.status === 'WON') {
      bucket.qualifiedLeadsCount += 1;
    }
    // Avoid double-counting if this WA log is already linked to an Inquiry record
    if (log.status === 'WON' && (!log.inquiryNo || !inquiryNumbers.has(log.inquiryNo))) {
      bucket.wonDealsCount += 1;
    }
  }

  for (const inq of input.inquiries) {
    const { channel, campaignName } = parseUtmChannelFromText(inq.notes, 'organic_rfq');
    const bucket = getBucket(channel);
    if (campaignName) bucket.campaigns.add(campaignName);

    bucket.leadsCount += 1;
    const isQuoted = inq.status === 'QUOTED' || inq.status === 'WON' || inq.quotation !== null;
    if (isQuoted) {
      bucket.qualifiedLeadsCount += 1;
    }

    const isWon = inq.status === 'WON' || inq.quotation?.status === 'ACCEPTED';
    if (isWon) {
      bucket.wonDealsCount += 1;
      if (inq.quotation?.totalAmount) {
        bucket.revenues.push(inq.quotation.totalAmount);
      }
    }
  }

  for (const order of input.directOrders) {
    if (!PAID_DIRECT_ORDER_STATUSES.has(order.status)) continue;
    const bucket = getBucket('direct_checkout');
    bucket.leadsCount += 1;
    bucket.qualifiedLeadsCount += 1;
    bucket.wonDealsCount += 1;
    bucket.revenues.push(order.totalAmount);
  }

  return Array.from(buckets.values())
    .map((b) => ({
      channel: b.channel,
      campaignName: b.campaigns.size > 0 ? Array.from(b.campaigns).slice(0, 3).join(', ') : undefined,
      leadsCount: b.leadsCount,
      qualifiedLeadsCount: b.qualifiedLeadsCount,
      wonDealsCount: b.wonDealsCount,
      grossRevenue: money.serialize(money.sum(b.revenues).toDecimalPlaces(2)),
    }))
    .sort((a, b) => b.leadsCount - a.leadsCount);
}

/**
 * Combine channel attribution summaries with ad spend & gross margin inputs
 * to compute full ROMI metrics via `aggregateCampaignRomi`.
 */
export function computeDashboardRomi(
  summaries: ChannelRawSummary[],
  overrides: ChannelOverride[] = [],
  defaultMarginPercent = '25'
): AggregatedRomiResult {
  const overrideMap = new Map(overrides.map((o) => [o.channel, o]));

  const inputs: CampaignRomiInput[] = summaries.map((summary) => {
    const override = overrideMap.get(summary.channel);
    return {
      channel: summary.channel,
      campaignName: summary.campaignName,
      adSpend: override?.adSpend ?? '0',
      grossRevenue: summary.grossRevenue,
      grossMarginPercent: override?.grossMarginPercent ?? defaultMarginPercent,
      leadsCount: summary.leadsCount,
      qualifiedLeadsCount: summary.qualifiedLeadsCount,
      wonDealsCount: summary.wonDealsCount,
    };
  });

  return aggregateCampaignRomi(inputs);
}

export type RomiRange = '7d' | '30d' | '90d' | 'all';

/**
 * Parse a query string range into a supported ROMI window (defaults to '30d').
 */
export function parseRomiRange(raw?: string): RomiRange {
  if (raw === '7d' || raw === '30d' || raw === '90d' || raw === 'all') {
    return raw;
  }
  return '30d';
}

/**
 * Compute the lower-bound UTC Date for a given ROMI range, or undefined for 'all'.
 */
export function getRomiSinceDate(range: RomiRange, nowMs = Date.now()): Date | undefined {
  if (range === 'all') return undefined;
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  return new Date(nowMs - days * 24 * 60 * 60 * 1000);
}
