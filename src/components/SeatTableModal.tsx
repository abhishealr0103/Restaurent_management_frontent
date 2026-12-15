import React, { useState } from 'react';
import { Users, X, Clock } from 'lucide-react';
import { RestaurantTable } from '../types';

interface SeatTableModalProps {
  table: RestaurantTable;
  onClose: () => void;
  onConfirm: (guestName: string, partySize: number, notes: string) => void;
}

export const SeatTableModal: React.FC<SeatTableModalProps> = ({
  table,
  onClose,
  onConfirm,
}) => {
  const [guestName, setGuestName] = useState('');
  const [partySize, setPartySize] = useState(Math.min(2, table.capacity));
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(guestName || 'Walk-in Guest', partySize, notes);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>Seat Guests at {table.name}</h3>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {table.zone} • Capacity {table.capacity} seats
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--blue-soft)',
                color: '#1e40af',
                fontSize: 12,
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              <Clock size={15} />
              Table stay timer starts automatically when guests are seated and runs until payment.
            </div>

            <div className="form-group">
              <label className="form-label">Guest / Party Name</label>
              <input
                className="input"
                type="text"
                placeholder="e.g. Walk-in Guest, John Smith..."
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Number of Guests (Party Size)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Users size={16} color="var(--text-muted)" />
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={Math.max(12, table.capacity + 4)}
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value) || 1)}
                  style={{ width: 100 }}
                />
                {partySize > table.capacity && (
                  <span style={{ fontSize: 11, color: 'var(--amber)' }}>
                    Exceeds standard {table.capacity} seats
                  </span>
                )}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Table Notes / Allergies (Optional)</label>
              <input
                className="input"
                type="text"
                placeholder="e.g. Nut allergy, high chair needed, birthday..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Seat Guests & Start Timer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
