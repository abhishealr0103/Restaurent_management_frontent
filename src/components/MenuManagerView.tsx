import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit3, X } from 'lucide-react';
import { MenuCategory, MenuItem } from '../types';
import { formatCurrency } from '../utils/format';

interface MenuManagerViewProps {
  menu: MenuItem[];
  currencySymbol: string;
  maxMenuItems: number;
  onAdd: (item: Omit<MenuItem, 'id'>) => { ok: boolean; error?: string };
  onUpdate: (item: MenuItem) => void;
  onToggleAvailability: (id: string) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES: MenuCategory[] = ['Starters', 'Mains', 'Sides', 'Desserts', 'Beverages'];

export const MenuManagerView: React.FC<MenuManagerViewProps> = ({
  menu,
  currencySymbol,
  maxMenuItems,
  onAdd,
  onUpdate,
  onToggleAvailability,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | MenuCategory>('All');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formState, setFormState] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    category: 'Mains',
    price: 15,
    description: '',
    isVeg: true,
    prepMinutes: 12,
    available: true,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menu, search, catFilter]);

  const openCreate = () => {
    setEditingItem(null);
    setFormState({
      name: '',
      category: 'Mains',
      price: 15,
      description: '',
      isVeg: true,
      prepMinutes: 12,
      available: true,
    });
    setShowAddModal(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormState({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      isVeg: item.isVeg,
      prepMinutes: item.prepMinutes,
      available: item.available,
    });
    setShowAddModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    if (editingItem) {
      onUpdate({ ...formState, id: editingItem.id });
    } else {
      const res = onAdd(formState);
      if (!res.ok && res.error) {
        window.alert(res.error);
        return;
      }
    }
    setShowAddModal(false);
  };

  return (
    <div>
      <div className="floor-panel" style={{ marginBottom: 16 }}>
        <div className="toolbar" style={{ marginBottom: 12 }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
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
              placeholder="Search menu dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {menu.length} / {maxMenuItems === 999 ? '∞' : maxMenuItems} items
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreate}
              disabled={menu.length >= maxMenuItems}
            >
              <Plus size={15} /> Add Menu Item
            </button>
          </div>
        </div>

        <div className="pill-group">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${catFilter === cat ? 'active' : ''}`}
              onClick={() => setCatFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Dish</th>
              <th>Category</th>
              <th>Prep Time</th>
              <th>Price</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{item.category}</td>
                <td className="mono">{item.prepMinutes}m</td>
                <td>
                  <strong className="mono">{formatCurrency(item.price, currencySymbol)}</strong>
                </td>
                <td>
                  <button
                    type="button"
                    className={`status-badge ${item.available ? 'available' : 'billing'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    onClick={() => onToggleAvailability(item.id)}
                  >
                    {item.available ? 'Available' : 'Sold Out'}
                  </button>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              <button className="btn btn-ghost" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Item Name</label>
                  <input
                    className="input"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    autoFocus
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="select"
                      value={formState.category}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, category: e.target.value as MenuCategory }))
                      }
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Price ({currencySymbol})</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      step="0.5"
                      required
                      value={formState.price}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, price: parseFloat(e.target.value) || 0 }))
                      }
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Prep Time (mins)</label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      value={formState.prepMinutes}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, prepMinutes: parseInt(e.target.value, 10) || 1 }))
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Dietary</label>
                    <select
                      className="select"
                      value={formState.isVeg ? 'veg' : 'nonveg'}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, isVeg: e.target.value === 'veg' }))
                      }
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="nonveg">Non-Vegetarian</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={formState.description}
                    onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingItem ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
