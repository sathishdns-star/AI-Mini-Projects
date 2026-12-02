import { useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Calendar } from 'lucide-react';
import { RevenuePoint } from '../types';
import { formatINR } from '../utils/format';

interface RevenueChartProps {
  weeklyData: RevenuePoint[];
  monthlyData: RevenuePoint[];
  sessionDelta: number;
}

export function RevenueChart({ weeklyData, monthlyData, sessionDelta }: RevenueChartProps) {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rawPoints = range === 'week' ? weeklyData : monthlyData;
  const points = rawPoints.map((pt) => ({
    ...pt,
    amount: pt.isCurrent ? pt.amount + sessionDelta : pt.amount,
  }));

  const maxAmount = Math.max(...points.map((p) => p.amount), 1);
  const totalRevenue = points.reduce((sum, p) => sum + p.amount, 0);
  const avgRevenue = Math.round(totalRevenue / Math.max(points.length, 1));
  const bestPoint = points.reduce((best, p) => (p.amount > best.amount ? p : best), points[0]);
  const activePoint = points.find((p) => p.id === selectedId) ?? points[points.length - 1];

  return (
    <section className="card-surface p-5 sm:p-7 overflow-hidden relative">
      {/* Subtle warm top corner sheen */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-[#F28C28]/10 to-transparent blur-2xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E3B]">
            <TrendingUp className="w-4 h-4 text-[#F28C28]" />
            <span>Kitchen Cashflow</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#2B2B2B] mt-0.5">
            {range === 'week' ? 'Weekly Revenue' : 'Monthly Revenue'}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-bold text-[#1F5E3B] tabular-nums tracking-tight">
              {formatINR(totalRevenue)}
            </span>
            <span className="text-xs sm:text-sm text-[#665E55] tabular-nums">
              Avg {formatINR(avgRevenue)} / {range === 'week' ? 'day' : 'week'}
              {sessionDelta > 0 ? ` · +${formatINR(sessionDelta)} live today` : ''}
            </span>
          </div>
        </div>

        {/* Animated Segmented Week / Month Toggle */}
        <div
          className="relative inline-flex items-center p-1 bg-[#FFF8EE] border border-[#EAE0D2] rounded-xl self-start sm:self-auto"
          role="tablist"
          aria-label="Revenue period"
        >
          {(['week', 'month'] as const).map((tab) => {
            const active = range === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setRange(tab);
                  setSelectedId(null);
                }}
                className={`relative z-10 min-h-[42px] px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-white' : 'text-[#665E55] hover:text-[#2B2B2B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="revenue-range-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-[#1F5E3B] to-[#267349] shadow-xs"
                  />
                )}
                {tab === 'week' ? 'Week' : 'Month'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Bar Active Glass Readout */}
      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FFF8EE] via-[#FFFBF5] to-[#EAF4EE]/60 border border-[#EAE0D2]">
        <div className="flex items-center gap-2.5 text-sm">
          <Calendar className="w-4 h-4 text-[#F28C28] shrink-0" />
          <span className="font-medium text-[#2B2B2B]">
            {activePoint.isCurrent
              ? range === 'week'
                ? `Today (${activePoint.sublabel})`
                : `Current Week (${activePoint.sublabel})`
              : `${activePoint.label} · ${activePoint.sublabel}`}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm tabular-nums">
          <span className="text-xs text-[#665E55] hidden sm:inline">
            Peak: {bestPoint.label} ({formatINR(bestPoint.amount)})
          </span>
          <span className="text-base font-bold text-[#1F5E3B]">
            {formatINR(activePoint.amount)}
          </span>
        </div>
      </div>

      {/* Interactive Animated Gradient Bar Chart */}
      <div className="relative pt-6 pb-2">
        <div
          className="pointer-events-none absolute inset-x-0 top-6 bottom-13 flex flex-col justify-between"
          aria-hidden="true"
        >
          <div className="border-t border-dashed border-[#EAE0D2]/90" />
          <div className="border-t border-dashed border-[#EAE0D2]/90" />
          <div className="border-t border-[#EAE0D2]" />
        </div>

        <div
          className={`relative grid items-end gap-2 sm:gap-4 h-56 ${
            points.length === 7 ? 'grid-cols-7' : 'grid-cols-4'
          }`}
        >
          {points.map((point, index) => {
            const heightPct = Math.max(14, Math.round((point.amount / maxAmount) * 100));
            const isSelected = activePoint.id === point.id;
            const isCurrent = Boolean(point.isCurrent);

            return (
              <button
                key={`${range}-${point.id}`}
                type="button"
                onClick={() => setSelectedId(point.id)}
                onMouseEnter={() => setSelectedId(point.id)}
                aria-label={`${point.label} ${point.sublabel}: ${formatINR(point.amount)}`}
                className="group flex flex-col items-center justify-end h-full min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] rounded-xl cursor-pointer"
              >
                <span
                  className={`text-[11px] sm:text-xs tabular-nums mb-2 transition-colors truncate max-w-full ${
                    isSelected ? 'text-[#2B2B2B] font-bold' : 'text-[#665E55] font-medium'
                  }`}
                >
                  {point.amount >= 1000
                    ? `₹${(point.amount / 1000).toFixed(point.amount % 1000 === 0 ? 0 : 1)}k`
                    : formatINR(point.amount)}
                </span>

                <div className="w-full flex justify-center items-end h-40 px-0.5 sm:px-2">
                  <motion.div
                    initial={{ scaleY: 0.15, opacity: 0.5 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    transition={{
                      duration: 0.35,
                      delay: index * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      height: `${heightPct}%`,
                      transformOrigin: 'bottom',
                    }}
                    className={`w-full max-w-[48px] rounded-t-xl transition-all duration-200 relative overflow-hidden ${
                      isCurrent
                        ? isSelected
                          ? 'bg-gradient-to-t from-[#154229] via-[#1F5E3B] to-[#328A59] shadow-[0_6px_16px_rgba(31,94,59,0.28)]'
                          : 'bg-gradient-to-t from-[#1F5E3B] to-[#2E8254] opacity-90 group-hover:opacity-100'
                        : isSelected
                          ? 'bg-gradient-to-t from-[#D97718] via-[#F28C28] to-[#F9B15E] shadow-[0_6px_16px_rgba(242,140,40,0.3)]'
                          : 'bg-gradient-to-t from-[#E58320]/80 to-[#F6B162]/85 group-hover:from-[#D97718] group-hover:to-[#F9B15E]'
                    }`}
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-1.5 bg-white/25 rounded-t-xl"
                      aria-hidden="true"
                    />
                  </motion.div>
                </div>

                <div className="mt-2.5 text-center">
                  <div
                    className={`text-xs sm:text-sm leading-tight transition-colors ${
                      isCurrent || isSelected
                        ? 'text-[#2B2B2B] font-bold'
                        : 'text-[#665E55] font-medium'
                    }`}
                  >
                    {point.label}
                  </div>
                  <div className="text-[11px] text-[#665E55] hidden sm:block mt-0.5 truncate">
                    {point.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Legend */}
      <div className="mt-4 pt-3.5 border-t border-[#EFE4D6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#665E55]">
        <div className="flex flex-wrap items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-xs bg-gradient-to-t from-[#1F5E3B] to-[#328A59] inline-block"
              aria-hidden="true"
            />
            {range === 'week' ? 'Today (Live)' : 'Current Week (Live)'}
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-xs bg-gradient-to-t from-[#D97718] to-[#F9B15E] inline-block"
              aria-hidden="true"
            />
            {range === 'week' ? 'Previous Days' : 'Earlier Weeks'}
          </span>
        </div>
        <span>Tap any bar to inspect</span>
      </div>
    </section>
  );
}
