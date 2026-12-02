import { AppData, InsightItem, OrderStatus } from '../types';

export const TODAY_ISO = '2026-12-02';
export const TODAY_DISPLAY = 'Wed, 2 Dec';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const day = parseInt(parts[2], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  if (Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) return isoDate;
  return `${day} ${MONTHS_SHORT[monthIdx]}`;
}

export function formatQuantity(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}

const STATUS_FLOW: OrderStatus[] = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

export function getNextOrderStatus(current: OrderStatus): OrderStatus {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return 'Pending';
  return STATUS_FLOW[idx + 1];
}

export function generateInsights(data: AppData): InsightItem[] {
  const insights: InsightItem[] = [];

  // Rule 1: Low-stock kitchen items not yet reordered
  const lowUnordered = data.inventory.filter((item) => item.quantity <= item.reorderLevel && !item.reordered);
  const lowReordered = data.inventory.filter((item) => item.quantity <= item.reorderLevel && item.reordered);

  if (lowUnordered.length > 0) {
    const topItem = lowUnordered[0];
    const extraCount = lowUnordered.length - 1;
    const extraText = extraCount > 0 ? ` and ${extraCount} more ${extraCount === 1 ? 'item' : 'items'}` : '';
    insights.push({
      id: 'insight-stock',
      title: `${topItem.name} will run low before Thursday`,
      detail: `Only ${formatQuantity(topItem.quantity)} ${topItem.unit} left (reorder level: ${topItem.reorderLevel} ${topItem.unit})${extraText}.`,
      tone: 'alert',
      actionLabel: 'Open Inventory',
      targetRoute: 'inventory',
    });
  } else if (lowReordered.length > 0) {
    insights.push({
      id: 'insight-stock-reordered',
      title: `${lowReordered.length} low-stock ${lowReordered.length === 1 ? 'item is' : 'items are'} already reordered`,
      detail: `Suppliers have been notified for ${lowReordered.map((i) => i.name).slice(0, 2).join(' and ')}.`,
      tone: 'info',
      actionLabel: 'Check Stock',
      targetRoute: 'inventory',
    });
  } else {
    insights.push({
      id: 'insight-stock-good',
      title: 'All kitchen ingredients are well stocked',
      detail: 'Every tracked item is safely above its reorder level for this week.',
      tone: 'good',
      actionLabel: 'View Inventory',
      targetRoute: 'inventory',
    });
  }

  // Rule 2: Overdue / Pending customer payments
  const overdueCustomers = data.customers.filter((c) => c.paymentStatus === 'Overdue');
  const dueCustomers = data.customers.filter((c) => c.paymentStatus === 'Due');

  if (overdueCustomers.length > 0) {
    const overdueTotal = overdueCustomers.reduce((sum, c) => sum + c.amountDue, 0);
    const firstNames = overdueCustomers.slice(0, 2).map((c) => c.name.split(' ')[0]).join(' and ');
    insights.push({
      id: 'insight-payments',
      title: `${overdueCustomers.length} ${overdueCustomers.length === 1 ? 'customer has' : 'customers have'} overdue payments`,
      detail: `${formatINR(overdueTotal)} overdue — send a quick WhatsApp reminder to ${firstNames}.`,
      tone: 'alert',
      actionLabel: 'Collect Payments',
      targetRoute: 'customers',
    });
  } else if (dueCustomers.length > 0) {
    const dueTotal = dueCustomers.reduce((sum, c) => sum + c.amountDue, 0);
    insights.push({
      id: 'insight-payments-due',
      title: `${dueCustomers.length} upcoming ${dueCustomers.length === 1 ? 'payment is' : 'payments are'} due this week`,
      detail: `${formatINR(dueTotal)} expected from active subscribers — no accounts are overdue.`,
      tone: 'info',
      actionLabel: 'View Payments',
      targetRoute: 'customers',
    });
  } else {
    insights.push({
      id: 'insight-payments-good',
      title: 'All customer payments are settled',
      detail: 'Zero overdue or pending balances across your tiffin and event clients.',
      tone: 'good',
      actionLabel: 'View Customers',
      targetRoute: 'customers',
    });
  }

  // Rule 3: Today's deliveries & upcoming event readiness
  const remainingStops = data.deliveryStops.filter((s) => !s.delivered);
  const nextBigEvent = [...data.events]
    .filter((e) => e.date >= TODAY_ISO)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  if (remainingStops.length > 0) {
    const remainingTiffins = remainingStops.reduce((sum, s) => sum + s.tiffinCount, 0);
    insights.push({
      id: 'insight-deliveries',
      title: `${remainingTiffins} tiffins left across ${remainingStops.length} lunch ${remainingStops.length === 1 ? 'stop' : 'stops'}`,
      detail: nextBigEvent
        ? `Next stop: ${remainingStops[0].addressLabel} (${remainingStops[0].timeSlot}). Upcoming event on ${formatShortDate(nextBigEvent.date)} for ${nextBigEvent.guestCount} guests.`
        : `Next stop: ${remainingStops[0].addressLabel} scheduled for ${remainingStops[0].timeSlot}.`,
      tone: 'info',
      actionLabel: 'View Orders',
      targetRoute: 'orders',
    });
  } else {
    insights.push({
      id: 'insight-deliveries-done',
      title: "Today's lunch route is 100% delivered",
      detail: nextBigEvent
        ? `Great time to prep for ${nextBigEvent.title} on ${formatShortDate(nextBigEvent.date)} (${nextBigEvent.guestCount} guests).`
        : 'All lunch boxes reached customers on time today.',
      tone: 'good',
      actionLabel: 'Plan Tomorrow',
      targetRoute: 'orders',
    });
  }

  return insights.slice(0, 3);
}
