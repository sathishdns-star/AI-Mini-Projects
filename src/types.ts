export type RouteId = 'dashboard' | 'orders' | 'customers' | 'inventory';

export type OrderStatus = 'Pending' | 'Preparing' | 'Out for Delivery' | 'Delivered';

export type OrderChannel = 'WhatsApp' | 'Phone Call' | 'Instagram';

export type ProductCategory = 'tiffin' | 'catering' | 'snacks';

export type SubscriptionFrequency = 'Weekly' | 'Monthly';

export interface ProductCatalogItem {
  id: string;
  name: string;
  category: ProductCategory;
  unitPrice: number;
  unitLabel: string;
  image: string;
  description: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string; // YYYY-MM-DD
  status: OrderStatus;
  channel: OrderChannel;
  isSubscription: boolean;
  subscriptionFrequency?: SubscriptionFrequency;
  notes?: string;
  deliveryStopId?: string;
}

export type PaymentStatus = 'Paid' | 'Due' | 'Overdue';

export interface PaymentRecord {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  method: 'UPI' | 'Bank Transfer' | 'Cash';
  note: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  area: string;
  planType: 'Monthly Tiffin' | 'Weekly Tiffin' | 'Event Catering' | 'Pickles & Snacks';
  paymentStatus: PaymentStatus;
  amountDue: number;
  lastPaidDate: string;
  paymentHistory: PaymentRecord[];
}

export interface DeliveryStop {
  id: string;
  orderId?: string;
  customerName: string;
  addressLabel: string;
  timeSlot: string;
  tiffinCount: number;
  itemSummary: string;
  delivered: boolean;
}

export interface CateringEvent {
  id: string;
  title: string;
  clientName: string;
  date: string; // YYYY-MM-DD
  guestCount: number;
  packageName: string;
  status: 'Confirmed' | 'Prep Started' | 'Pending Deposit';
  amount: number;
  image: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Grains & Dal' | 'Oils & Dairy' | 'Spices & Produce' | 'Packaging';
  quantity: number;
  unit: string;
  reorderLevel: number;
  step: number;
  reordered: boolean;
  supplier: string;
}

export interface RevenuePoint {
  id: string;
  label: string;
  sublabel: string;
  amount: number;
  isCurrent?: boolean;
}

export interface AppData {
  orders: Order[];
  customers: Customer[];
  deliveryStops: DeliveryStop[];
  events: CateringEvent[];
  inventory: InventoryItem[];
  weeklyRevenue: RevenuePoint[];
  monthlyRevenue: RevenuePoint[];
  sessionRevenueDelta: number;
}

export interface InsightItem {
  id: string;
  title: string;
  detail: string;
  tone: 'alert' | 'info' | 'good';
  actionLabel: string;
  targetRoute: RouteId;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'alert';
}
