import { describe, it, expect } from 'vitest';
import {
  calculateRomi,
  aggregateCampaignRomi,
  calculateBreakEvenRoas,
} from './romi';

describe('ROMI Calculation Module (romi.ts - Decimal Precision)', () => {
  it('calculates ROMI, ROAS, CPL, CAC, AOV, and payback status using exact Decimal math', () => {
    const result = calculateRomi({
      adSpend: '10000000',       // Rp 10 jt
      grossRevenue: '120000000', // Rp 120 jt
      cogs: '84000000',          // Rp 84 jt -> Net profit Rp 36 jt
      leadsCount: 40,
      qualifiedLeadsCount: 20,
      wonDealsCount: 4,
    });

    expect(result.netProfit).toBe('36000000');
    expect(result.romiPercent).toBe('260'); // (36M - 10M) / 10M * 100 = 260%
    expect(result.roas).toBe('12');         // 120M / 10M = 12x
    expect(result.cpl).toBe('250000');      // 10M / 40 = 250k
    expect(result.cpql).toBe('500000');     // 10M / 20 = 500k
    expect(result.cac).toBe('2500000');     // 10M / 4 = 2.5M
    expect(result.aov).toBe('30000000');    // 120M / 4 = 30M
    expect(result.leadToWinRatePercent).toBe('10'); // 4 / 40 * 100 = 10%
    expect(result.paybackStatus).toBe('PROFITABLE');
  });

  it('derives net profit from grossMarginPercent when cogs is omitted', () => {
    const result = calculateRomi({
      adSpend: '5000000',
      grossRevenue: '20000000',
      grossMarginPercent: '25', // 25% of 20M = 5M -> netGain = 0
      leadsCount: 10,
      wonDealsCount: 1,
    });

    expect(result.cogs).toBe('15000000');
    expect(result.netProfit).toBe('5000000');
    expect(result.romiPercent).toBe('0');
    expect(result.paybackStatus).toBe('BREAKEVEN');
  });

  it('guards against zero adSpend and zero deal counts safely', () => {
    const organic = calculateRomi({
      adSpend: '0',
      grossRevenue: '50000000',
      grossMarginPercent: '30',
      leadsCount: 15,
      wonDealsCount: 0,
    });

    expect(organic.paybackStatus).toBe('NO_SPEND');
    expect(organic.romiPercent).toBe('0');
    expect(organic.roas).toBe('0');
    expect(organic.cac).toBe('0');
    expect(organic.aov).toBe('0');
  });

  it('aggregates multiple UTM channels accurately without floating-point drift', () => {
    const aggregated = aggregateCampaignRomi([
      {
        channel: 'google_ads',
        campaignName: 'autoclave_search',
        adSpend: '8000000',
        grossRevenue: '80000000',
        cogs: '56000000',
        leadsCount: 25,
        qualifiedLeadsCount: 12,
        wonDealsCount: 3,
      },
      {
        channel: 'seo_organic',
        campaignName: 'artikel_serapan_anggaran',
        adSpend: '2000000',
        grossRevenue: '40000000',
        cogs: '28000000',
        leadsCount: 15,
        qualifiedLeadsCount: 8,
        wonDealsCount: 2,
      },
    ]);

    expect(aggregated.byCampaign).toHaveLength(2);
    expect(aggregated.totals.adSpend).toBe('10000000');
    expect(aggregated.totals.grossRevenue).toBe('120000000');
    expect(aggregated.totals.netProfit).toBe('36000000');
    expect(aggregated.totals.romiPercent).toBe('260');
    expect(aggregated.totals.wonDealsCount).toBe(5);
  });

  it('computes break-even ROAS from gross margin percentage', () => {
    expect(calculateBreakEvenRoas('25')).toBe('4');
    expect(calculateBreakEvenRoas('30')).toBe('3.33');
    expect(calculateBreakEvenRoas('0')).toBe('0');
  });
});
