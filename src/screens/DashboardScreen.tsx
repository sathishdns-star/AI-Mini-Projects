import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  CalendarClock,
  IndianRupee,
  PackageOpen,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Users,
  MapPin,
  Utensils,
  Clock,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { AppData, RouteId } from '../types';
import {
  formatINR,
  formatShortDate,
  generateInsights,
  TODAY_DISPLAY,
  TODAY_ISO,
} from '../utils/format';
import { RevenueChart } from '../components/RevenueChart';
import { ProductThumbnail } from '../components/ProductThumbnail';

interface DashboardScreenProps {
  data: AppData;
  onNavigate: (route: RouteId) => void;
  onToggleDeliveryStop: (stopId: string) => void;
  onCycleEventStatus: (eventId: string) => void;
  onOpenAddOrder: () => void;
}

export function DashboardScreen({
  data,
  onNavigate,
  onToggleDeliveryStop,
  onCycleEventStatus,
  onOpenAddOrder,
}: DashboardScreenProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Live KPI calculations
  const totalTiffinsToday = data.deliveryStops.reduce((sum, s) => sum + s.tiffinCount, 0);
  const deliveredTiffinsToday = data.deliveryStops
    .filter((s) => s.delivered)
    .reduce((sum, s) => sum + s.tiffinCount, 0);
  const remainingTiffinsToday = Math.max(0, totalTiffinsToday - deliveredTiffinsToday);
  const tiffinPct =
    totalTiffinsToday > 0 ? Math.round((deliveredTiffinsToday / totalTiffinsToday) * 100) : 0;

  const todayEvents = data.orders.filter(
    (o) => o.date === TODAY_ISO && o.category === 'catering'
  );
  const todayEventGuests = todayEvents.reduce((sum, o) => sum + o.quantity, 0);

  const pendingCustomers = data.customers.filter(
    (c) => c.paymentStatus === 'Due' || c.paymentStatus === 'Overdue'
  );
  const pendingAmount = pendingCustomers.reduce((sum, c) => sum + c.amountDue, 0);
  const overdueCount = pendingCustomers.filter((c) => c.paymentStatus === 'Overdue').length;

  const lowStockItems = data.inventory.filter((i) => i.quantity <= i.reorderLevel);

  const deliveredStopsCount = data.deliveryStops.filter((s) => s.delivered).length;
  const totalStopsCount = data.deliveryStops.length;
  const routeProgressPct =
    totalStopsCount > 0 ? Math.round((deliveredStopsCount / totalStopsCount) * 100) : 0;

  const upcomingEvents = [...data.events]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const insights = generateInsights(data);

  // SVG ring math for Delivery Route progress
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - routeProgressPct / 100);

  return (
    <div className="space-y-6">
      {/* Sunlit Editorial Hero Greeting Header */}
      <header className="relative overflow-hidden rounded-3xl border border-[#EAE0D2] shadow-[0_12px_36px_rgba(31,94,59,0.12)] bg-[#1B4F32]">
        {!heroImgFailed && (
          <img
            src="/images/hero-kitchen.jpg"
            alt="Satz Tiffin Co. sunlit home kitchen morning prep"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        {/* Measured contrast scrim ensuring > 7:1 legibility for white text */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#123621]/95 via-[#1B4E31]/86 to-[#2B221A]/68"
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-7 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="p-1.5 rounded-2xl bg-[#FFF8EE]/95 shadow-md shrink-0">
              <img
                src="/images/logo.svg"
                alt="Satz Tiffin Co. Logo"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#FCE6CC]">
                <span className="font-semibold text-[#F9B462]">{TODAY_DISPLAY}</span>
                <span aria-hidden="true">·</span>
                <span>Home-cooked, on time.</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight mt-1 tracking-tight">
                Good morning, Satz Tiffin Co.
              </h1>
              <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-xl leading-relaxed tabular-nums">
                {remainingTiffinsToday > 0
                  ? `${remainingTiffinsToday} tiffins left on today's lunch route and ${todayEvents.length} catering ${todayEvents.length === 1 ? 'event' : 'events'} in prep.`
                  : "All of today's lunch tiffins have been delivered on schedule."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAddOrder}
              className="min-h-[48px] px-6 rounded-xl bg-gradient-to-r from-[#F28C28] to-[#E27A16] hover:from-[#FA9A38] hover:to-[#E9811C] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(242,140,40,0.38)] transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Add Order
            </button>
          </div>
        </div>
      </header>

      {/* Row of 4 Premium KPI Cards */}
      <section aria-label="Today's key numbers" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Today's Tiffins */}
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="card-interactive p-5 text-left cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FEF3E6] to-[#FDE2C2] text-[#D97718] flex items-center justify-center shrink-0">
              <Utensils className="w-5 h-5" />
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#665E55] opacity-60 group-hover:opacity-100 group-hover:text-[#F28C28] transition-all" />
          </div>
          <div className="mt-4">
            <span className="text-xs font-medium text-[#665E55]">Today&apos;s Tiffins to Deliver</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#2B2B2B] tabular-nums tracking-tight">
                {totalTiffinsToday}
              </span>
              <span className="text-sm text-[#665E55]">boxes</span>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[#F6ECDC] overflow-hidden">
              <div
                style={{ width: `${tiffinPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#1F5E3B] to-[#328A59] transition-all duration-300"
              />
            </div>
            <p className="text-xs text-[#1F5E3B] font-medium tabular-nums">
              {remainingTiffinsToday === 0
                ? 'All delivered on time'
                : `${deliveredTiffinsToday} delivered · ${remainingTiffinsToday} remaining`}
            </p>
          </div>
        </button>

        {/* KPI 2: Today's Event Orders */}
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="card-interactive p-5 text-left cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EAF4EE] to-[#D4EBDD] text-[#1F5E3B] flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#665E55] opacity-60 group-hover:opacity-100 group-hover:text-[#1F5E3B] transition-all" />
          </div>
          <div className="mt-4">
            <span className="text-xs font-medium text-[#665E55]">Today&apos;s Event Orders</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#2B2B2B] tabular-nums tracking-tight">
                {todayEvents.length}
              </span>
              <span className="text-sm text-[#665E55]">
                {todayEvents.length === 1 ? 'catering event' : 'catering events'}
              </span>
            </div>
          </div>
          <p className="mt-3 pt-2.5 border-t border-[#F3EAE0] text-xs text-[#665E55] font-medium tabular-nums">
            {todayEvents.length > 0
              ? `${todayEventGuests} guests · ${formatINR(
                  todayEvents.reduce((s, o) => s + o.totalAmount, 0)
                )}`
              : 'No catering scheduled today'}
          </p>
        </button>

        {/* KPI 3: Payments Pending */}
        <button
          type="button"
          onClick={() => onNavigate('customers')}
          className="card-interactive p-5 text-left cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                overdueCount > 0
                  ? 'bg-gradient-to-br from-[#FCECEB] to-[#FAD8D5] text-[#C0392B]'
                  : 'bg-gradient-to-br from-[#EAF4EE] to-[#D4EBDD] text-[#1F5E3B]'
              }`}
            >
              <IndianRupee className="w-5 h-5" />
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#665E55] opacity-60 group-hover:opacity-100 group-hover:text-[#F28C28] transition-all" />
          </div>
          <div className="mt-4">
            <span className="text-xs font-medium text-[#665E55]">Payments Pending</span>
            <div className="mt-1">
              <span
                className={`text-3xl font-bold tabular-nums tracking-tight ${
                  pendingAmount > 0 ? 'text-[#2B2B2B]' : 'text-[#1F5E3B]'
                }`}
              >
                {formatINR(pendingAmount)}
              </span>
            </div>
          </div>
          <p
            className={`mt-3 pt-2.5 border-t border-[#F3EAE0] text-xs font-semibold tabular-nums ${
              overdueCount > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
            }`}
          >
            {pendingCustomers.length === 0
              ? 'All accounts settled'
              : `${pendingCustomers.length} ${
                  pendingCustomers.length === 1 ? 'customer' : 'customers'
                }${overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}`}
          </p>
        </button>

        {/* KPI 4: Low-Stock Items */}
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="card-interactive p-5 text-left cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                lowStockItems.length > 0
                  ? 'bg-gradient-to-br from-[#FCECEB] to-[#FAD8D5] text-[#C0392B]'
                  : 'bg-gradient-to-br from-[#EAF4EE] to-[#D4EBDD] text-[#1F5E3B]'
              }`}
            >
              <PackageOpen className="w-5 h-5" />
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#665E55] opacity-60 group-hover:opacity-100 group-hover:text-[#F28C28] transition-all" />
          </div>
          <div className="mt-4">
            <span className="text-xs font-medium text-[#665E55]">Low-Stock Items</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`text-3xl font-bold tabular-nums tracking-tight ${
                  lowStockItems.length > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
                }`}
              >
                {lowStockItems.length}
              </span>
              <span className="text-sm text-[#665E55]">
                {lowStockItems.length === 1 ? 'ingredient' : 'ingredients'}
              </span>
            </div>
          </div>
          <p
            className={`mt-3 pt-2.5 border-t border-[#F3EAE0] text-xs font-semibold truncate ${
              lowStockItems.length > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
            }`}
          >
            {lowStockItems.length === 0
              ? 'Pantry fully stocked'
              : `Restock ${lowStockItems[0].name}`}
          </p>
        </button>
      </section>

      {/* Main Middle Row: Today's Delivery Route + Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Delivery Route Card */}
        <section className="card-surface p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-[#EFE4D6]">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E3B]">
                <Truck className="w-4 h-4 text-[#F28C28]" />
                <span>Live Lunch Dispatch</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#2B2B2B] mt-0.5">
                Today&apos;s Delivery Route
              </h2>
              <p className="text-xs sm:text-sm text-[#665E55] mt-0.5 tabular-nums">
                {deliveredStopsCount} of {totalStopsCount} stops completed · Tap a stop to check off
              </p>
            </div>

            {/* Animated SVG Progress Ring */}
            <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 54 54" aria-hidden="true">
                <circle
                  cx="27"
                  cy="27"
                  r={ringRadius}
                  fill="none"
                  stroke="#F6ECDC"
                  strokeWidth="5"
                />
                <motion.circle
                  cx="27"
                  cy="27"
                  r={ringRadius}
                  fill="none"
                  stroke="#1F5E3B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute text-xs font-bold text-[#1F5E3B] tabular-nums">
                {routeProgressPct}%
              </span>
            </div>
          </div>

          {data.deliveryStops.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#665E55]">No delivery stops scheduled for today yet.</p>
              <button
                type="button"
                onClick={onOpenAddOrder}
                className="mt-3 min-h-[44px] px-5 rounded-xl bg-[#F28C28] text-white text-sm font-semibold cursor-pointer"
              >
                Add Today&apos;s First Tiffin
              </button>
            </div>
          ) : (
            <ul className="space-y-2">
              {data.deliveryStops.map((stop, idx) => (
                <li key={stop.id}>
                  <button
                    type="button"
                    onClick={() => onToggleDeliveryStop(stop.id)}
                    className={`w-full min-h-[68px] p-3.5 rounded-2xl border flex items-center gap-3.5 text-left transition-all duration-150 active:scale-[0.99] cursor-pointer ${
                      stop.delivered
                        ? 'bg-[#EAF4EE]/55 border-[#CBE3D4] hover:bg-[#EAF4EE]'
                        : 'bg-[#FFFDF9] border-[#EFE4D6] hover:border-[#F28C28]/50 hover:bg-[#FFF8EE]'
                    }`}
                  >
                    <span
                      className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-all ${
                        stop.delivered
                          ? 'bg-[#1F5E3B] text-white shadow-xs'
                          : 'bg-white text-[#665E55] border border-[#EAE0D2]'
                      }`}
                    >
                      {stop.delivered ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-bold text-[#665E55] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-semibold truncate ${
                              stop.delivered ? 'line-through text-[#665E55]' : 'text-[#2B2B2B]'
                            }`}
                          >
                            {stop.customerName}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#665E55] tabular-nums whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5 text-[#F28C28]" />
                          {stop.timeSlot}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#665E55]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#1F5E3B]" />
                          {stop.addressLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#2B2B2B] tabular-nums">
                          {stop.itemSummary}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 hidden sm:inline-block ${
                        stop.delivered ? 'text-[#1F5E3B]' : 'text-[#D97718]'
                      }`}
                    >
                      {stop.delivered ? 'Delivered' : 'Mark Done'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming Events Card */}
        <section className="card-surface overflow-hidden lg:col-span-5">
          {/* Editorial Event Spotlight Image Header */}
          {upcomingEvents[0] && (
            <div className="relative h-40 bg-[#1B4F32] overflow-hidden">
              <ProductThumbnail
                src={upcomingEvents[0].image}
                alt={upcomingEvents[0].title}
                className="w-full h-full rounded-none border-0"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#162C20]/92 via-[#162C20]/45 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F9B462]">
                    Next Event · {formatShortDate(upcomingEvents[0].date)}
                  </div>
                  <h2 className="text-lg font-bold text-white leading-snug truncate">
                    Upcoming Events
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="glass-dark min-h-[38px] px-3 rounded-xl text-xs font-semibold text-white hover:bg-white/20 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  All orders
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="p-5 sm:p-6">
            {upcomingEvents.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#665E55]">No upcoming catering events booked yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE4D6]">
                {upcomingEvents.map((event) => {
                  const statusColor =
                    event.status === 'Confirmed'
                      ? 'text-[#1F5E3B]'
                      : event.status === 'Prep Started'
                        ? 'text-[#D97718]'
                        : 'text-[#C0392B]';

                  return (
                    <div key={event.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-semibold text-[#2B2B2B] leading-snug">
                            {event.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#665E55]">
                            <span className="font-semibold text-[#2B2B2B] tabular-nums">
                              {formatShortDate(event.date)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Users className="w-3.5 h-3.5 text-[#F28C28]" />
                              {event.guestCount} guests
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-semibold text-[#1F5E3B]">
                              {formatINR(event.amount)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${statusColor}`}>
                          {event.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCycleEventStatus(event.id)}
                          className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-[#2B2B2B] hover:text-[#1F5E3B] bg-[#FFF8EE] hover:bg-[#FEF3E6] border border-[#EAE0D2] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#F28C28]" />
                          Update status
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Weekly / Monthly Revenue Bar Chart */}
      <RevenueChart
        weeklyData={data.weeklyRevenue}
        monthlyData={data.monthlyRevenue}
        sessionDelta={data.sessionRevenueDelta}
      />

      {/* AI Insights Card */}
      <section className="rounded-3xl border border-[#EAE0D2] bg-gradient-to-br from-[#FFFDF9] via-white to-[#FEF3E6]/75 shadow-[0_6px_24px_rgba(43,43,43,0.05)] p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F28C28] to-[#D97718] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(242,140,40,0.28)] shrink-0">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#2B2B2B]">AI Insights</h2>
            <p className="text-xs sm:text-sm text-[#665E55]">
              Smart daily suggestions generated from your live orders, payments, and pantry stock
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights.map((item) => {
            const Icon =
              item.tone === 'alert'
                ? AlertTriangle
                : item.tone === 'good'
                  ? CheckCircle2
                  : Sparkles;
            const iconBoxClass =
              item.tone === 'alert'
                ? 'bg-[#FCECEB] text-[#C0392B]'
                : item.tone === 'good'
                  ? 'bg-[#EAF4EE] text-[#1F5E3B]'
                  : 'bg-[#FEF3E6] text-[#D97718]';

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-white/95 border border-[#EAE0D2] flex flex-col justify-between gap-4 hover:border-[#F28C28]/50 transition-colors"
              >
                <div>
                  <span
                    className={`w-9 h-9 rounded-xl inline-flex items-center justify-center mb-3 ${iconBoxClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-[#2B2B2B] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#665E55] mt-1.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(item.targetRoute)}
                  className="min-h-[44px] w-full px-4 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] hover:bg-[#FEF3E6] hover:border-[#F28C28]/50 text-xs sm:text-sm font-semibold text-[#2B2B2B] inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#F28C28]" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
