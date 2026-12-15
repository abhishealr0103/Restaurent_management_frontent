import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import {
  CompletedBill,
  PaymentMethod,
  RestaurantSettings,
  RestaurantTable,
} from '../types';
import {
  calculateBillBreakdown,
  formatCurrency,
  formatDateTime,
  formatDurationHMS,
  formatDurationShort,
  formatTime,
} from '../utils/format';

interface BillingModalProps {
  table: RestaurantTable;
  now: number;
  settings: RestaurantSettings;
  allowDiscountsAndTips: boolean;
  onUpdateDiscount: (discountPercent: number) => void;
  onCompletePayment: (paymentMethod: PaymentMethod, tipAmount: number) => CompletedBill | null;
  onClose: () => void;
}

const PAYMENT_METHODS: Array<{ method: PaymentMethod; icon: React.ReactNode }> = [
  { method: 'Card', icon: <CreditCard size={16} /> },
  { method: 'UPI / QR', icon: <QrCode size={16} /> },
  { method: 'Cash', icon: <Banknote size={16} /> },
];

export const BillingModal: React.FC<BillingModalProps> = ({
  table,
  now,
  settings,
  allowDiscountsAndTips,
  onUpdateDiscount,
  onCompletePayment,
  onClose,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [tipInput, setTipInput] = useState<string>('0');
  const [settledBill, setSettledBill] = useState<CompletedBill | null>(null);

  const session = table.session;

  if (settledBill) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green)' }}>
              <CheckCircle2 size={20} />
              <h3 style={{ margin: 0, fontSize: 17, color: 'var(--text-primary)' }}>
                Payment Completed — {settledBill.billNumber}
              </h3>
            </div>
            <button className="btn btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body printable-receipt">
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{settings.restaurantName}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Tax Invoice • {settledBill.billNumber}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {settledBill.tableName} ({settledBill.zone}) • {settledBill.guestName} ({settledBill.partySize}p)
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-muted)',
                border: '1px solid var(--border-color)',
                borderRadius: 10,
                padding: '10px 14px',
                marginBottom: 14,
                fontSize: 12,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}
            >
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Seated At</div>
                <strong>{formatDateTime(settledBill.seatedAt)}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Paid At</div>
                <strong>{formatDateTime(settledBill.paidAt)}</strong>
              </div>
              <div style={{ gridColumn: '1 / -1', borderTop: '1px dashed var(--border-color)', paddingTop: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Time Spent on Table: </span>
                <strong className="mono" style={{ color: 'var(--blue)' }}>
                  {formatDurationHMS(settledBill.durationMs)} ({formatDurationShort(settledBill.durationMs)})
                </strong>
              </div>
            </div>

            <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: 10, marginBottom: 10 }}>
              {settledBill.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    marginBottom: 6,
                  }}
                >
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span className="mono">
                    {formatCurrency(item.price * item.quantity, settings.currencySymbol)}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: '1px dashed var(--border-strong)',
                paddingTop: 10,
                fontSize: 13,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span className="mono">{formatCurrency(settledBill.subtotal, settings.currencySymbol)}</span>
              </div>
              {settledBill.discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                  <span>Discount ({settledBill.discountPercent}%)</span>
                  <span className="mono">
                    -{formatCurrency(settledBill.discountAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tax ({settledBill.taxRate}%)</span>
                <span className="mono">{formatCurrency(settledBill.taxAmount, settings.currencySymbol)}</span>
              </div>
              {settledBill.serviceChargeAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Service ({settledBill.serviceChargeRate}%)
                  </span>
                  <span className="mono">
                    {formatCurrency(settledBill.serviceChargeAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
              {settledBill.tipAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Tip</span>
                  <span className="mono">{formatCurrency(settledBill.tipAmount, settings.currencySymbol)}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 16,
                  fontWeight: 700,
                  borderTop: '1.5px solid var(--text-primary)',
                  paddingTop: 8,
                  marginTop: 4,
                }}
              >
                <span>Total Paid ({settledBill.paymentMethod})</span>
                <span className="mono">{formatCurrency(settledBill.totalAmount, settings.currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className="modal-footer no-print">
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <Printer size={15} /> Print Receipt
            </button>
            <button type="button" className="btn btn-success" onClick={onClose}>
              Done & Return to Floor
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const elapsedMs = Math.max(0, now - session.seatedAt);
  const tipAmount = Math.max(0, parseFloat(tipInput) || 0);
  const breakdown = calculateBillBreakdown(
    session.orders,
    session.discountPercent,
    settings.taxRate,
    settings.serviceChargeRate,
    tipAmount
  );

  const handleSettle = () => {
    const bill = onCompletePayment(paymentMethod, tipAmount);
    if (bill) {
      setSettledBill(bill);
    }
  };

  const quickTips = [0, 2, 5, 10];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>
              Checkout & Billing — {table.name}
            </h3>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {session.guestName} • {session.partySize} guests • Seated {formatTime(session.seatedAt)}
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Live Table Time Banner */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--blue-soft)',
              color: '#1e3a8a',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Clock size={16} />
              Time Spent at Table (Till Payment)
            </div>
            <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>
              {formatDurationHMS(elapsedMs)}
            </div>
          </div>

          {/* Items Summary */}
          <div
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: 12,
              marginBottom: 14,
              maxHeight: 190,
              overflowY: 'auto',
            }}
          >
            {session.orders.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>
                No food items ordered yet.
              </div>
            ) : (
              session.orders.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    padding: '4px 0',
                  }}
                >
                  <span>
                    <strong>{item.quantity}×</strong> {item.name}
                  </span>
                  <span className="mono">
                    {formatCurrency(item.price * item.quantity, settings.currencySymbol)}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Discount & Tip Controls */}
          {allowDiscountsAndTips ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div>
                <label className="form-label">Discount (%)</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  max={100}
                  value={session.discountPercent}
                  onChange={(e) =>
                    onUpdateDiscount(Math.min(100, Math.max(0, Number(e.target.value) || 0)))
                  }
                />
              </div>

              <div>
                <label className="form-label">Tip ({settings.currencySymbol})</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="0.5"
                  value={tipInput}
                  onChange={(e) => setTipInput(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
                  {quickTips.map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`filter-pill ${tipAmount === val ? 'active' : ''}`}
                      style={{ padding: '2px 8px', fontSize: 11 }}
                      onClick={() => setTipInput(String(val))}
                    >
                      {val === 0 ? 'No Tip' : `+${settings.currencySymbol}${val}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 8,
                background: 'var(--amber-soft)',
                color: '#92400e',
                fontSize: 12,
                marginBottom: 14,
              }}
            >
              Discounts & Tips require the <strong>Growth</strong> or <strong>Enterprise</strong> plan.
            </div>
          )}

          {/* Payment Method */}
          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {PAYMENT_METHODS.map(({ method, icon }) => {
                const selected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className="btn"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                      background: selected ? 'var(--accent-soft)' : '#fff',
                      color: selected ? '#92400e' : 'var(--text-primary)',
                    }}
                  >
                    {icon}
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Totals Breakdown */}
          <div
            style={{
              background: 'var(--bg-muted)',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: 12,
              fontSize: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span className="mono">{formatCurrency(breakdown.subtotal, settings.currencySymbol)}</span>
            </div>
            {breakdown.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                <span>Discount ({session.discountPercent}%)</span>
                <span className="mono">
                  -{formatCurrency(breakdown.discountAmount, settings.currencySymbol)}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tax ({settings.taxRate}%)</span>
              <span className="mono">{formatCurrency(breakdown.taxAmount, settings.currencySymbol)}</span>
            </div>
            {settings.serviceChargeRate > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  Service Charge ({settings.serviceChargeRate}%)
                </span>
                <span className="mono">
                  {formatCurrency(breakdown.serviceChargeAmount, settings.currencySymbol)}
                </span>
              </div>
            )}
            {breakdown.tipAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tip</span>
                <span className="mono">{formatCurrency(breakdown.tipAmount, settings.currencySymbol)}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 17,
                fontWeight: 700,
                paddingTop: 8,
                marginTop: 4,
                borderTop: '1px solid var(--border-strong)',
              }}
            >
              <span>Amount Due</span>
              <span className="mono">{formatCurrency(breakdown.totalAmount, settings.currencySymbol)}</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-success" onClick={handleSettle}>
            <CheckCircle2 size={16} />
            Confirm Payment & Free Table
          </button>
        </div>
      </div>
    </div>
  );
};
