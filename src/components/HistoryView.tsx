import React, { useMemo, useState } from 'react';
import { Clock, FileText, Printer, Search, Users, X, DollarSign } from 'lucide-react';
import { CompletedBill, PaymentMethod, RestaurantSettings } from '../types';
import {
  formatCurrency,
  formatDateTime,
  formatDurationHMS,
  formatDurationShort,
  formatTime,
} from '../utils/format';

interface HistoryViewProps {
  history: CompletedBill[];
  settings: RestaurantSettings;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ history, settings }) => {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethod>('All');
  const [selectedBill, setSelectedBill] = useState<CompletedBill | null>(null);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((bill) => {
      if (methodFilter !== 'All' && bill.paymentMethod !== methodFilter) return false;
      if (
        q &&
        !bill.billNumber.toLowerCase().includes(q) &&
        !bill.tableName.toLowerCase().includes(q) &&
        !bill.guestName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [history, search, methodFilter]);

  const stats = useMemo(() => {
    const totalRevenue = history.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalGuests = history.reduce((sum, b) => sum + b.partySize, 0);
    const avgDurationMs =
      history.length > 0
        ? history.reduce((sum, b) => sum + b.durationMs, 0) / history.length
        : 0;
    const avgBill = history.length > 0 ? totalRevenue / history.length : 0;
    return { totalRevenue, totalGuests, avgDurationMs, avgBill };
  }, [history]);

  return (
    <div>
      {/* Summary KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Completed Revenue</div>
            <div className="kpi-value mono">
              {formatCurrency(stats.totalRevenue, settings.currencySymbol)}
            </div>
            <div className="kpi-sub">Across {history.length} settled bills</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
            <DollarSign size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Avg. Table Stay Duration</div>
            <div className="kpi-value mono">
              {stats.avgDurationMs > 0 ? formatDurationShort(stats.avgDurationMs) : '—'}
            </div>
            <div className="kpi-sub">Seated until payment completed</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
            <Clock size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Average Bill Size</div>
            <div className="kpi-value mono">
              {formatCurrency(stats.avgBill, settings.currencySymbol)}
            </div>
            <div className="kpi-sub">Per settled table session</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
            <FileText size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Guests Served</div>
            <div className="kpi-value mono">{stats.totalGuests}</div>
            <div className="kpi-sub">Completed table visits</div>
          </div>
          <div className="kpi-icon" style={{ background: '#ede9fe', color: '#6d28d9' }}>
            <Users size={20} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="floor-panel" style={{ marginBottom: 16 }}>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              type="text"
              placeholder="Search by bill #, table, or guest..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="pill-group">
            {(['All', 'Card', 'UPI / QR', 'Cash'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`filter-pill ${methodFilter === m ? 'active' : ''}`}
                onClick={() => setMethodFilter(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bills Table */}
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Bill #</th>
              <th>Table</th>
              <th>Guest & Party</th>
              <th>Seated → Paid</th>
              <th>Time Spent</th>
              <th>Items</th>
              <th>Payment</th>
              <th style={{ textAlign: 'right' }}>Total</th>
              <th style={{ textAlign: 'right' }}>Receipt</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((bill) => (
              <tr key={bill.id}>
                <td>
                  <strong className="mono">{bill.billNumber}</strong>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{bill.tableName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{bill.zone}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{bill.guestName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {bill.partySize} {bill.partySize === 1 ? 'guest' : 'guests'}
                  </div>
                </td>
                <td style={{ fontSize: 12 }}>
                  <div>{formatTime(bill.seatedAt)} → {formatTime(bill.paidAt)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {new Date(bill.paidAt).toLocaleDateString()}
                  </div>
                </td>
                <td>
                  <span
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 9px',
                      borderRadius: 6,
                      background: 'var(--blue-soft)',
                      color: '#1e40af',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <Clock size={12} />
                    {formatDurationShort(bill.durationMs)}
                  </span>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDurationHMS(bill.durationMs)}
                  </div>
                </td>
                <td>{bill.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                <td>
                  <span className="filter-pill" style={{ cursor: 'default', background: '#fff' }}>
                    {bill.paymentMethod}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <strong className="mono">
                    {formatCurrency(bill.totalAmount, settings.currencySymbol)}
                  </strong>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => setSelectedBill(bill)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}

            {filteredHistory.length === 0 && (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                  No billing records match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Receipt Modal */}
      {selectedBill && (
        <div className="modal-backdrop" onClick={() => setSelectedBill(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header no-print">
              <h3 style={{ margin: 0, fontSize: 17 }}>
                Invoice {selectedBill.billNumber}
              </h3>
              <button className="btn btn-ghost" onClick={() => setSelectedBill(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body printable-receipt">
              <div style={{ textAlign: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{settings.restaurantName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {selectedBill.billNumber} • {selectedBill.tableName} ({selectedBill.zone})
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Guest: {selectedBill.guestName} ({selectedBill.partySize}p)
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
                  <div style={{ color: 'var(--text-muted)' }}>Seated</div>
                  <strong>{formatDateTime(selectedBill.seatedAt)}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Paid</div>
                  <strong>{formatDateTime(selectedBill.paidAt)}</strong>
                </div>
                <div style={{ gridColumn: '1 / -1', borderTop: '1px dashed var(--border-color)', paddingTop: 6 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Total Time Spent at Table: </span>
                  <strong className="mono" style={{ color: 'var(--blue)' }}>
                    {formatDurationHMS(selectedBill.durationMs)} ({formatDurationShort(selectedBill.durationMs)})
                  </strong>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: 10, marginBottom: 10 }}>
                {selectedBill.items.map((item) => (
                  <div
                    key={item.id}
                    style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}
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
                  <span>Subtotal</span>
                  <span className="mono">{formatCurrency(selectedBill.subtotal, settings.currencySymbol)}</span>
                </div>
                {selectedBill.discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                    <span>Discount ({selectedBill.discountPercent}%)</span>
                    <span className="mono">
                      -{formatCurrency(selectedBill.discountAmount, settings.currencySymbol)}
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Tax ({selectedBill.taxRate}%)</span>
                  <span className="mono">{formatCurrency(selectedBill.taxAmount, settings.currencySymbol)}</span>
                </div>
                {selectedBill.serviceChargeAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Service ({selectedBill.serviceChargeRate}%)</span>
                    <span className="mono">
                      {formatCurrency(selectedBill.serviceChargeAmount, settings.currencySymbol)}
                    </span>
                  </div>
                )}
                {selectedBill.tipAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tip</span>
                    <span className="mono">{formatCurrency(selectedBill.tipAmount, settings.currencySymbol)}</span>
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
                  <span>Total ({selectedBill.paymentMethod})</span>
                  <span className="mono">
                    {formatCurrency(selectedBill.totalAmount, settings.currencySymbol)}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-footer no-print">
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <Printer size={15} /> Print
              </button>
              <button type="button" className="btn btn-dark" onClick={() => setSelectedBill(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
