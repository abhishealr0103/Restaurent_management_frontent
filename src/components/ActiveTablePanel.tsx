import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Clock,
  Minus,
  Plus,
  Receipt,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  OrderItemStatus,
  RestaurantSettings,
  RestaurantTable,
} from '../types';
import {
  calculateBillBreakdown,
  formatCurrency,
  formatDurationHMS,
  formatTime,
  getDurationTier,
} from '../utils/format';

interface ActiveTablePanelProps {
  table: RestaurantTable | null;
  availableTables: RestaurantTable[];
  allowTableTransfer: boolean;
  now: number;
  settings: RestaurantSettings;
  onSeatClick: (table: RestaurantTable) => void;
  onOpenMenu: () => void;
  onOpenBilling: () => void;
  onUpdateQty: (orderItemId: string, delta: number) => void;
  onCycleStatus: (orderItemId: string, nextStatus: OrderItemStatus) => void;
  onMarkAllServed: () => void;
  onRemoveItem: (orderItemId: string) => void;
  onRequestBill: () => void;
  onReopenTable: () => void;
  onTransferTable: (toTableId: string) => void;
  onCancelEmptySession: () => void;
  onDeleteAvailableTable: (tableId: string) => void;
}

const NEXT_STATUS: Record<OrderItemStatus, OrderItemStatus> = {
  ordered: 'preparing',
  preparing: 'served',
  served: 'ordered',
};

const STATUS_LABEL: Record<OrderItemStatus, string> = {
  ordered: 'Ordered',
  preparing: 'Preparing',
  served: 'Served',
};

