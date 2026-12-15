import { BillBreakdown, OrderItem } from '../types';

export function formatCurrency(amount: number, symbol = '$'): string {
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Formats millisecond duration as HH:MM:SS for live table timers.
 */
export function formatDurationHMS(durationMs: number): string {
  const safeMs = Math.max(0, durationMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/**
 * Formats millisecond duration as concise human-readable text (e.g. "1h 14m" or "28m").
 */
export function formatDurationShort(durationMs: number): string {
  const safeMs = Math.max(0, durationMs);
  const totalMinutes = Math.floor(safeMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (totalMinutes > 0) {
    return `${totalMinutes}m`;
  }
  const seconds = Math.floor(safeMs / 1000);
  return `${seconds}s`;
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateBillBreakdown(
  orders: OrderItem[],
  discountPercent: number,
  taxRate: number,
  serviceChargeRate: number,
  tipAmount = 0
): BillBreakdown {
  const subtotal = orders.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const clampedDiscount = Math.min(100, Math.max(0, discountPercent));
  const discountAmount = (subtotal * clampedDiscount) / 100;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const taxAmount = (discountedSubtotal * taxRate) / 100;
  const serviceChargeAmount = (discountedSubtotal * serviceChargeRate) / 100;
  const safeTip = Math.max(0, tipAmount);
  const totalAmount = discountedSubtotal + taxAmount + serviceChargeAmount + safeTip;

  return {
    subtotal,
    discountAmount,
    taxAmount,
    serviceChargeAmount,
    tipAmount: safeTip,
    totalAmount,
  };
}

export function getDurationTier(
  durationMs: number,
  warningMinutes: number,
  criticalMinutes: number
): 'normal' | 'warning' | 'critical' {
  const minutes = durationMs / 60000;
  if (minutes >= criticalMinutes) return 'critical';
  if (minutes >= warningMinutes) return 'warning';
  return 'normal';
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
