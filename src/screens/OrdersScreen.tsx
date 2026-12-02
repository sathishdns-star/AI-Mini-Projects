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
  MessageCircle,
  Phone,
  Instagram,
  SlidersHorizontal,
} from 'lucide-react';
import { Order, OrderChannel, OrderStatus, ProductCategory, SubscriptionFrequency } from '../types';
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

const ORDER_STEPS: OrderStatus[] = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

function getStatusVisual(status: OrderStatus) {
  switch (status) {
    case 'Delivered':
      return {
        icon: CheckCircle2,
        btnClass:
          'bg-gradient-to-r from-[#1F5E3B] to-[#28784C] text-white border-[#1F5E3B] hover:from-[#17472C] hover:to-[#1F5E3B] shadow-xs',
      };
    case 'Out for Delivery':
      return {
        icon: Truck,
        btnClass:
          'bg-gradient-to-r from-[#F28C28] to-[#E27A16] text-white border-[#F28C28] hover:from-[#DF7B19] hover:to-[#CC6A10] shadow-xs',
      };
    case 'Preparing':
      return {
        icon: ChefHat,
        btnClass:
          'bg-[#FEF3E6] text-[#B85D00] border-[#F28C28]/40 hover:bg-[#FDE4C8]',
      };
    default:
      return {
        icon: Clock,
        btnClass:
          'bg-white text-[#2B2B2B] border-[#EAE0D2] hover:bg-[#FFF8EE]',
      };
  }
}

function getChannelIcon(channel: OrderChannel) {
  if (channel === 'WhatsApp') return MessageCircle;
  if (channel === 'Phone Call') return Phone;
  return Instagram;
}

const MENU_CATEGORY_CARDS: {
  category: ProductCategory;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    category: 'tiffin',
    title: 'Daily & Executive Tiffins',
    subtitle: 'Weekly & monthly lunch plans',
    image: '/images/executive-thali.jpg',
  },
  {
    category: 'catering',
    title: 'Party & Event Catering',
    subtitle: 'Office lunches & family spreads',
    image: '/images/event-catering.jpg',
  },
  {
    category: 'snacks',
    title: 'Homemade Pickles & Snacks',
    subtitle: 'Small-batch jars & mathri',
    image: '/images/pickles-snacks.jpg',
  },
];