export const ActiveTablePanel: React.FC<ActiveTablePanelProps> = ({
  table,
  availableTables,
  allowTableTransfer,
  now,
  settings,
  onSeatClick,
  onOpenMenu,
  onOpenBilling,
  onUpdateQty,
  onCycleStatus,
  onMarkAllServed,
  onRemoveItem,
  onRequestBill,
  onReopenTable,
  onTransferTable,
  onCancelEmptySession,
  onDeleteAvailableTable,
}) => {
  const [transferTarget, setTransferTarget] = useState('');

  if (!table) {
    return (
      <aside className="side-panel">
        <div
          style={{
            padding: 40,
            textAlign: 'center',
            color: 'var(--text-muted)',
          }}
        >
          <UtensilsCrossed size={34} style={{ opacity: 0.4, marginBottom: 10 }} />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
            Select a Table
          </div>
          <div style={{ fontSize: 13 }}>
            Click any table on the floor plan to seat guests, track dining duration, take food orders, or process billing.
          </div>
        </div>
      </aside>
    );
  }

  if (!table.session || table.status === 'available') {
    return (
      <aside className="side-panel">
        <div className="side-panel-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18 }}>{table.name}</h3>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {table.zone} • Capacity {table.capacity} guests
              </div>
            </div>
            <span className="status-badge available">Available</span>
          </div>
        </div>

        <div className="side-panel-body" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'var(--green-soft)',
              color: 'var(--green)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Users size={26} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
            Table is Open & Clean
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 20px' }}>
            Seat incoming guests to start their live table stay timer and begin taking food & drink orders.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px 16px' }}
            onClick={() => onSeatClick(table)}
          >
            Seat Guests at {table.name}
          </button>

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed var(--border-color)' }}>
            <button
              type="button"
              className="btn btn-sm btn-danger-outline"
              onClick={() => onDeleteAvailableTable(table.id)}
            >
              <Trash2 size={13} /> Remove Table from Floor
            </button>
          </div>
        </div>
      </aside>
    );
  }

  const session = table.session;
  const elapsedMs = Math.max(0, now - session.seatedAt);
  const tier = getDurationTier(
    elapsedMs,
    settings.longStayWarningMinutes,
    settings.longStayCriticalMinutes
  );

  const breakdown = calculateBillBreakdown(
    session.orders,
    session.discountPercent,
    settings.taxRate,
    settings.serviceChargeRate,
    0
  );

  const hasUnserved = session.orders.some((o) => o.status !== 'served');

  return (
    <aside className="side-panel">
      {/* Header */}
      <div className="side-panel-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{table.name}</h3>
              <span className={`status-badge ${table.status}`}>
                {table.status === 'billing' ? 'Billing Ready' : 'Occupied'}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              <strong>{session.guestName}</strong> • {session.partySize} guests • Seated {formatTime(session.seatedAt)}
            </div>
            {session.notes && (
              <div style={{ fontSize: 11, color: '#92400e', background: '#fef3c7', padding: '3px 8px', borderRadius: 6, marginTop: 6, display: 'inline-block' }}>
                Note: {session.notes}
              </div>
            )}
          </div>
        </div>

        {/* Live Timer */}
        <div className={`timer-box ${tier}`} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
            <Clock size={14} />
            <span>Time on Table</span>
          </div>
          <div className="timer-value mono">{formatDurationHMS(elapsedMs)}</div>
        </div>

        {/* Action Row: Add Food + Transfer */}
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={onOpenMenu}
          >
            <Plus size={15} /> Order Food
          </button>

          {availableTables.length > 0 && allowTableTransfer && (
            <div style={{ display: 'flex', gap: 4 }}>
              <select
                className="select"
                style={{ width: 125, padding: '6px 8px', fontSize: 12 }}
                value={transferTarget}
                onChange={(e) => setTransferTarget(e.target.value)}
                aria-label="Move to table"
              >
                <option value="">Move to...</option>
                {availableTables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.capacity}p)
                  </option>
                ))}
              </select>
              {transferTarget && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  title="Confirm table transfer"
                  onClick={() => {
                    onTransferTable(transferTarget);
                    setTransferTarget('');
                  }}
                >
                  <ArrowRightLeft size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Orders List */}
      <div className="side-panel-body">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
            Table Orders ({session.orders.reduce((s, o) => s + o.quantity, 0)})
          </span>
          {hasUnserved && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--green)', fontWeight: 600 }}
              onClick={onMarkAllServed}
            >
              <Check size={13} /> Mark All Served
            </button>
          )}
        </div>

        {session.orders.length === 0 ? (
          <div
            style={{
              border: '1px dashed var(--border-strong)',
              borderRadius: 10,
              padding: 24,
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: 13,
            }}
          >
            No food ordered yet. Click <strong>Order Food</strong> above to add dishes or drinks.
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-sm btn-danger-outline"
                onClick={onCancelEmptySession}
              >
                Vacate Empty Table
              </button>
            </div>
          </div>
        ) : (
          session.orders.map((item) => (
            <div key={item.id} className="order-item-row">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.name}</div>
                  {item.notes && (
                    <div style={{ fontSize: 11, color: 'var(--amber)', marginTop: 2 }}>
                      Note: {item.notes}
                    </div>
                  )}
                </div>
                <strong className="mono" style={{ fontSize: 13 }}>
                  {formatCurrency(item.price * item.quantity, settings.currencySymbol)}
                </strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, -1)}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="qty-val mono">{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, 1)}
                    aria-label="Increase quantity"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className={`kitchen-chip ${item.status}`}
                    title="Click to cycle kitchen status"
                    onClick={() => onCycleStatus(item.id, NEXT_STATUS[item.status])}
                  >
                    {STATUS_LABEL[item.status]}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 4, color: 'var(--text-muted)' }}
                    onClick={() => onRemoveItem(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Totals & Billing Actions */}
      <div className="side-panel-footer">
        <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Subtotal</span>
            <span className="mono">{formatCurrency(breakdown.subtotal, settings.currencySymbol)}</span>
          </div>
          {breakdown.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
              <span>Discount ({session.discountPercent}%)</span>
              <span className="mono">-{formatCurrency(breakdown.discountAmount, settings.currencySymbol)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>
              Tax ({settings.taxRate}%) + Service ({settings.serviceChargeRate}%)
            </span>
            <span className="mono">
              {formatCurrency(
                breakdown.taxAmount + breakdown.serviceChargeAmount,
                settings.currencySymbol
              )}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 16,
              fontWeight: 700,
              paddingTop: 6,
              borderTop: '1px solid var(--border-strong)',
              marginTop: 2,
            }}
          >
            <span>Running Total</span>
            <span className="mono">{formatCurrency(breakdown.totalAmount, settings.currencySymbol)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {table.status === 'occupied' ? (
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              onClick={onRequestBill}
              disabled={session.orders.length === 0}
            >
              <Receipt size={15} /> Request Bill
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              onClick={onReopenTable}
            >
              Resume Ordering
            </button>
          )}
          <button
            type="button"
            className="btn btn-success"
            style={{ flex: 1.2 }}
            onClick={onOpenBilling}
          >
            Settle & Pay
          </button>
        </div>
      </div>
    </aside>
  );
};
