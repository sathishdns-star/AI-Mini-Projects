import { useState } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Truck,
  ChefHat,
  Repeat,
  X,
} from 'lucide-react';
import { Order, OrderStatus, SubscriptionFrequency } from '../types';
import { PRODUCT_CATALOG } from '../data/sampleData';
import { formatINR, formatShortDate, getNextOrderStatus, TODAY_ISO } from '../utils/format';
import { ProductThumbnail } from '../components/ProductThumbnail';

type OrderFilterTab = 'today' | 'upcoming' | 'subscriptions' | 'completed';

interface OrdersScreenProps {
  orders: Order[];
  onOpenAddOrder: () => void;
  onCycleOrderStatus: (orderId: string) => void;
  onToggleSubscription: (orderId: string, freq?: SubscriptionFrequency) => void;
}

function getStatusVisual(status: OrderStatus) {
  switch (status) {
    case 'Delivered':
      return {
        icon: CheckCircle2,
        textClass: 'text-[#1F5E3B]',
        btnClass: 'bg-[#EAF4EE] text-[#1F5E3B] border-[#1F5E3B]/20 hover:bg-[#DCECE3]',
      };
    case 'Out for Delivery':
      return {
        icon: Truck,
        textClass: 'text-[#D97718]',
        btnClass: 'bg-[#FEF3E6] text-[#B85D00] border-[#F28C28]/30 hover:bg-[#FDE6CC]',
      };
    case 'Preparing':
      return {
        icon: ChefHat,
        textClass: 'text-[#B85D00]',
        btnClass: 'bg-[#FFF8EE] text-[#2B2B2B] border-[#EAE0D2] hover:bg-[#FEF3E6]',
      };
    default:
      return {
        icon: Clock,
        textClass: 'text-[#665E55]',
        btnClass: 'bg-white text-[#2B2B2B] border-[#EAE0D2] hover:bg-[#FFF8EE]',
      };
  }
}

export function OrdersScreen({
  orders,
  onOpenAddOrder,
  onCycleOrderStatus,
  onToggleSubscription,
}: OrdersScreenProps) {
  const [activeTab, setActiveTab] = useState<OrderFilterTab>('today');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = {
    today: orders.filter((o) => o.date === TODAY_ISO).length,
    upcoming: orders.filter((o) => o.date > TODAY_ISO && o.status !== 'Delivered').length,
    subscriptions: orders.filter((o) => o.isSubscription).length,
    completed: orders.filter((o) => o.status === 'Delivered').length,
  };

  const filteredOrders = orders.filter((order) => {
    const matchesTab =
      activeTab === 'today'
        ? order.date === TODAY_ISO
        : activeTab === 'upcoming'
          ? order.date > TODAY_ISO && order.status !== 'Delivered'
          : activeTab === 'subscriptions'
            ? order.isSubscription
            : order.status === 'Delivered';

    if (!matchesTab) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      order.customerName.toLowerCase().includes(q) ||
      order.productName.toLowerCase().includes(q) ||
      order.channel.toLowerCase().includes(q) ||
      (order.notes?.toLowerCase().includes(q) ?? false)
    );
  });

  const tabs: { id: OrderFilterTab; label: string; count: number }[] = [
    { id: 'today', label: 'Today', count: counts.today },
    { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { id: 'subscriptions', label: 'Subscriptions', count: counts.subscriptions },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  const getProductImage = (productId: string) =>
    PRODUCT_CATALOG.find((p) => p.id === productId)?.image ?? '/images/tiffin-thali.jpg';

  return (
    <div className="space-y-6">
      {/* Screen Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2B2B]">Orders &amp; Subscriptions</h1>
          <p className="text-sm text-[#665E55] mt-1">
            All WhatsApp, phone, and Instagram orders in one place. Tap any status to advance it.
          </p>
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

      {/* Filter Tabs + Search Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
          role="tablist"
          aria-label="Filter orders"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#1F5E3B] text-white'
                    : 'bg-[#FFF8EE] text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#F6ECDC]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-white/85' : 'text-[#665E55]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#665E55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer, item, or channel (WhatsApp, Phone, Instagram)..."
            aria-label="Search orders"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE]/50 text-sm text-[#2B2B2B] placeholder:text-[#665E55]/75 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="min-w-[36px] min-h-[36px] rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#665E55] hover:bg-[#F6ECDC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-base font-semibold text-[#2B2B2B]">No orders found here</p>
          <p className="text-sm text-[#665E55] mt-1 max-w-md mx-auto">
            {searchQuery
              ? `No orders matched "${searchQuery}". Try clearing your search or checking another tab.`
              : 'Add a new tiffin, catering, or pickle order to see it appear here right away.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white text-sm font-medium text-[#2B2B2B] hover:bg-[#FFF8EE] cursor-pointer"
              >
                Clear Search
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddOrder}
              className="min-h-[44px] px-5 rounded-xl bg-[#F28C28] hover:bg-[#D97718] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Order
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const visual = getStatusVisual(order.status);
            const StatusIcon = visual.icon;
            const nextStatus = getNextOrderStatus(order.status);

            return (
              <article
                key={order.id}
                className="card-surface p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <ProductThumbnail
                    src={getProductImage(order.productId)}
                    alt={order.productName}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h2 className="text-base font-semibold text-[#2B2B2B]">
                        {order.customerName}
                      </h2>
                      <span className="text-sm font-bold text-[#1F5E3B] tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>

                    <p className="text-sm text-[#2B2B2B] mt-0.5">
                      <span className="font-medium tabular-nums">{order.quantity}×</span>{' '}
                      {order.productName}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#665E55]">
                      <span className="font-medium text-[#2B2B2B] tabular-nums">
                        {formatShortDate(order.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>via {order.channel}</span>
                      {order.isSubscription && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#1F5E3B]">
                            <Repeat className="w-3.5 h-3.5" />
                            {order.subscriptionFrequency ?? 'Weekly'} plan
                          </span>
                        </>
                      )}
                      {order.notes && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate max-w-[260px]">{order.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions: Subscription toggle + One-tap Status Cycle */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#EFE4D6] shrink-0">
                  {order.category !== 'catering' && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSubscription(
                          order.id,
                          !order.isSubscription
                            ? 'Weekly'
                            : order.subscriptionFrequency === 'Weekly'
                              ? 'Monthly'
                              : undefined
                        )
                      }
                      className="min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-xs font-medium text-[#665E55] hover:text-[#2B2B2B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      title="Toggle Weekly / Monthly subscription"
                    >
                      <Repeat className="w-3.5 h-3.5 text-[#1F5E3B]" />
                      {!order.isSubscription
                        ? 'Make Recurring'
                        : order.subscriptionFrequency === 'Weekly'
                          ? 'Weekly → Monthly'
                          : 'Turn Off Plan'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onCycleOrderStatus(order.id)}
                    title={`Tap to change status to ${nextStatus}`}
                    className={`flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${visual.btnClass}`}
                  >
                    <StatusIcon className="w-4 h-4 shrink-0" />
                    <span>{order.status}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
