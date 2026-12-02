import { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Package,
  RotateCcw,
} from 'lucide-react';
import {
  AppData,
  Order,
  RouteId,
  SubscriptionFrequency,
  ToastMessage,
} from './types';
import { createInitialData, PRODUCT_CATALOG } from './data/sampleData';
import {
  formatINR,
  formatQuantity,
  getNextOrderStatus,
  TODAY_ISO,
} from './utils/format';
import { DashboardScreen } from './screens/DashboardScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { CustomersScreen } from './screens/CustomersScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { AddOrderModal, NewOrderInput } from './components/AddOrderModal';
import { ToastStack } from './components/Toast';

const STORAGE_KEY = 'sunrise_tiffin_aios_v1';

const ROUTE_PATHS: Record<RouteId, string> = {
  dashboard: '/',
  orders: '/orders',
  customers: '/customers',
  inventory: '/inventory',
};

function getRouteFromPath(pathname: string): RouteId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/orders') return 'orders';
  if (clean === '/customers') return 'customers';
  if (clean === '/inventory') return 'inventory';
  return 'dashboard';
}

function loadSavedData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (
      Array.isArray(parsed.orders) &&
      Array.isArray(parsed.customers) &&
      Array.isArray(parsed.deliveryStops) &&
      Array.isArray(parsed.events) &&
      Array.isArray(parsed.inventory) &&
      Array.isArray(parsed.weeklyRevenue) &&
      Array.isArray(parsed.monthlyRevenue)
    ) {
      return {
        ...createInitialData(),
        ...parsed,
        sessionRevenueDelta:
          typeof parsed.sessionRevenueDelta === 'number' ? parsed.sessionRevenueDelta : 0,
      };
    }
    return createInitialData();
  } catch {
    return createInitialData();
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteId>(() =>
    typeof window !== 'undefined' ? getRouteFromPath(window.location.pathname) : 'dashboard'
  );
  const [data, setData] = useState<AppData>(() =>
    typeof window !== 'undefined' ? loadSavedData() : createInitialData()
  );
  const [isAddOrderOpen, setIsAddOrderOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [data]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: RouteId) => {
    setRoute(nextRoute);
    const targetPath = ROUTE_PATHS[nextRoute];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: nextRoute }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // --- Live Interactive Handlers ---

  const handleToggleDeliveryStop = useCallback(
    (stopId: string) => {
      const targetStop = data.deliveryStops.find((s) => s.id === stopId);
      if (!targetStop) return;
      const nextDelivered = !targetStop.delivered;

      setData((prev) => {
        const linkedOrder = prev.orders.find((o) => o.id === targetStop.orderId);
        const revenueAdjustment =
          linkedOrder && nextDelivered && linkedOrder.status !== 'Delivered'
            ? linkedOrder.totalAmount
            : linkedOrder && !nextDelivered && linkedOrder.status === 'Delivered'
              ? -linkedOrder.totalAmount
              : 0;

        return {
          ...prev,
          deliveryStops: prev.deliveryStops.map((s) =>
            s.id === stopId ? { ...s, delivered: nextDelivered } : s
          ),
          orders: prev.orders.map((o) =>
            o.id === targetStop.orderId
              ? { ...o, status: nextDelivered ? 'Delivered' : 'Out for Delivery' }
              : o
          ),
          sessionRevenueDelta: Math.max(0, prev.sessionRevenueDelta + revenueAdjustment),
        };
      });

      showToast(
        nextDelivered
          ? `Delivered ${targetStop.tiffinCount} tiffins to ${targetStop.customerName}`
          : `Marked ${targetStop.customerName}'s stop as pending`,
        nextDelivered ? 'success' : 'info'
      );
    },
    [data.deliveryStops, showToast]
  );

  const handleCycleEventStatus = useCallback(
    (eventId: string) => {
      const flow: Array<'Pending Deposit' | 'Confirmed' | 'Prep Started'> = [
        'Pending Deposit',
        'Confirmed',
        'Prep Started',
      ];
      const current = data.events.find((e) => e.id === eventId);
      if (!current) return;
      const nextStatus = flow[(flow.indexOf(current.status) + 1) % flow.length];

      setData((prev) => ({
        ...prev,
        events: prev.events.map((e) =>
          e.id === eventId ? { ...e, status: nextStatus } : e
        ),
      }));

      showToast(`${current.title} updated to "${nextStatus}"`);
    },
    [data.events, showToast]
  );

  const handleAddOrder = useCallback(
    (input: NewOrderInput) => {
      const product =
        PRODUCT_CATALOG.find((p) => p.id === input.productId) ?? PRODUCT_CATALOG[0];
      const totalAmount = product.unitPrice * input.quantity;
      const orderId = `ord-${Date.now()}`;
      const stopId =
        input.date === TODAY_ISO && product.category === 'tiffin'
          ? `stop-${Date.now()}`
          : undefined;

      const newOrder: Order = {
        id: orderId,
        customerId: input.customerId,
        customerName: input.customerName,
        productId: product.id,
        productName: product.name,
        category: product.category,
        quantity: input.quantity,
        unitPrice: product.unitPrice,
        totalAmount,
        date: input.date,
        status: input.status,
        channel: input.channel,
        isSubscription: input.isSubscription,
        subscriptionFrequency: input.isSubscription ? input.subscriptionFrequency : undefined,
        notes: input.notes,
        deliveryStopId: stopId,
      };

      setData((prev) => {
        const nextDeliveryStops = stopId
          ? [
              ...prev.deliveryStops,
              {
                id: stopId,
                orderId,
                customerName: input.customerName,
                addressLabel:
                  prev.customers.find((c) => c.id === input.customerId)?.area ??
                  'Bengaluru Local Delivery',
                timeSlot: '1:05 PM',
                tiffinCount: input.quantity,
                itemSummary: `${input.quantity}× ${product.name}`,
                delivered: input.status === 'Delivered',
              },
            ]
          : prev.deliveryStops;

        const nextEvents =
          product.category === 'catering'
            ? [
                ...prev.events,
                {
                  id: `evt-${Date.now()}`,
                  title: `${input.customerName} Catering`,
                  clientName: input.customerName,
                  date: input.date,
                  guestCount: input.quantity,
                  packageName: product.name,
                  status: input.status === 'Preparing' ? ('Prep Started' as const) : ('Confirmed' as const),
                  amount: totalAmount,
                  image: product.image,
                },
              ]
            : prev.events;

        const addedRevenue =
          input.status === 'Delivered' || input.date === TODAY_ISO ? totalAmount : 0;

        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          deliveryStops: nextDeliveryStops,
          events: nextEvents,
          sessionRevenueDelta: prev.sessionRevenueDelta + addedRevenue,
        };
      });

      showToast(
        `Saved order for ${input.customerName} (${formatINR(totalAmount)})`
      );
    },
    [showToast]
  );

  const handleCycleOrderStatus = useCallback(
    (orderId: string) => {
      const target = data.orders.find((o) => o.id === orderId);
      if (!target) return;
      const nextStatus = getNextOrderStatus(target.status);

      setData((prev) => {
        const revenueAdjustment =
          nextStatus === 'Delivered' && target.status !== 'Delivered'
            ? target.totalAmount
            : target.status === 'Delivered' && nextStatus !== 'Delivered'
              ? -target.totalAmount
              : 0;

        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, status: nextStatus } : o
          ),
          deliveryStops: prev.deliveryStops.map((s) =>
            s.orderId === orderId ? { ...s, delivered: nextStatus === 'Delivered' } : s
          ),
          sessionRevenueDelta: Math.max(0, prev.sessionRevenueDelta + revenueAdjustment),
        };
      });

      showToast(`${target.customerName}'s order is now "${nextStatus}"`);
    },
    [data.orders, showToast]
  );

  const handleToggleSubscription = useCallback(
    (orderId: string, freq?: SubscriptionFrequency) => {
      const target = data.orders.find((o) => o.id === orderId);
      if (!target) return;

      setData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                isSubscription: Boolean(freq),
                subscriptionFrequency: freq,
              }
            : o
        ),
      }));

      showToast(
        freq
          ? `${target.customerName} set to ${freq} subscription`
          : `Turned off recurring plan for ${target.customerName}`,
        'info'
      );
    },
    [data.orders, showToast]
  );

  const handleMarkAsPaid = useCallback(
    (customerId: string) => {
      const customer = data.customers.find((c) => c.id === customerId);
      if (!customer || customer.paymentStatus === 'Paid') return;
      const paidAmount = customer.amountDue;

      setData((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId
            ? {
                ...c,
                paymentStatus: 'Paid',
                amountDue: 0,
                lastPaidDate: TODAY_ISO,
                paymentHistory: [
                  {
                    id: `pay-${Date.now()}`,
                    date: TODAY_ISO,
                    amount: paidAmount,
                    method: 'UPI',
                    note: `${c.planType} — Settled today`,
                  },
                  ...c.paymentHistory,
                ],
              }
            : c
        ),
        sessionRevenueDelta: prev.sessionRevenueDelta + paidAmount,
      }));

      showToast(`Recorded ${formatINR(paidAmount)} payment from ${customer.name}`);
    },
    [data.customers, showToast]
  );

  const handleAdjustInventory = useCallback(
    (itemId: string, delta: number) => {
      const target = data.inventory.find((i) => i.id === itemId);
      if (!target) return;
      const nextQty = Math.max(0, Math.round((target.quantity + delta) * 10) / 10);

      setData((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === itemId
            ? {
                ...i,
                quantity: nextQty,
                reordered: nextQty > i.reorderLevel ? false : i.reordered,
              }
            : i
        ),
      }));

      showToast(
        `${target.name}: now ${formatQuantity(nextQty)} ${target.unit}`,
        nextQty <= target.reorderLevel ? 'alert' : 'info'
      );
    },
    [data.inventory, showToast]
  );

  const handleToggleReordered = useCallback(
    (itemId: string) => {
      const target = data.inventory.find((i) => i.id === itemId);
      if (!target) return;

      setData((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === itemId ? { ...i, reordered: true } : i
        ),
      }));

      showToast(`Marked ${target.name} as reordered from ${target.supplier}`);
    },
    [data.inventory, showToast]
  );

  const handleRestockItem = useCallback(
    (itemId: string) => {
      const target = data.inventory.find((i) => i.id === itemId);
      if (!target) return;
      const restockedQty = Math.max(target.quantity + target.reorderLevel, target.reorderLevel * 2);

      setData((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === itemId ? { ...i, quantity: restockedQty, reordered: false } : i
        ),
      }));

      showToast(
        `Restocked ${target.name} to ${formatQuantity(restockedQty)} ${target.unit}`
      );
    },
    [data.inventory, showToast]
  );

  const handleResetDemoData = useCallback(() => {
    const fresh = createInitialData();
    setData(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Demo data reset to fresh morning state', 'info');
  }, [showToast]);

  // Nav counts for subtle numeric metadata in desktop sidebar
  const pendingPaymentsCount = data.customers.filter(
    (c) => c.paymentStatus !== 'Paid'
  ).length;
  const lowStockCount = data.inventory.filter(
    (i) => i.quantity <= i.reorderLevel
  ).length;
  const todayOrdersCount = data.orders.filter((o) => o.date === TODAY_ISO).length;

  const navItems: {
    id: RouteId;
    label: string;
    mobileLabel: string;
    icon: typeof LayoutDashboard;
    count?: number;
    isAlert?: boolean;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      mobileLabel: 'Home',
      icon: LayoutDashboard,
    },
    {
      id: 'orders',
      label: 'Orders & Plans',
      mobileLabel: 'Orders',
      icon: ClipboardList,
      count: todayOrdersCount,
    },
    {
      id: 'customers',
      label: 'Customers & Pay',
      mobileLabel: 'Customers',
      icon: Users,
      count: pendingPaymentsCount > 0 ? pendingPaymentsCount : undefined,
      isAlert: pendingPaymentsCount > 0,
    },
    {
      id: 'inventory',
      label: 'Inventory',
      mobileLabel: 'Inventory',
      icon: Package,
      count: lowStockCount > 0 ? lowStockCount : undefined,
      isAlert: lowStockCount > 0,
    },
  ];

  return (
    <div className="min-h-screen text-[#2B2B2B] flex">
      {/* Desktop Glass Side Navigation */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 glass-panel border-r border-[#EAE0D2] z-30 shadow-[2px_0_24px_rgba(43,43,43,0.03)]">
        <div className="px-5 py-6 border-b border-[#EFE4D6]">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-3 text-left w-full group cursor-pointer"
          >
            <div className="p-1 rounded-2xl bg-[#FFF8EE] border border-[#EAE0D2] shadow-xs group-hover:border-[#F28C28]/60 transition-colors shrink-0">
              <img
                src="/images/logo.svg"
                alt="Satz Tiffin Co."
                className="w-10 h-10 rounded-xl"
              />
            </div>
            <div className="min-w-0">
              <div className="font-heading text-base font-bold text-[#1F5E3B] leading-tight truncate">
                Satz Tiffin Co.
              </div>
              <div className="text-xs text-[#665E55] mt-0.5 truncate">
                Home-cooked, on time.
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between gap-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-white' : 'text-[#2B2B2B] hover:bg-[#FFF8EE]/90'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#1F5E3B] to-[#28784C] shadow-[0_6px_16px_rgba(31,94,59,0.22)]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active ? 'text-[#F9B462]' : 'text-[#665E55]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      active
                        ? 'text-white/90'
                        : item.isAlert
                          ? 'text-[#C0392B]'
                          : 'text-[#665E55]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Sidebar Footer with Reset Demo Data */}
        <div className="p-4 border-t border-[#EFE4D6] space-y-2.5 bg-gradient-to-t from-[#FFF8EE]/60 to-transparent">
          <button
            type="button"
            onClick={handleResetDemoData}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FEF3E6] hover:border-[#F28C28]/50 text-xs font-semibold text-[#2B2B2B] inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#F28C28]" />
            Reset Demo Data
          </button>
          <p className="text-[11px] text-[#665E55] text-center">
            Satz Kitchen · Local Demo Mode
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-28 md:pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {route === 'dashboard' && (
                <DashboardScreen
                  data={data}
                  onNavigate={navigate}
                  onToggleDeliveryStop={handleToggleDeliveryStop}
                  onCycleEventStatus={handleCycleEventStatus}
                  onOpenAddOrder={() => setIsAddOrderOpen(true)}
                />
              )}

              {route === 'orders' && (
                <OrdersScreen
                  orders={data.orders}
                  onOpenAddOrder={() => setIsAddOrderOpen(true)}
                  onCycleOrderStatus={handleCycleOrderStatus}
                  onToggleSubscription={handleToggleSubscription}
                />
              )}

              {route === 'customers' && (
                <CustomersScreen
                  customers={data.customers}
                  onMarkAsPaid={handleMarkAsPaid}
                />
              )}

              {route === 'inventory' && (
                <InventoryScreen
                  items={data.inventory}
                  onAdjustQuantity={handleAdjustInventory}
                  onToggleReordered={handleToggleReordered}
                  onRestockItem={handleRestockItem}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Compact Footer (especially handy on mobile for Reset Demo Data) */}
          <footer className="mt-10 pt-5 border-t border-[#EAE0D2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#665E55]">
            <span>Satz Tiffin Co. · Home-cooked, on time.</span>
            <button
              type="button"
              onClick={handleResetDemoData}
              className="md:hidden min-h-[44px] px-4 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FEF3E6] text-xs font-semibold text-[#2B2B2B] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#F28C28]" />
              Reset Demo Data
            </button>
          </footer>
        </main>
      </div>

      {/* Mobile Glass Bottom Navigation Bar (4 screens, large 44px+ touch targets) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-[#EAE0D2] shadow-[0_-4px_20px_rgba(43,43,43,0.08)]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#1F5E3B]' : 'text-[#665E55]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#F28C28]"
                  />
                )}
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    active ? 'text-[#F28C28] scale-105' : 'text-[#665E55]'
                  }`}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    active ? 'font-bold text-[#1F5E3B]' : 'font-medium'
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add Order Modal */}
      <AddOrderModal
        isOpen={isAddOrderOpen}
        customers={data.customers}
        onClose={() => setIsAddOrderOpen(false)}
        onSubmit={handleAddOrder}
      />

      {/* Friendly Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