export function OrdersScreen({
  orders,
  onOpenAddOrder,
  onCycleOrderStatus,
  onToggleSubscription,
}: OrdersScreenProps) {
  const [activeTab, setActiveTab] = useState<OrderFilterTab>('today');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const todayOrders = orders.filter((o) => o.date === TODAY_ISO);
  const todayOrderValue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);

  const counts = {
    today: todayOrders.length,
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
    if (categoryFilter !== 'all' && order.category !== categoryFilter) return false;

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
      {/* Editorial Dispatch Banner */}
      <header className="relative overflow-hidden rounded-3xl border border-[#EAE0D2] shadow-[0_10px_32px_rgba(43,43,43,0.1)] bg-[#2B2B2B]">
        {!bannerImgFailed && (
          <img
            src="/images/delivery-dabbas.jpg"
            alt="Stacked stainless steel tiffin dabbas ready for lunch dispatch"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1E2B22]/94 via-[#24362B]/84 to-[#2B2118]/65"
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-[#F9B462]">
              WhatsApp · Phone · Instagram Dispatch
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Orders &amp; Subscriptions
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-white/90 tabular-nums">
              <span>
                <strong className="text-white">{counts.today}</strong> orders today
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-white">{counts.subscriptions}</strong> active plans
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Today&apos;s book: <strong className="text-[#F9B462]">{formatINR(todayOrderValue)}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddOrder}
            className="min-h-[48px] px-6 rounded-xl bg-gradient-to-r from-[#F28C28] to-[#E07A18] hover:from-[#FA9A38] hover:to-[#E9811C] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(242,140,40,0.35)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Add Order
          </button>
        </div>
      </header>

      {/* Visual Interactive Menu Line Filter Cards */}
      <section aria-label="Filter by product line" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {MENU_CATEGORY_CARDS.map((card) => {
          const active = categoryFilter === card.category;
          const catCount = orders.filter((o) => o.category === card.category).length;
          return (
            <button
              key={card.category}
              type="button"
              onClick={() =>
                setCategoryFilter((prev) => (prev === card.category ? 'all' : card.category))
              }
              className={`relative overflow-hidden rounded-2xl border p-3.5 flex items-center gap-3.5 text-left transition-all duration-150 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#FEF3E6] to-white border-[#F28C28] ring-1 ring-[#F28C28] shadow-sm'
                  : 'card-interactive'
              }`}
            >
              <ProductThumbnail
                src={card.image}
                alt={card.title}
                className="w-15 h-15 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#2B2B2B] truncate">{card.title}</div>
                <div className="text-xs text-[#665E55] truncate mt-0.5">{card.subtitle}</div>
                <div className="text-xs font-semibold text-[#1F5E3B] mt-1 tabular-nums">
                  {catCount} {catCount === 1 ? 'order' : 'orders'}
                  {active ? ' · Filtered' : ''}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filter Tabs + Search Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
                  className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#1F5E3B] to-[#28784C] text-white shadow-xs'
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

          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className="min-h-[40px] px-3 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] hover:bg-[#FEF3E6] text-xs font-semibold text-[#2B2B2B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F28C28]" />
              Show all categories
            </button>
          )}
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
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE]/60 text-sm text-[#2B2B2B] placeholder:text-[#665E55]/75 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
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
          <p className="text-base font-bold text-[#2B2B2B]">No orders found here</p>
          <p className="text-sm text-[#665E55] mt-1 max-w-md mx-auto">
            {searchQuery || categoryFilter !== 'all'
              ? 'Try clearing your search or category filter to see more orders.'
              : 'Add a new tiffin, catering, or pickle order to see it appear here right away.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {(searchQuery || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                }}
                className="min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white text-sm font-semibold text-[#2B2B2B] hover:bg-[#FFF8EE] cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddOrder}
              className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#F28C28] to-[#E07A18] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Order
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredOrders.map((order) => {
            const visual = getStatusVisual(order.status);
            const StatusIcon = visual.icon;
            const ChannelIcon = getChannelIcon(order.channel);
            const nextStatus = getNextOrderStatus(order.status);
            const stepIndex = ORDER_STEPS.indexOf(order.status);

            return (
              <article
                key={order.id}
                className="card-interactive p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <ProductThumbnail
                    src={getProductImage(order.productId)}
                    alt={order.productName}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shadow-xs"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <h2 className="text-base font-bold text-[#2B2B2B] truncate">
                        {order.customerName}
                      </h2>
                      <span className="text-base font-bold text-[#1F5E3B] tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>

                    <p className="text-sm text-[#2B2B2B] mt-0.5">
                      <span className="font-semibold tabular-nums">{order.quantity}×</span>{' '}
                      {order.productName}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#665E55]">
                      <span className="font-semibold text-[#2B2B2B] tabular-nums">
                        {formatShortDate(order.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <ChannelIcon className="w-3.5 h-3.5 text-[#F28C28]" />
                        {order.channel}
                      </span>
                      {order.isSubscription && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#1F5E3B]">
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

                    {/* Subtle 4-step fulfillment progress bar */}
                    <div
                      className="mt-3 grid grid-cols-4 gap-1.5 max-w-xs"
                      aria-label={`Order progress: ${order.status}`}
                    >
                      {ORDER_STEPS.map((st, idx) => (
                        <div
                          key={st}
                          className={`h-1.5 rounded-full transition-colors duration-200 ${
                            idx <= stepIndex
                              ? order.status === 'Delivered'
                                ? 'bg-[#1F5E3B]'
                                : 'bg-[#F28C28]'
                              : 'bg-[#EFE4D6]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions: Subscription toggle + One-tap Status Cycle */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#EFE4D6] shrink-0">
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
                      className="min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-xs font-semibold text-[#665E55] hover:text-[#2B2B2B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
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
