import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  CalendarClock,
  IndianRupee,
  PackageOpen,
  Sparkles,
  ArrowRight,
  Plus,
  Users,
  MapPin,
  Utensils,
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
  // Live KPI calculations
  const totalTiffinsToday = data.deliveryStops.reduce((sum, s) => sum + s.tiffinCount, 0);
  const deliveredTiffinsToday = data.deliveryStops
    .filter((s) => s.delivered)
    .reduce((sum, s) => sum + s.tiffinCount, 0);
  const remainingTiffinsToday = Math.max(0, totalTiffinsToday - deliveredTiffinsToday);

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

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <header className="card-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src="/images/logo.svg"
            alt="Satz Tiffin Co. Logo"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl border border-[#EAE0D2] shrink-0 bg-[#FFF8EE]"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-[#665E55]">
              <span className="font-medium text-[#1F5E3B]">{TODAY_DISPLAY}</span>
              <span aria-hidden="true">·</span>
              <span>Home-cooked, on time.</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#2B2B2B] leading-tight mt-0.5">
              Good morning, Satz Tiffin Co.
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddOrder}
          className="min-h-[46px] px-5 rounded-xl bg-[#F28C28] hover:bg-[#D97718] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Order
        </button>
      </header>

      {/* Row of 4 KPI Cards */}
      <section aria-label="Today's key numbers" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Today's Tiffins */}
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="card-surface p-5 text-left hover:border-[#F28C28]/60 hover:shadow-md transition-all duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#665E55]">Today&apos;s Tiffins to Deliver</span>
            <Utensils className="w-4 h-4 text-[#F28C28] shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#2B2B2B] tabular-nums">
              {totalTiffinsToday}
            </span>
            <span className="text-sm text-[#665E55] tabular-nums">boxes</span>
          </div>
          <p className="mt-2 text-xs text-[#1F5E3B] font-medium tabular-nums">
            {remainingTiffinsToday === 0
              ? 'All delivered on time'
              : `${deliveredTiffinsToday} delivered · ${remainingTiffinsToday} left`}
          </p>
        </button>

        {/* KPI 2: Today's Event Orders */}
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="card-surface p-5 text-left hover:border-[#F28C28]/60 hover:shadow-md transition-all duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#665E55]">Today&apos;s Event Orders</span>
            <CalendarClock className="w-4 h-4 text-[#1F5E3B] shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#2B2B2B] tabular-nums">
              {todayEvents.length}
            </span>
            <span className="text-sm text-[#665E55]">
              {todayEvents.length === 1 ? 'event' : 'events'}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#665E55] tabular-nums">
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
          className="card-surface p-5 text-left hover:border-[#F28C28]/60 hover:shadow-md transition-all duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#665E55]">Payments Pending</span>
            <IndianRupee
              className={`w-4 h-4 shrink-0 ${
                overdueCount > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
              }`}
            />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold tabular-nums ${
                pendingAmount > 0 ? 'text-[#2B2B2B]' : 'text-[#1F5E3B]'
              }`}
            >
              {formatINR(pendingAmount)}
            </span>
          </div>
          <p
            className={`mt-2 text-xs font-medium tabular-nums ${
              overdueCount > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
            }`}
          >
            {pendingCustomers.length === 0
              ? 'All accounts paid up'
              : `${pendingCustomers.length} ${
                  pendingCustomers.length === 1 ? 'customer' : 'customers'
                }${overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}`}
          </p>
        </button>

        {/* KPI 4: Low-Stock Items */}
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="card-surface p-5 text-left hover:border-[#F28C28]/60 hover:shadow-md transition-all duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#665E55]">Low-Stock Items</span>
            <PackageOpen
              className={`w-4 h-4 shrink-0 ${
                lowStockItems.length > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
              }`}
            />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold tabular-nums ${
                lowStockItems.length > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
              }`}
            >
              {lowStockItems.length}
            </span>
            <span className="text-sm text-[#665E55]">
              {lowStockItems.length === 1 ? 'ingredient' : 'ingredients'}
            </span>
          </div>
          <p
            className={`mt-2 text-xs font-medium truncate ${
              lowStockItems.length > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
            }`}
          >
            {lowStockItems.length === 0
              ? 'Kitchen pantry is stocked'
              : `Check ${lowStockItems[0].name}`}
          </p>
        </button>
      </section>

      {/* Main Middle Row: Today's Delivery Route + Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Delivery Route Card */}
        <section className="card-surface p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#2B2B2B]">Today&apos;s Delivery Route</h2>
              <p className="text-xs sm:text-sm text-[#665E55] mt-0.5 tabular-nums">
                {deliveredStopsCount} of {totalStopsCount} stops delivered · Tap any stop to update
              </p>
            </div>
            <span className="text-sm font-semibold text-[#1F5E3B] tabular-nums">
              {routeProgressPct}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-[#F6ECDC] overflow-hidden mb-5">
            <div
              style={{ width: `${routeProgressPct}%` }}
              className="h-full rounded-full bg-[#1F5E3B] transition-all duration-300"
            />
          </div>

          {data.deliveryStops.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#665E55]">No delivery stops scheduled for today yet.</p>
              <button
                type="button"
                onClick={onOpenAddOrder}
                className="mt-3 min-h-[44px] px-4 rounded-xl bg-[#F28C28] text-white text-sm font-semibold cursor-pointer"
              >
                Add Today&apos;s First Tiffin
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFE4D6]">
              {data.deliveryStops.map((stop) => (
                <li key={stop.id}>
                  <button
                    type="button"
                    onClick={() => onToggleDeliveryStop(stop.id)}
                    className={`w-full min-h-[64px] py-3.5 px-2 -mx-2 rounded-xl flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                      stop.delivered ? 'hover:bg-[#EAF4EE]/60' : 'hover:bg-[#FFF8EE]'
                    }`}
                  >
                    <span
                      className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        stop.delivered
                          ? 'bg-[#EAF4EE] text-[#1F5E3B]'
                          : 'bg-[#FFF8EE] text-[#665E55] border border-[#EAE0D2]'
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
                        <span
                          className={`text-sm sm:text-base font-semibold truncate ${
                            stop.delivered ? 'line-through text-[#665E55]' : 'text-[#2B2B2B]'
                          }`}
                        >
                          {stop.customerName}
                        </span>
                        <span className="text-xs font-medium text-[#665E55] tabular-nums whitespace-nowrap">
                          {stop.timeSlot}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#665E55]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F28C28]" />
                          {stop.addressLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#2B2B2B] tabular-nums">
                          {stop.itemSummary}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 hidden sm:inline-block ${
                        stop.delivered ? 'text-[#1F5E3B]' : 'text-[#F28C28]'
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
        <section className="card-surface p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#2B2B2B]">Upcoming Events</h2>
              <p className="text-xs sm:text-sm text-[#665E55] mt-0.5">
                Next 3 catering bookings
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="min-h-[44px] px-2 text-sm font-medium text-[#1F5E3B] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              All orders
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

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
                  <div key={event.id} className="py-4 first:pt-1 last:pb-1 flex items-start gap-3.5">
                    <ProductThumbnail
                      src={event.image}
                      alt={event.title}
                      className="w-14 h-14 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#2B2B2B] leading-snug">
                          {event.title}
                        </h3>
                        <span className="text-xs font-semibold text-[#2B2B2B] tabular-nums whitespace-nowrap">
                          {formatShortDate(event.date)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#665E55]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5" />
                          {event.guestCount} guests
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-[#2B2B2B]">
                          {formatINR(event.amount)}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${statusColor}`}>
                          {event.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCycleEventStatus(event.id)}
                          className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#FFF8EE] border border-[#EAE0D2] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Update status
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Weekly Revenue Bar Chart */}
      <RevenueChart
        weeklyData={data.weeklyRevenue}
        monthlyData={data.monthlyRevenue}
        sessionDelta={data.sessionRevenueDelta}
      />

      {/* AI Insights Card */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-9 h-9 rounded-xl bg-[#FEF3E6] text-[#F28C28] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[#2B2B2B]">AI Insights</h2>
            <p className="text-xs sm:text-sm text-[#665E55]">
              Daily suggestions based on your live orders, payments, and stock
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#EFE4D6]">
          {insights.map((item) => {
            const Icon =
              item.tone === 'alert'
                ? AlertTriangle
                : item.tone === 'good'
                  ? CheckCircle2
                  : Sparkles;
            const iconColor =
              item.tone === 'alert'
                ? 'text-[#C0392B]'
                : item.tone === 'good'
                  ? 'text-[#1F5E3B]'
                  : 'text-[#F28C28]';

            return (
              <div
                key={item.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B2B2B] leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[#665E55] mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.targetRoute)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] hover:bg-[#FEF3E6] text-xs sm:text-sm font-semibold text-[#2B2B2B] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  {item.actionLabel}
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
