import React, { useMemo, useState } from 'react';
import { Plus, Search, X, Clock } from 'lucide-react';
import { MenuCategory, MenuItem, RestaurantTable } from '../types';
import { formatCurrency } from '../utils/format';

interface OrderMenuModalProps {
  table: RestaurantTable;
  menu: MenuItem[];
  currencySymbol: string;
  onAddItem: (menuItem: MenuItem, quantity: number, notes?: string) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Starters',
  'Mains',
  'Sides',
  'Desserts',
  'Beverages',
];

export const OrderMenuModal: React.FC<OrderMenuModalProps> = ({
  table,
  menu,
  currencySymbol,
  onAddItem,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | MenuCategory>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [recentFeedback, setRecentFeedback] = useState<string | null>(null);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (!item.available) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [menu, search, category, vegOnly]);

  const handleQuickAdd = (item: MenuItem) => {
    onAddItem(item, 1, noteInput);
    setRecentFeedback(`Added ${item.name} to ${table.name}`);
    if (noteInput) setNoteInput('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>
              Add Food & Drinks — {table.name}
            </h3>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {table.session?.guestName} • {table.session?.partySize} guests
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 220px' }}>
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
                placeholder="Search dishes, drinks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid var(--border-strong)',
                cursor: 'pointer',
                background: vegOnly ? 'var(--green-soft)' : '#fff',
              }}
            >
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
              />
              Veg Only
            </label>
          </div>

          <div className="pill-group" style={{ marginBottom: 12 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ marginBottom: 14 }}>
            <input
              className="input"
              type="text"
              placeholder="Optional kitchen note for next item (e.g. extra spicy, no onions, gluten free)..."
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
            />
          </div>

          {recentFeedback && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--green-soft)',
                color: '#065f46',
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 12,
              }}
            >
              ✓ {recentFeedback}
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 10,
            }}
          >
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  background: '#fff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{item.name}</span>
                  </div>
                  <span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>
                    {formatCurrency(item.price, currencySymbol)}
                  </span>
                </div>

                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  {item.description}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Clock size={11} /> {item.prepMinutes}m
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleQuickAdd(item)}
                  >
                    <Plus size={13} /> Add
                  </button>
                </div>
              </div>
            ))}

            {filteredMenu.length === 0 && (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: 32,
                  color: 'var(--text-muted)',
                  fontSize: 13,
                }}
              >
                No available menu items match your filter.
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-dark" onClick={onClose}>
            Done Adding Items
          </button>
        </div>
      </div>
    </div>
  );
};
