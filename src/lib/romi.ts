import { Prisma } from '@prisma/client';
import { money, DecimalValue } from './money';

export type RomiPaybackStatus = 'PROFITABLE' | 'BREAKEVEN' | 'LOSS' | 'NO_SPEND';

export interface RomiInput {
  adSpend: DecimalValue;
  grossRevenue: DecimalValue;
  /** Direct COGS (HPP). If omitted, grossMarginPercent is used to derive net profit. */
  cogs?: DecimalValue;
  /** Fallback gross margin percentage (e.g. 25 for 25%) when cogs is not provided. */
  grossMarginPercent?: DecimalValue;
  leadsCount: number;
  qualifiedLeadsCount?: number;
  wonDealsCount: number;
}

export interface RomiResult {
  adSpend: string;
  grossRevenue: string;
  cogs: string;
  netProfit: string;
  /** ROMI (%) = ((netProfit - adSpend) / adSpend) * 100 */
  romiPercent: string;
  /** ROAS (x) = grossRevenue / adSpend */
  roas: string;
  /** Cost Per Lead = adSpend / leadsCount */
  cpl: string;
  /** Cost Per Qualified Lead = adSpend / qualifiedLeadsCount */
  cpql: string;
  /** Customer Acquisition Cost = adSpend / wonDealsCount */
  cac: string;
  /** Average Order Value = grossRevenue / wonDealsCount */
  aov: string;
  /** Lead-to-Win conversion rate (%) */
  leadToWinRatePercent: string;
  leadsCount: number;
  qualifiedLeadsCount: number;
  wonDealsCount: number;
  paybackStatus: RomiPaybackStatus;
}

export interface CampaignRomiInput extends RomiInput {
  channel: string;
  campaignName?: string;
}

export interface CampaignRomiBreakdown extends RomiResult {
  channel: string;
  campaignName?: string;
}

export interface AggregatedRomiResult {
  totals: RomiResult;
  byCampaign: CampaignRomiBreakdown[];
}

function safeDivide(numerator: Prisma.Decimal, divisor: Prisma.Decimal, decimalPlaces = 2): string {
  if (divisor.lte(0)) return '0';
  return numerator.dividedBy(divisor).toDecimalPlaces(decimalPlaces, Prisma.Decimal.ROUND_HALF_UP).toString();
}

function resolveNetProfit(
  grossRevenue: Prisma.Decimal,
  cogs?: DecimalValue,
  grossMarginPercent?: DecimalValue
): { cogsDec: Prisma.Decimal; netProfitDec: Prisma.Decimal } {
  if (cogs !== undefined && cogs !== null && cogs !== '') {
    const cogsDec = money.toDecimal(cogs);
    return {
      cogsDec,
      netProfitDec: grossRevenue.minus(cogsDec),
    };
  }

  const marginRate = money.toDecimal(grossMarginPercent ?? 0);
  const netProfitDec = grossRevenue.mul(marginRate).dividedBy(100);
  const cogsDec = grossRevenue.minus(netProfitDec);
  return { cogsDec, netProfitDec };
}

/**
 * Calculate Return on Marketing Investment (ROMI) and B2B unit-economics metrics
 * using Prisma.Decimal arithmetic (no JS floating point math).
 */
export function calculateRomi(input: RomiInput): RomiResult {
  const adSpendDec = money.toDecimal(input.adSpend);
  const grossRevenueDec = money.toDecimal(input.grossRevenue);
  const { cogsDec, netProfitDec } = resolveNetProfit(
    grossRevenueDec,
    input.cogs,
    input.grossMarginPercent
  );

  const leadsCount = Math.max(0, Math.trunc(input.leadsCount));
  const qualifiedLeadsCount = Math.max(0, Math.trunc(input.qualifiedLeadsCount ?? 0));
  const wonDealsCount = Math.max(0, Math.trunc(input.wonDealsCount));

  let paybackStatus: RomiPaybackStatus = 'NO_SPEND';
  let romiPercent = '0';
  let roas = '0';

  if (adSpendDec.gt(0)) {
    const netGain = netProfitDec.minus(adSpendDec);
    romiPercent = netGain
      .dividedBy(adSpendDec)
      .mul(100)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)
      .toString();
    roas = safeDivide(grossRevenueDec, adSpendDec, 2);

    if (netGain.gt(0)) {
      paybackStatus = 'PROFITABLE';
    } else if (netGain.eq(0)) {
      paybackStatus = 'BREAKEVEN';
    } else {
      paybackStatus = 'LOSS';
    }
  }

  const leadsDec = new Prisma.Decimal(leadsCount);
  const qualifiedDec = new Prisma.Decimal(qualifiedLeadsCount);
  const wonDec = new Prisma.Decimal(wonDealsCount);

  return {
    adSpend: money.serialize(adSpendDec.toDecimalPlaces(2)),
    grossRevenue: money.serialize(grossRevenueDec.toDecimalPlaces(2)),
    cogs: money.serialize(cogsDec.toDecimalPlaces(2)),
    netProfit: money.serialize(netProfitDec.toDecimalPlaces(2)),
    romiPercent,
    roas,
    cpl: safeDivide(adSpendDec, leadsDec, 2),
    cpql: safeDivide(adSpendDec, qualifiedDec, 2),
    cac: safeDivide(adSpendDec, wonDec, 2),
    aov: safeDivide(grossRevenueDec, wonDec, 2),
    leadToWinRatePercent: leadsCount > 0
      ? wonDec.dividedBy(leadsDec).mul(100).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP).toString()
      : '0',
    leadsCount,
    qualifiedLeadsCount,
    wonDealsCount,
    paybackStatus,
  };
}

/**
 * Aggregate ROMI across multiple marketing channels / UTM campaigns.
 */
export function aggregateCampaignRomi(campaigns: CampaignRomiInput[]): AggregatedRomiResult {
  const byCampaign: CampaignRomiBreakdown[] = campaigns.map((campaign) => ({
    channel: campaign.channel,
    campaignName: campaign.campaignName,
    ...calculateRomi(campaign),
  }));

  const totalAdSpend = money.sum(byCampaign.map((c) => c.adSpend));
  const totalGrossRevenue = money.sum(byCampaign.map((c) => c.grossRevenue));
  const totalCogs = money.sum(byCampaign.map((c) => c.cogs));
  const totalLeads = byCampaign.reduce((sum, c) => sum + c.leadsCount, 0);
  const totalQualified = byCampaign.reduce((sum, c) => sum + c.qualifiedLeadsCount, 0);
  const totalWon = byCampaign.reduce((sum, c) => sum + c.wonDealsCount, 0);

  const totals = calculateRomi({
    adSpend: totalAdSpend,
    grossRevenue: totalGrossRevenue,
    cogs: totalCogs,
    leadsCount: totalLeads,
    qualifiedLeadsCount: totalQualified,
    wonDealsCount: totalWon,
  });

  return { totals, byCampaign };
}

/**
 * Calculate the minimum ROAS required to break even given a gross margin percentage.
 * Example: 25% gross margin -> 4.00x break-even ROAS.
 */
export function calculateBreakEvenRoas(grossMarginPercent: DecimalValue): string {
  const margin = money.toDecimal(grossMarginPercent);
  if (margin.lte(0)) return '0';
  return new Prisma.Decimal(100)
    .dividedBy(margin)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)
    .toString();
}
