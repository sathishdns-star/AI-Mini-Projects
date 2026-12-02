import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Smartphone,
  Landmark,
  Banknote,
  Wallet,
} from 'lucide-react';
import { Customer, PaymentRecord, PaymentStatus } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

type CustomerFilter = 'all' | 'Overdue' | 'Due' | 'Paid';

interface CustomersScreenProps {
  customers: Customer[];
  onMarkAsPaid: (customerId: string) => void;
}

const AVATAR_TONES = [
  'from-[#1F5E3B] to-[#2E8254] text-white',
  'from-[#F28C28] to-[#D97718] text-white',
  'from-[#8C4A27] to-[#B0633A] text-white',
  'from-[#2D5A52] to-[#3E7B70] text-white',
];

function getInitials(name: string): string {
  const parts = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function getPaymentBadge(status: PaymentStatus) {
  switch (status) {
    case 'Paid':
      return { icon: CheckCircle2, colorClass: 'text-[#1F5E3B]' };
    case 'Due':
      return { icon: Clock, colorClass: 'text-[#B85D00]' };
    case 'Overdue':
      return { icon: AlertCircle, colorClass: 'text-[#C0392B]' };
  }
}

function getMethodIcon(method: PaymentRecord['method']) {
  if (method === 'UPI') return Smartphone;
  if (method === 'Bank Transfer') return Landmark;
  return Banknote;
}

export function CustomersScreen({ customers, onMarkAsPaid }: CustomersScreenProps) {
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const overdueCustomers = customers.filter((c) => c.paymentStatus === 'Overdue');
  const dueCustomers = customers.filter((c) => c.paymentStatus === 'Due');
  const paidCustomers = customers.filter((c) => c.paymentStatus === 'Paid');

  const overdueTotal = overdueCustomers.reduce((s, c) => s + c.amountDue, 0);
  const dueTotal = dueCustomers.reduce((s, c) => s + c.amountDue, 0);
  const totalPending = overdueTotal + dueTotal;
  const collectedLatestCycle = customers.reduce(
    (s, c) => s + (c.paymentHistory[0]?.amount ?? 0),
    0
  );
  const collectionPct =
    collectedLatestCycle + totalPending > 0
      ? Math.round((collectedLatestCycle / (collectedLatestCycle + totalPending)) * 100)
      : 100;

  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - collectionPct / 100);

  const filteredCustomers = customers.filter((customer) => {
    if (filter !== 'all' && customer.paymentStatus !== filter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      customer.name.toLowerCase().includes(q) ||
      customer.phone.toLowerCase().includes(q) ||
      customer.area.toLowerCase().includes(q) ||
      customer.planType.toLowerCase().includes(q)
    );
  });

  const toggleHistory = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filterOptions: { id: CustomerFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: customers.length },
    { id: 'Overdue', label: 'Overdue', count: overdueCustomers.length },
    { id: 'Due', label: 'Due', count: dueCustomers.length },
    { id: 'Paid', label: 'Paid', count: paidCustomers.length },
  ];

  return (
    <div className="space-y-6">
      {/* Signature Deep Leaf & Warm Gold Ledger Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#16422A] via-[#1F5E3B] to-[#266E46] text-white p-5 sm:p-7 shadow-[0_12px_34px_rgba(31,94,59,0.2)]">
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#F28C28]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-12 w-56 h-56 rounded-full bg-white/8 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F9B462]">
              <Wallet className="w-4 h-4" />
              <span>Customer Ledger &amp; Subscriptions</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Customers &amp; Payments
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-lg">
              Mark pending accounts as paid in one tap—totals and your dashboard revenue chart update immediately.
            </p>
          </div>

          <div className="glass-dark rounded-2xl p-4 sm:p-5 flex items-center gap-5 shrink-0">
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,248,238,0.18)"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="#F28C28"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute text-sm font-bold text-white tabular-nums">
                {collectionPct}%
              </span>
            </div>

            <div className="space-y-1.5 text-sm tabular-nums">
              <div>
                <div className="text-xs text-white/75">Pending Balance</div>
                <div className="text-xl font-bold text-white">{formatINR(totalPending)}</div>
              </div>
              <div className="text-xs text-[#FCE6CC]">
                {overdueCustomers.length > 0
                  ? `${overdueCustomers.length} overdue (${formatINR(overdueTotal)})`
                  : 'Zero overdue accounts'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
          role="tablist"
          aria-label="Filter customers by payment status"
        >
          {filterOptions.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.id)}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#1F5E3B] to-[#28784C] text-white shadow-xs'
                    : 'bg-[#FFF8EE] text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#F6ECDC]'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-white/85' : 'text-[#665E55]'
                  }`}
                >
                  {opt.count}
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
            placeholder="Search by customer name, phone, area, or plan..."
            aria-label="Search customers"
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

      {/* Customer Cards Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-base font-bold text-[#2B2B2B]">No matching customers</p>
          <p className="text-sm text-[#665E55] mt-1">
            Try switching the payment filter or clearing your search text.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-sm font-semibold text-[#2B2B2B] cursor-pointer"
          >
            Show All Customers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCustomers.map((customer, index) => {
            const badge = getPaymentBadge(customer.paymentStatus);
            const StatusIcon = badge.icon;
            const isExpanded = Boolean(expandedIds[customer.id]);
            const avatarTone = AVATAR_TONES[index % AVATAR_TONES.length];

            return (
              <article
                key={customer.id}
                className={`card-interactive p-5 flex flex-col justify-between ${
                  customer.paymentStatus === 'Overdue' ? 'bg-gradient-to-b from-[#FFFDFD] to-[#FCECEB]/30' : ''
                }`}
              >
                <div>
                  {/* Top Row: Avatar + Name + Payment Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${avatarTone} font-heading font-bold text-sm flex items-center justify-center shrink-0 shadow-xs`}
                        aria-hidden="true"
                      >
                        {getInitials(customer.name)}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[#2B2B2B] leading-snug truncate">
                          {customer.name}
                        </h2>
                        <p className="text-xs font-semibold text-[#1F5E3B] mt-0.5">
                          {customer.planType}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`inline-flex items-center gap-1 text-xs sm:text-sm font-semibold ${badge.colorClass}`}
                      >
                        <StatusIcon className="w-4 h-4" />
                        <span>{customer.paymentStatus}</span>
                      </div>
                      <div className="text-lg font-bold text-[#2B2B2B] tabular-nums mt-0.5">
                        {customer.amountDue > 0 ? formatINR(customer.amountDue) : 'Settled'}
                      </div>
                    </div>
                  </div>

                  {/* Contact Details */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#665E55]">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#F28C28]" />
                      {customer.phone}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1F5E3B]" />
                      {customer.area}
                    </span>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="mt-4 pt-4 border-t border-[#EFE4D6] flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleHistory(customer.id)}
                    aria-expanded={isExpanded}
                    className="min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-semibold text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#FFF8EE] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Payment history ({customer.paymentHistory.length})</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {customer.paymentStatus !== 'Paid' ? (
                    <button
                      type="button"
                      onClick={() => onMarkAsPaid(customer.id)}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#F28C28] to-[#E07A18] hover:from-[#DF7B19] hover:to-[#CC6A10] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-[0_6px_16px_rgba(242,140,40,0.28)] transition-all cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark as Paid
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-[#1F5E3B] tabular-nums">
                      Paid on {formatShortDate(customer.lastPaidDate)}
                    </span>
                  )}
                </div>

                {/* Animated Payment History Drawer */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="mt-3 pt-3 border-t border-[#EFE4D6] space-y-2"
                    >
                      <div className="text-xs font-semibold text-[#665E55]">Recent Payments</div>
                      <ul className="divide-y divide-[#F3EAE0]">
                        {customer.paymentHistory.map((record) => {
                          const MethodIcon = getMethodIcon(record.method);
                          return (
                            <li
                              key={record.id}
                              className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-lg bg-[#FFF8EE] border border-[#EAE0D2] flex items-center justify-center text-[#1F5E3B] shrink-0">
                                  <MethodIcon className="w-3.5 h-3.5" />
                                </span>
                                <div className="min-w-0">
                                  <div className="font-medium text-[#2B2B2B] truncate">
                                    {record.note}
                                  </div>
                                  <div className="text-xs text-[#665E55] tabular-nums">
                                    {formatShortDate(record.date)} · {record.method}
                                  </div>
                                </div>
                              </div>
                              <span className="font-bold text-[#1F5E3B] tabular-nums whitespace-nowrap">
                                {formatINR(record.amount)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
