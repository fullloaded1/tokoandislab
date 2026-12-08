import { prisma } from '@/lib/db';
import {
  buildChannelAttributionSummaries,
  computeDashboardRomi,
  getRomiSinceDate,
  parseRomiRange,
  parseUtmChannelFromText,
} from '@/lib/romiDashboard';
import { calculateBreakEvenRoas } from '@/lib/romi';
import { money } from '@/lib/money';
import RomiClient from './RomiClient';

export const dynamic = 'force-dynamic';

export default async function AdminRomiPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range } = await searchParams;
  const activeRange = parseRomiRange(range);
  const sinceDate = getRomiSinceDate(activeRange);
  const dateFilter = sinceDate ? { createdAt: { gte: sinceDate } } : undefined;

  const [waLogs, inquiries, directOrders] = await Promise.all([
    prisma.whatsAppLog.findMany({
      where: dateFilter,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        source: true,
        status: true,
        messageText: true,
        inquiryNo: true,
        leadInstitution: true,
        productName: true,
        createdAt: true,
      },
    }),
    prisma.inquiry.findMany({
      where: dateFilter,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        inquiryNo: true,
        status: true,
        notes: true,
        createdAt: true,
        quotation: {
          select: {
            status: true,
            totalAmount: true,
          },
        },
      },
    }),
    prisma.order.findMany({
      where: {
        quotationId: null,
        status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED'] },
        ...(dateFilter ?? {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNo: true,
        status: true,
        totalAmount: true,
        createdAt: true,
      },
    }),
  ]);

  const serializedInquiries = inquiries.map((inq) => ({
    ...inq,
    createdAt: inq.createdAt.toISOString(),
    quotation: inq.quotation
      ? {
          status: inq.quotation.status,
          totalAmount: money.serialize(inq.quotation.totalAmount),
        }
      : null,
  }));

  const serializedDirectOrders = directOrders.map((ord) => ({
    ...ord,
    createdAt: ord.createdAt.toISOString(),
    totalAmount: money.serialize(ord.totalAmount),
  }));

  const serializedWaLogs = waLogs.map((log) => ({
    ...log,
    createdAt: log.createdAt.toISOString(),
  }));

  const summaries = buildChannelAttributionSummaries({
    waLogs: serializedWaLogs,
    inquiries: serializedInquiries,
    directOrders: serializedDirectOrders,
  });

  const initialRomi = computeDashboardRomi(summaries, [], '25');
  const initialBreakEvenRoas: Record<string, string> = {};
  for (const s of summaries) {
    initialBreakEvenRoas[s.channel] = calculateBreakEvenRoas('25');
  }

  const recentAttributedLeads = serializedWaLogs
    .map((log) => {
      const parsed = parseUtmChannelFromText(log.messageText, 'whatsapp_direct');
      return {
        id: log.id,
        channel: parsed.channel,
        campaignName: parsed.campaignName ?? '-',
        institution: log.leadInstitution ?? '-',
        productName: log.productName ?? '-',
        status: log.status,
        createdAt: log.createdAt,
      };
    })
    .slice(0, 15);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <RomiClient
        summaries={summaries}
        initialRomi={initialRomi}
        initialBreakEvenRoas={initialBreakEvenRoas}
        recentLeads={recentAttributedLeads}
        activeRange={activeRange}
      />
    </div>
  );
}
