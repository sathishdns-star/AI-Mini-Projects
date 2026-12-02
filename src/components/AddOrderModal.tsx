import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Plus, Repeat, Calendar, MessageSquare, Check } from 'lucide-react';
import {
  Customer,
  OrderChannel,
  OrderStatus,
  SubscriptionFrequency,
} from '../types';
import { PRODUCT_CATALOG } from '../data/sampleData';
import { formatINR, TODAY_ISO } from '../utils/format';
import { ProductThumbnail } from './ProductThumbnail';

export interface NewOrderInput {
  customerName: string;
  customerId?: string;
  productId: string;
  quantity: number;
  date: string;
  status: OrderStatus;
  channel: OrderChannel;
  isSubscription: boolean;
  subscriptionFrequency?: SubscriptionFrequency;
  notes?: string;
}

interface AddOrderModalProps {
  isOpen: boolean;
  customers: Customer[];
  onClose: () => void;
  onSubmit: (order: NewOrderInput) => void;
}

const CHANNELS: OrderChannel[] = ['WhatsApp', 'Phone Call', 'Instagram'];
const STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

export function AddOrderModal({ isOpen, customers, onClose, onSubmit }: AddOrderModalProps) {
  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('existing');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id ?? '');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [productId, setProductId] = useState(PRODUCT_CATALOG[0].id);
  const [quantity, setQuantity] = useState(2);
  const [date, setDate] = useState(TODAY_ISO);
  const [status, setStatus] = useState<OrderStatus>('Pending');
  const [channel, setChannel] = useState<OrderChannel>('WhatsApp');
  const [isSubscription, setIsSubscription] = useState(false);
  const [subscriptionFrequency, setSubscriptionFrequency] = useState<SubscriptionFrequency>('Weekly');
  const [notes, setNotes] = useState('');

  const selectedProduct = PRODUCT_CATALOG.find((p) => p.id === productId) ?? PRODUCT_CATALOG[0];
  const estimatedTotal = selectedProduct.unitPrice * quantity;

  const handleProductSelect = (id: string) => {
    setProductId(id);
    const prod = PRODUCT_CATALOG.find((p) => p.id === id);
    if (prod?.category === 'catering' && quantity < 10) {
      setQuantity(25);
      setIsSubscription(false);
    } else if (prod?.category !== 'catering' && quantity > 15) {
      setQuantity(2);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const existingCustomer = customers.find((c) => c.id === selectedCustomerId);
    const resolvedName =
      customerMode === 'existing'
        ? existingCustomer?.name ?? ''
        : newCustomerName.trim();

    if (!resolvedName) return;

    onSubmit({
      customerId: customerMode === 'existing' ? existingCustomer?.id : undefined,
      customerName: resolvedName,
      productId: selectedProduct.id,
      quantity: Math.max(1, quantity),
      date,
      status,
      channel,
      isSubscription,
      subscriptionFrequency: isSubscription ? subscriptionFrequency : undefined,
      notes: notes.trim() || undefined,
    });

    setNewCustomerName('');
    setNotes('');
    setQuantity(2);
    setDate(TODAY_ISO);
    setStatus('Pending');
    setIsSubscription(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18291F]/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-order-heading"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl border border-[#EAE0D2] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EAE0D2] bg-gradient-to-r from-[#FFF8EE] via-[#FFFDF9] to-[#EAF4EE]/60">
              <div>
                <h2 id="add-order-heading" className="text-lg font-bold text-[#2B2B2B]">
                  Add New Order
                </h2>
                <p className="text-xs text-[#665E55]">
                  Log a WhatsApp, phone, or Instagram order in seconds
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close add order form"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#665E55] hover:bg-[#F6ECDC] hover:text-[#2B2B2B] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
              {/* Customer Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-[#2B2B2B]">Customer</label>
                  <div className="inline-flex rounded-lg bg-[#FFF8EE] p-0.5 border border-[#EAE0D2]">
                    <button
                      type="button"
                      onClick={() => setCustomerMode('existing')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        customerMode === 'existing'
                          ? 'bg-white text-[#1F5E3B] shadow-xs'
                          : 'text-[#665E55]'
                      }`}
                    >
                      Existing
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerMode('new')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        customerMode === 'new'
                          ? 'bg-white text-[#1F5E3B] shadow-xs'
                          : 'text-[#665E55]'
                      }`}
                    >
                      New Name
                    </button>
                  </div>
                </div>

                {customerMode === 'existing' ? (
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#2B2B2B] focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.area})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="e.g. Deepak Joshi (Koramangala)"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#2B2B2B] placeholder:text-[#665E55]/70 focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                  />
                )}
              </div>

              {/* Product Picker */}
              <div>
                <label className="block text-sm font-semibold text-[#2B2B2B] mb-2">
                  Product or Package
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRODUCT_CATALOG.map((item) => {
                    const active = item.id === productId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleProductSelect(item.id)}
                        className={`relative flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-150 min-h-[64px] cursor-pointer ${
                          active
                            ? 'border-[#F28C28] bg-gradient-to-r from-[#FEF3E6] to-[#FFFDF9] ring-1 ring-[#F28C28] shadow-xs'
                            : 'border-[#EAE0D2] bg-white hover:bg-[#FFF8EE]'
                        }`}
                      >
                        <ProductThumbnail
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg"
                        />
                        <div className="min-w-0 flex-1 pr-4">
                          <div className="text-sm font-semibold text-[#2B2B2B] truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#665E55] tabular-nums">
                            {formatINR(item.unitPrice)} / {item.unitLabel}
                          </div>
                        </div>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-[#F28C28] text-white flex items-center justify-center absolute top-2 right-2">
                            <Check className="w-3 h-3" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#2B2B2B] mb-2">
                    Quantity ({selectedProduct.unitLabel})
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.max(1, q - (selectedProduct.category === 'catering' ? 5 : 1))
                        )
                      }
                      aria-label="Decrease quantity"
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] flex items-center justify-center text-[#2B2B2B] hover:bg-[#F6ECDC] active:scale-95 transition cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))}
                      className="w-full min-h-[44px] text-center rounded-xl border border-[#EAE0D2] text-sm font-bold tabular-nums text-[#2B2B2B] focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => q + (selectedProduct.category === 'catering' ? 5 : 1))
                      }
                      aria-label="Increase quantity"
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] flex items-center justify-center text-[#2B2B2B] hover:bg-[#F6ECDC] active:scale-95 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-date"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#2B2B2B] mb-2"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#F28C28]" />
                    Delivery Date
                  </label>
                  <input
                    id="order-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#2B2B2B] focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                  />
                </div>
              </div>

              {/* Status & Channel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-status"
                    className="block text-sm font-semibold text-[#2B2B2B] mb-2"
                  >
                    Status
                  </label>
                  <select
                    id="order-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderStatus)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#2B2B2B] focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#2B2B2B] mb-2">
                    Order Source
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {CHANNELS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setChannel(ch)}
                        className={`min-h-[44px] px-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap cursor-pointer ${
                          channel === ch
                            ? 'bg-gradient-to-r from-[#1F5E3B] to-[#267349] text-white border-[#1F5E3B] shadow-xs'
                            : 'bg-white text-[#665E55] border-[#EAE0D2] hover:bg-[#FFF8EE]'
                        }`}
                      >
                        {ch === 'Phone Call' ? 'Phone' : ch}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Subscription Toggle */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF8EE] to-[#EAF4EE]/45 border border-[#EAE0D2]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-white border border-[#EAE0D2] flex items-center justify-center text-[#1F5E3B] shrink-0">
                      <Repeat className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#2B2B2B]">
                        Recurring Subscription
                      </div>
                      <div className="text-xs text-[#665E55]">Repeat this order automatically</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isSubscription}
                    onClick={() => setIsSubscription((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      isSubscription ? 'bg-[#1F5E3B]' : 'bg-[#D5C9B9]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        isSubscription ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {isSubscription && (
                  <div className="mt-3 pt-3 border-t border-[#EAE0D2] flex items-center gap-2">
                    {(['Weekly', 'Monthly'] as SubscriptionFrequency[]).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => setSubscriptionFrequency(freq)}
                        className={`flex-1 min-h-[44px] rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                          subscriptionFrequency === freq
                            ? 'bg-gradient-to-r from-[#F28C28] to-[#E07B1A] text-white border-[#F28C28] shadow-xs'
                            : 'bg-white text-[#2B2B2B] border-[#EAE0D2] hover:bg-[#FEF3E6]'
                        }`}
                      >
                        {freq} Plan
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Note */}
              <div>
                <label
                  htmlFor="order-notes"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#2B2B2B] mb-2"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#F28C28]" />
                  Kitchen Note (optional)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Less spicy, deliver before 12:30 PM"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#2B2B2B] placeholder:text-[#665E55]/70 focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
                />
              </div>

              {/* Footer */}
              <div className="pt-3.5 border-t border-[#EAE0D2] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-baseline justify-between sm:block">
                  <span className="text-xs text-[#665E55]">Order Total</span>
                  <div className="text-2xl font-bold text-[#1F5E3B] tabular-nums">
                    {formatINR(estimatedTotal)}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 sm:flex-none min-h-[46px] px-5 rounded-xl border border-[#EAE0D2] bg-white text-sm font-semibold text-[#2B2B2B] hover:bg-[#FFF8EE] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none min-h-[46px] px-6 rounded-xl bg-gradient-to-r from-[#F28C28] to-[#E07A18] hover:from-[#E07A18] hover:to-[#CC6A10] active:scale-[0.98] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(242,140,40,0.3)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    Save Order
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
