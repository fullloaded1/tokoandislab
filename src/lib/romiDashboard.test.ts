import { describe, it, expect } from 'vitest';
import {
  parseUtmChannelFromText,
  buildChannelAttributionSummaries,
  computeDashboardRomi,
  parseRomiRange,
  getRomiSinceDate,
} from './romiDashboard';

describe('romiDashboard attribution & ROMI aggregation', () => {
  it('parses Google Ads, Meta Ads, and fallback channels from UTM tags', () => {
    expect(parseUtmChannelFromText('Halo [UTM: google/cpc/autoclave-q4 | gclid=123]')).toEqual({
      channel: 'google_ads',
      campaignName: 'autoclave-q4',
    });

    expect(parseUtmChannelFromText('Tanya harga [UTM: meta/paid_social/promo-lab]')).toEqual({
      channel: 'meta_ads',
      campaignName: 'promo-lab',
    });

    expect(parseUtmChannelFromText('Mau tanya stok autoclave', 'whatsapp_direct')).toEqual({
      channel: 'whatsapp_direct',
    });
  });

  it('aggregates WhatsApp logs, Inquiries, and Direct Orders without double counting or float drift', () => {
    const summaries = buildChannelAttributionSummaries({
      waLogs: [
        {
          id: 'wa1',
          source: 'product_detail',
          status: 'WON',
          messageText: 'Order [UTM: google/cpc/autoclave-q4]',
          inquiryNo: 'INQ-001',
          leadInstitution: 'PT Kimia Farma',
          productName: 'Autoclave 50L',
          createdAt: '2026-12-01T00:00:00Z',
        },
        {
          id: 'wa2',
          source: 'navbar',
          status: 'OFFERS',
          messageText: 'Tanya [UTM: google/cpc/autoclave-q4]',
          inquiryNo: null,
          leadInstitution: 'UI Depok',
          productName: null,
          createdAt: '2026-12-02T00:00:00Z',
        },
        {
          id: 'wa3',
          source: 'floating_wa',
          status: 'NEW',
          messageText: 'Halo admin',
          inquiryNo: null,
          leadInstitution: null,
          productName: null,
          createdAt: '2026-12-03T00:00:00Z',
        },
      ],
      inquiries: [
        {
          id: 'inq1',
          inquiryNo: 'INQ-001',
          status: 'WON',
          notes: 'Butuh cepat [UTM: google/cpc/autoclave-q4]',
          createdAt: '2026-12-01T01:00:00Z',
          quotation: {
            status: 'ACCEPTED',
            totalAmount: '100000000.50',
          },
        },
      ],
      directOrders: [
        {
          id: 'ord1',
          orderNo: 'ORD-001',
          status: 'PAID',
          totalAmount: '15000000.25',
          createdAt: '2026-12-04T00:00:00Z',
        },
        {
          id: 'ord2',
          orderNo: 'ORD-002',
          status: 'CANCELLED',
          totalAmount: '5000000.00',
          createdAt: '2026-12-04T00:00:00Z',
        },
      ],
    });

    const google = summaries.find((s) => s.channel === 'google_ads');
    expect(google).toBeDefined();
    expect(google?.leadsCount).toBe(3); // 2 WA logs + 1 Inquiry
    expect(google?.qualifiedLeadsCount).toBe(3);
    expect(google?.wonDealsCount).toBe(1); // wa1 not double-counted because INQ-001 exists
    expect(google?.grossRevenue).toBe('100000000.5');

    const direct = summaries.find((s) => s.channel === 'direct_checkout');
    expect(direct?.wonDealsCount).toBe(1); // CANCELLED order excluded
    expect(direct?.grossRevenue).toBe('15000000.25');

    const romi = computeDashboardRomi(
      summaries,
      [{ channel: 'google_ads', adSpend: '5000000', grossMarginPercent: '25' }],
      '25'
    );

    expect(google && romi.byCampaign.find((c) => c.channel === 'google_ads')?.paybackStatus).toBe(
      'PROFITABLE'
    );
    expect(romi.totals.grossRevenue).toBe('115000000.75');
  });

  it('parses ROMI date ranges and calculates lower-bound dates deterministically', () => {
    expect(parseRomiRange(undefined)).toBe('30d');
    expect(parseRomiRange('invalid')).toBe('30d');
    expect(parseRomiRange('7d')).toBe('7d');
    expect(parseRomiRange('90d')).toBe('90d');
    expect(parseRomiRange('all')).toBe('all');

    const nowMs = Date.UTC(2026, 11, 8, 0, 0, 0);
    expect(getRomiSinceDate('all', nowMs)).toBeUndefined();
    expect(getRomiSinceDate('7d', nowMs)?.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(getRomiSinceDate('30d', nowMs)?.toISOString()).toBe('2026-11-08T00:00:00.000Z');
  });
});
