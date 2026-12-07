'use server';

import { verifySession } from '@/lib/session';
import {
  ChannelOverride,
  ChannelRawSummary,
  computeDashboardRomi,
} from '@/lib/romiDashboard';
import { AggregatedRomiResult, calculateBreakEvenRoas } from '@/lib/romi';

export async function recalculateRomiAction(input: {
  summaries: ChannelRawSummary[];
  overrides: ChannelOverride[];
}): Promise<{
  romi: AggregatedRomiResult;
  breakEvenRoasByChannel: Record<string, string>;
}> {
  const session = await verifySession();
  if (!session) {
    throw new Error('Unauthorized');
  }

  const romi = computeDashboardRomi(input.summaries, input.overrides, '25');
  const breakEvenRoasByChannel: Record<string, string> = {};

  for (const summary of input.summaries) {
    const override = input.overrides.find((o) => o.channel === summary.channel);
    const margin = override?.grossMarginPercent || '25';
    breakEvenRoasByChannel[summary.channel] = calculateBreakEvenRoas(margin);
  }

  return { romi, breakEvenRoasByChannel };
}
