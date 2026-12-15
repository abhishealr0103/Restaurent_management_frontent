import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { RestaurantSettings } from '../types';

interface SettingsViewProps {
  settings: RestaurantSettings;
  onUpdate: (updates: Partial<RestaurantSettings>) => void;
  onResetDemo: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdate,
  onResetDemo,
}) => {
  const [draft, setDraft] = useState<RestaurantSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(draft);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="floor-panel">
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>Restaurant & Billing Settings</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted)' }}>
          Configure tax rates, service charges, currency, and table stay alert thresholds.
        </p>

        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Restaurant Name</label>
              <input
                className="input"
                type="text"
                value={draft.restaurantName}
                onChange={(e) => setDraft((d) => ({ ...d, restaurantName: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Currency Symbol</label>
              <select
                className="select"
                value={draft.currencySymbol}
                onChange={(e) => setDraft((d) => ({ ...d, currencySymbol: e.target.value }))}
              >
                <option value="$">$ (USD)</option>
                <option value="₹">₹ (INR)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Tax / GST Rate (%)</label>
              <input
                className="input"
                type="number"
                min={0}
                max={40}
                step="0.5"
                value={draft.taxRate}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, taxRate: Math.max(0, parseFloat(e.target.value) || 0) }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Service Charge (%)</label>
              <input
                className="input"
                type="number"
                min={0}
                max={30}
                step="0.5"
                value={draft.serviceChargeRate}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    serviceChargeRate: Math.max(0, parseFloat(e.target.value) || 0),
                  }))
                }
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Amber Stay Warning (minutes)</label>
              <input
                className="input"
                type="number"
                min={10}
                max={240}
                value={draft.longStayWarningMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    longStayWarningMinutes: Math.max(5, parseInt(e.target.value, 10) || 60),
                  }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Red Stay Alert (minutes)</label>
              <input
                className="input"
                type="number"
                min={15}
                max={360}
                value={draft.longStayCriticalMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    longStayCriticalMinutes: Math.max(10, parseInt(e.target.value, 10) || 90),
                  }))
                }
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingTop: 14,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => {
                if (window.confirm('Reset all tables, timers, menu, and billing history to demo data?')) {
                  onResetDemo();
                }
              }}
            >
              <RotateCcw size={15} /> Reset Demo Data
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {savedToast && (
                <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>
                  ✓ Settings saved
                </span>
              )}
              <button type="submit" className="btn btn-primary">
                <Save size={15} /> Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
