import React, { useState } from 'react';
import { X } from 'lucide-react';
import { TableZone } from '../types';

interface AddTableModalProps {
  onClose: () => void;
  onAdd: (name: string, zone: TableZone, capacity: number) => void;
}

const ZONES: TableZone[] = ['Main Hall', 'Window', 'Patio', 'VIP Lounge'];

export const AddTableModal: React.FC<AddTableModalProps> = ({ onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [zone, setZone] = useState<TableZone>('Main Hall');
  const [capacity, setCapacity] = useState(4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), zone, capacity);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0, fontSize: 17 }}>Add New Table</h3>
          <button className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Table Name / Number</label>
              <input
                className="input"
                type="text"
                required
                placeholder="e.g. Table 05, Patio 03, Booth 2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dining Zone</label>
              <select
                className="select"
                value={zone}
                onChange={(e) => setZone(e.target.value as TableZone)}
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Seating Capacity</label>
              <input
                className="input"
                type="number"
                min={1}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value) || 2)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
              Create Table
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
