import React from 'react';
import { Clock, Users, Utensils, Receipt, AlertTriangle } from 'lucide-react';
import { RestaurantSettings, RestaurantTable } from '../types';
import {
  calculateBillBreakdown,
  formatCurrency,
  formatDurationHMS,
  formatTime,
  getDurationTier,
} from '../utils/format';

interface TableCardProps {
  table: RestaurantTable;
  isSelected: boolean;
  now: number;
  settings: RestaurantSettings;
  onSelect: (tableId: string) => void;
}

export const TableCard: React.FC<TableCardProps> = ({
  table,
  isSelected,
  now,
  settings,
  onSelect,
}) => {
  const session = table.session;
  const elapsedMs = session ? Math.max(0, now - session.seatedAt) : 0;
  const durationTier = session
    ? getDurationTier(
        elapsedMs,
        settings.longStayWarningMinutes,
        settings.longStayCriticalMinutes
      )
    : 'normal';

  const bill = session
    ? calculateBillBreakdown(
        session.orders,
        session.discountPercent,
        settings.taxRate,
        settings.serviceChargeRate,
        0
      )
    : null;

  const totalItems = session
    ? session.orders.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const pendingKitchenCount = session
    ? session.orders.filter((item) => item.status !== 'served').length
    : 0;

  const statusLabel =
    table.status === 'available'
      ? 'Available'
      : table.status === 'billing'
        ? 'Billing Ready'
        : 'Occupied';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(table.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(table.id);
        }
      }}
      className={`table-card status-${table.status} ${isSelected ? 'selected' : ''}`}
    >
      <div className="table-card-header">
        <div>
          <div className="table-name">{table.name}</div>
          <div className="table-meta">
            <span>{table.zone}</span>
            <span>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Users size={11} /> {session ? `${session.partySize}/${table.capacity}` : `${table.capacity} seats`}
            </span>
          </div>
        </div>
        <span className={`status-badge ${table.status}`}>
          {table.status === 'billing' && <Receipt size={11} />}
          {statusLabel}
        </span>
      </div>

      {session ? (
        <>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
            {session.guestName}
            <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 6 }}>
              in {formatTime(session.seatedAt)}
            </span>
          </div>

          <div className={`timer-box ${durationTier}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600 }}>
              {durationTier === 'critical' ? <AlertTriangle size={13} /> : <Clock size={13} />}
              Time Spent
            </span>
            <span className="timer-value mono">{formatDurationHMS(elapsedMs)}</span>
          </div>

          <div className="table-card-footer">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)' }}>
              <Utensils size={12} />
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
              {pendingKitchenCount > 0 && (
                <span
                  style={{
                    background: '#fef3c7',
                    color: '#92400e',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 999,
                  }}
                >
                  {pendingKitchenCount} in kitchen
                </span>
              )}
            </span>
            <strong className="mono" style={{ fontSize: 14 }}>
              {formatCurrency(bill ? bill.totalAmount : 0, settings.currencySymbol)}
            </strong>
          </div>
        </>
      ) : (
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: 'var(--green)',
            fontSize: 12,
            fontWeight: 600,
            paddingTop: 10,
            borderTop: '1px dashed var(--green-border)',
          }}
        >
          <span>Ready to seat guests</span>
          <span>Click to Seat →</span>
        </div>
      )}
    </div>
  );
};
