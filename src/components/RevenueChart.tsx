import { useState } from 'react';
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
  const activePoint = points.find((p) => p.id === selectedId) ?? points[points.length - 1];

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#2B2B2B]">
            {range === 'week' ? 'Weekly Revenue' : 'Monthly Revenue'}
          </h2>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-2xl font-bold text-[#1F5E3B] tabular-nums">
              {formatINR(totalRevenue)}
            </span>
            <span className="text-sm text-[#665E55]">
              {range === 'week' ? 'Past 7 days' : 'Past 4 weeks'}
              {sessionDelta > 0 ? ` · +${formatINR(sessionDelta)} added today` : ''}
            </span>
          </div>
        </div>

        <div
          className="inline-flex items-center p-1 bg-[#FFF8EE] border border-[#EAE0D2] rounded-xl self-start sm:self-auto"
          role="tablist"
          aria-label="Revenue period"
        >
          <button
            type="button"
            role="tab"
            aria-selected={range === 'week'}
            onClick={() => {
              setRange('week');
              setSelectedId(null);
            }}
            className={`min-h-[40px] px-4 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              range === 'week'
                ? 'bg-[#1F5E3B] text-white shadow-xs'
                : 'text-[#665E55] hover:text-[#2B2B2B]'
            }`}
          >
            Week
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={range === 'month'}
            onClick={() => {
              setRange('month');
              setSelectedId(null);
            }}
            className={`min-h-[40px] px-4 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              range === 'month'
                ? 'bg-[#1F5E3B] text-white shadow-xs'
                : 'text-[#665E55] hover:text-[#2B2B2B]'
            }`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Selected bar highlight readout */}
      <div className="mb-5 flex items-center justify-between text-sm py-2.5 px-3.5 rounded-xl bg-[#FFF8EE] border border-[#EFE4D6]">
        <span className="text-[#665E55]">
          {activePoint.isCurrent
            ? range === 'week'
              ? `Today (${activePoint.sublabel})`
              : `This Week (${activePoint.sublabel})`
            : `${activePoint.label} · ${activePoint.sublabel}`}
        </span>
        <span className="font-semibold text-[#2B2B2B] tabular-nums">
          {formatINR(activePoint.amount)}
        </span>
      </div>

      {/* Bar chart area */}
      <div className="relative pt-6 pb-2">
        {/* Subtle horizontal reference lines */}
        <div
          className="pointer-events-none absolute inset-x-0 top-6 bottom-12 flex flex-col justify-between"
          aria-hidden="true"
        >
          <div className="border-t border-dashed border-[#EAE0D2]/80" />
          <div className="border-t border-dashed border-[#EAE0D2]/80" />
          <div className="border-t border-[#EAE0D2]" />
        </div>

        <div
          className={`relative grid items-end gap-2 sm:gap-4 h-52 ${
            points.length === 7 ? 'grid-cols-7' : 'grid-cols-4'
          }`}
        >
          {points.map((point) => {
            const heightPct = Math.max(12, Math.round((point.amount / maxAmount) * 100));
            const isSelected = activePoint.id === point.id;
            const isCurrent = Boolean(point.isCurrent);

            return (
              <button
                key={point.id}
                type="button"
                onClick={() => setSelectedId(point.id)}
                onMouseEnter={() => setSelectedId(point.id)}
                aria-label={`${point.label} ${point.sublabel}: ${formatINR(point.amount)}`}
                className="group flex flex-col items-center justify-end h-full min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] rounded-xl cursor-pointer"
              >
                <span
                  className={`text-[11px] sm:text-xs font-medium tabular-nums mb-1.5 transition-colors truncate max-w-full ${
                    isSelected ? 'text-[#2B2B2B] font-semibold' : 'text-[#665E55]'
                  }`}
                >
                  {point.amount >= 1000
                    ? `₹${(point.amount / 1000).toFixed(point.amount % 1000 === 0 ? 0 : 1)}k`
                    : formatINR(point.amount)}
                </span>

                <div className="w-full flex justify-center items-end h-36 px-0.5 sm:px-2">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[44px] rounded-t-xl transition-all duration-300 ease-out ${
                      isCurrent
                        ? isSelected
                          ? 'bg-[#1F5E3B]'
                          : 'bg-[#1F5E3B]/90 group-hover:bg-[#1F5E3B]'
                        : isSelected
                          ? 'bg-[#F28C28]'
                          : 'bg-[#F28C28]/75 group-hover:bg-[#F28C28]'
                    }`}
                  />
                </div>

                <div className="mt-2.5 text-center">
                  <div
                    className={`text-xs sm:text-sm font-medium leading-tight ${
                      isCurrent || isSelected ? 'text-[#2B2B2B] font-semibold' : 'text-[#665E55]'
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

      {/* Simple clean legend */}
      <div className="mt-3 pt-3 border-t border-[#EFE4D6] flex flex-wrap items-center gap-5 text-xs text-[#665E55]">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-[#1F5E3B] inline-block" aria-hidden="true" />
          {range === 'week' ? 'Today (Live)' : 'Current Week (Live)'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-[#F28C28] inline-block" aria-hidden="true" />
          {range === 'week' ? 'Previous Days' : 'Earlier Weeks'}
        </span>
      </div>
    </section>
  );
}
