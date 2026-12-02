import { useState } from 'react';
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
} from 'lucide-react';
import { Customer, PaymentStatus } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

type CustomerFilter = 'all' | 'Overdue' | 'Due' | 'Paid';

interface CustomersScreenProps {
  customers: Customer[];
  onMarkAsPaid: (customerId: string) => void;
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
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2B2B]">Customers &amp; Payments</h1>
          <p className="text-sm text-[#665E55] mt-1">
            Track tiffin plans, spot overdue accounts, and settle payments with one tap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <div>
            <span className="text-[#665E55]">Total pending: </span>
            <span className="font-bold text-[#2B2B2B] tabular-nums">{formatINR(totalPending)}</span>
          </div>
          {overdueTotal > 0 && (
            <div>
              <span className="text-[#665E55]">Overdue: </span>
              <span className="font-bold text-[#C0392B] tabular-nums">{formatINR(overdueTotal)}</span>
            </div>
          )}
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
                className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#1F5E3B] text-white'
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

      {/* Customer Cards Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-base font-semibold text-[#2B2B2B]">No matching customers</p>
          <p className="text-sm text-[#665E55] mt-1">
            Try switching the payment filter or clearing your search text.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-sm font-medium text-[#2B2B2B] cursor-pointer"
          >
            Show All Customers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCustomers.map((customer) => {
            const badge = getPaymentBadge(customer.paymentStatus);
            const StatusIcon = badge.icon;
            const isExpanded = Boolean(expandedIds[customer.id]);

            return (
              <article key={customer.id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  {/* Top Row: Name + Payment Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[#2B2B2B] leading-snug">
                        {customer.name}
                      </h2>
                      <p className="text-xs font-medium text-[#1F5E3B] mt-0.5">
                        {customer.planType}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`inline-flex items-center gap-1 text-sm font-semibold ${badge.colorClass}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span>{customer.paymentStatus}</span>
                      </div>
                      <div className="text-base font-bold text-[#2B2B2B] tabular-nums mt-0.5">
                        {customer.amountDue > 0 ? formatINR(customer.amountDue) : 'Settled'}
                      </div>
                    </div>
                  </div>

                  {/* Contact Details */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#665E55]">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#F28C28]" />
                      {customer.phone}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F28C28]" />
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
                    className="min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-medium text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#FFF8EE] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
                      className="min-h-[44px] px-4 rounded-xl bg-[#F28C28] hover:bg-[#D97718] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark as Paid
                    </button>
                  ) : (
                    <span className="text-xs text-[#665E55] tabular-nums">
                      Last paid {formatShortDate(customer.lastPaidDate)}
                    </span>
                  )}
                </div>

                {/* Collapsible Payment History */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-[#EFE4D6] space-y-2">
                    <div className="text-xs font-semibold text-[#665E55]">Recent Payments</div>
                    <ul className="divide-y divide-[#F3EAE0]">
                      {customer.paymentHistory.map((record) => (
                        <li
                          key={record.id}
                          className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#2B2B2B] truncate">
                              {record.note}
                            </div>
                            <div className="text-xs text-[#665E55] tabular-nums">
                              {formatShortDate(record.date)} · {record.method}
                            </div>
                          </div>
                          <span className="font-semibold text-[#1F5E3B] tabular-nums whitespace-nowrap">
                            {formatINR(record.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
