'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import {
  TrendingUp,
  DollarSign,
  Target,
  Users,
  Calculator,
  RefreshCw,
} from 'lucide-react';
import type { AggregatedRomiResult, RomiPaybackStatus } from '@/lib/romi';
import type { ChannelOverride, ChannelRawSummary } from '@/lib/romiDashboard';
import { recalculateRomiAction } from './actions';

interface RecentAttributedLead {
  id: string;
  channel: string;
  campaignName: string;
  institution: string;
  productName: string;
  status: string;
  createdAt: string;
}

interface RomiClientProps {
  summaries: ChannelRawSummary[];
  initialRomi: AggregatedRomiResult;
  initialBreakEvenRoas: Record<string, string>;
  recentLeads: RecentAttributedLead[];
  activeRange: '7d' | '30d' | '90d' | 'all';
}

const ROMI_STORAGE_KEY = 'andislab_romi_overrides_v1';

const RANGE_OPTIONS: Array<{ value: '7d' | '30d' | '90d' | 'all'; label: string }> = [
  { value: '7d', label: '7 Hari' },
  { value: '30d', label: '30 Hari' },
  { value: '90d', label: '90 Hari' },
  { value: 'all', label: 'Semua' },
];

function formatIdrDisplay(decimalStr: string): string {
  const clean = (decimalStr || '0').trim();
  const isNeg = clean.startsWith('-');
  const unsigned = isNeg ? clean.slice(1) : clean;
  const [intPart] = unsigned.split('.');
  const formattedInt = (intPart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNeg ? '-' : ''}Rp ${formattedInt}`;
}

function StatusBadge({ status }: { status: RomiPaybackStatus }) {
  const styles: Record<RomiPaybackStatus, string> = {
    PROFITABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    BREAKEVEN: 'bg-amber-50 text-amber-700 border-amber-200',
    LOSS: 'bg-red-50 text-red-700 border-red-200',
    NO_SPEND: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function RomiClient({
  summaries,
  initialRomi,
  initialBreakEvenRoas,
  recentLeads,
  activeRange,
}: RomiClientProps) {
  const [romi, setRomi] = useState<AggregatedRomiResult>(initialRomi);
  const [breakEvenMap, setBreakEvenMap] = useState<Record<string, string>>(initialBreakEvenRoas);
  const [overrides, setOverrides] = useState<Record<string, { adSpend: string; grossMarginPercent: string }>>(() => {
    const init: Record<string, { adSpend: string; grossMarginPercent: string }> = {};
    for (const s of summaries) {
      init[s.channel] = { adSpend: '0', grossMarginPercent: '25' };
    }
    return init;
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setRomi(initialRomi);
    setBreakEvenMap(initialBreakEvenRoas);

    try {
      const raw = window.localStorage.getItem(ROMI_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, { adSpend?: string; grossMarginPercent?: string }>;
      const merged: Record<string, { adSpend: string; grossMarginPercent: string }> = {};
      let hasCustomValue = false;

      for (const s of summaries) {
        const entry = saved[s.channel];
        const adSpend = entry?.adSpend ?? '0';
        const grossMarginPercent = entry?.grossMarginPercent ?? '25';
        if (adSpend !== '0' || grossMarginPercent !== '25') {
          hasCustomValue = true;
        }
        merged[s.channel] = { adSpend, grossMarginPercent };
      }

      setOverrides(merged);
      if (hasCustomValue && summaries.length > 0) {
        const payload: ChannelOverride[] = summaries.map((s) => ({
          channel: s.channel,
          adSpend: merged[s.channel]?.adSpend || '0',
          grossMarginPercent: merged[s.channel]?.grossMarginPercent || '25',
        }));
        startTransition(async () => {
          try {
            const res = await recalculateRomiAction({ summaries, overrides: payload });
            setRomi(res.romi);
            setBreakEvenMap(res.breakEvenRoasByChannel);
          } catch {
            // Keep initial SSR numbers if auto-recalculation fails
          }
        });
      }
    } catch {
      // Ignore malformed localStorage
    }
  }, [initialBreakEvenRoas, initialRomi, summaries]);

  const persistOverrides = (next: Record<string, { adSpend: string; grossMarginPercent: string }>) => {
    try {
      window.localStorage.setItem(ROMI_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleFieldChange = (
    channel: string,
    field: 'adSpend' | 'grossMarginPercent',
    value: string
  ) => {
    const sanitized = value.replace(/[^0-9.]/g, '');
    setOverrides((prev) => {
      const next = {
        ...prev,
        [channel]: {
          ...(prev[channel] ?? { adSpend: '0', grossMarginPercent: '25' }),
          [field]: sanitized,
        },
      };
      persistOverrides(next);
      return next;
    });
  };

  const handleRecalculate = () => {
    setErrorMsg(null);
    const payload: ChannelOverride[] = summaries.map((s) => ({
      channel: s.channel,
      adSpend: overrides[s.channel]?.adSpend || '0',
      grossMarginPercent: overrides[s.channel]?.grossMarginPercent || '25',
    }));

    startTransition(async () => {
      try {
        const res = await recalculateRomiAction({ summaries, overrides: payload });
        setRomi(res.romi);
        setBreakEvenMap(res.breakEvenRoasByChannel);
      } catch {
        setErrorMsg('Gagal menghitung ulang ROMI. Pastikan sesi admin masih aktif.');
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ROMI & Atribusi Marketing</h1>
          <p className="text-sm text-slate-500 mt-1">
            Analisis Return on Marketing Investment (Decimal precision) dari WhatsAppLog, Inquiry RFQ, dan Direct Checkout.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {RANGE_OPTIONS.map((opt) => (
              <Link
                key={opt.value}
                href={`/admin/romi?range=${opt.value}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeRange === opt.value
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={handleRecalculate}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${isPending ? 'animate-spin' : ''}`} />
            {isPending ? 'Menghitung...' : 'Hitung Ulang ROMI'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
            <DollarSign className="h-4 w-4 text-blue-600" />
            Total Ad Spend
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2">
            {formatIdrDisplay(romi.totals.adSpend)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Gross Revenue (Won)
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2">
            {formatIdrDisplay(romi.totals.grossRevenue)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
            <Calculator className="h-4 w-4 text-indigo-600" />
            Est. Net Profit
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2">
            {formatIdrDisplay(romi.totals.netProfit)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
            <Target className="h-4 w-4 text-purple-600" />
            Blended ROMI / ROAS
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2">
            {romi.totals.romiPercent}%{' '}
            <span className="text-sm font-medium text-slate-500">({romi.totals.roas}x)</span>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
            <Users className="h-4 w-4 text-amber-600" />
            Leads / Won / CAC
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2">
            {romi.totals.leadsCount} / {romi.totals.wonDealsCount}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            CAC: {formatIdrDisplay(romi.totals.cac)}
          </p>
        </div>
      </div>

      {/* Channel Attribution & ROMI Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Breakdown per Channel & Simulasi Ad Spend
            </h2>
            <p className="text-xs text-slate-500">
              Masukkan Ad Spend & Gross Margin (%) per channel lalu klik Hitung Ulang ROMI untuk cek Break-Even ROAS gate.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-slate-800 font-semibold border-b border-slate-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Ad Spend (IDR)</th>
                <th className="px-4 py-3">Margin (%)</th>
                <th className="px-4 py-3 text-right">Leads / Won</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">ROAS / BE-ROAS</th>
                <th className="px-4 py-3 text-right">ROMI %</th>
                <th className="px-4 py-3 text-right">CPL / CAC</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {romi.byCampaign.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-slate-500">
                    Belum ada data leads atau transaksi untuk dianalisis.
                  </td>
                </tr>
              ) : (
                romi.byCampaign.map((row) => {
                  const currentOverride = overrides[row.channel] ?? {
                    adSpend: '0',
                    grossMarginPercent: '25',
                  };
                  const beRoas = breakEvenMap[row.channel] || '4';

                  return (
                    <tr key={row.channel} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div>{row.channel}</div>
                        {row.campaignName && (
                          <div className="text-xs font-normal text-slate-500 truncate max-w-[180px]">
                            {row.campaignName}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Ad Spend ${row.channel}`}
                          value={currentOverride.adSpend}
                          onChange={(e) =>
                            handleFieldChange(row.channel, 'adSpend', e.target.value)
                          }
                          className="w-32 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Margin ${row.channel}`}
                          value={currentOverride.grossMarginPercent}
                          onChange={(e) =>
                            handleFieldChange(row.channel, 'grossMarginPercent', e.target.value)
                          }
                          className="w-20 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold">{row.leadsCount}</span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-emerald-700 font-semibold">{row.wonDealsCount}</span>
                        <div className="text-xs text-slate-400">
                          {row.leadToWinRatePercent}% win
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-medium">
                        {formatIdrDisplay(row.grossRevenue)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold">{row.roas}x</span>
                        <span className="text-xs text-slate-400 block">
                          BE: {beRoas}x
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-bold">
                        {row.romiPercent}%
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap text-xs">
                        <div>CPL: {formatIdrDisplay(row.cpl)}</div>
                        <div className="text-slate-500">CAC: {formatIdrDisplay(row.cac)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.paybackStatus} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent UTM-Attributed WhatsApp Leads */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-base font-bold text-slate-900">
            15 Lead WhatsApp Terbaru & Atribusi UTM
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-slate-800 font-semibold border-b border-slate-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Instansi</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Belum ada log WhatsApp.
                  </td>
                </tr>
              ) : (
                recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{lead.channel}</td>
                    <td className="px-4 py-3 text-slate-600">{lead.campaignName}</td>
                    <td className="px-4 py-3">{lead.institution}</td>
                    <td className="px-4 py-3">{lead.productName}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
