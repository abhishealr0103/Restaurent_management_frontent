import React, { useState } from 'react';
import { Store, X } from 'lucide-react';
import { PLAN_CATALOG } from '../data/seed';
import {
  BillingCycle,
  NewRestaurantInput,
  RestaurantTenant,
  SubscriptionPlan,
  TenantStatus,
} from '../types';

interface RestaurantModalProps {
  existing?: RestaurantTenant | null;
  onClose: () => void;
  onCreate: (input: NewRestaurantInput, openImmediately: boolean) => void;
  onUpdate?: (
    restaurantId: string,
    updates: {
      restaurantName: string;
      ownerName: string;
      ownerEmail: string;
      ownerPassword?: string;
      phone: string;
      location: string;
      plan: SubscriptionPlan;
      billingCycle: BillingCycle;
      status: TenantStatus;
      currencySymbol: string;
      taxRate: number;
      serviceChargeRate: number;
    }
  ) => void;
}

const PLANS: SubscriptionPlan[] = ['Starter', 'Growth', 'Enterprise'];
const STATUSES: TenantStatus[] = ['active', 'trial', 'expired', 'suspended'];

export const RestaurantModal: React.FC<RestaurantModalProps> = ({
  existing,
  onClose,
  onCreate,
  onUpdate,
}) => {
  const [restaurantName, setRestaurantName] = useState(
    existing?.settings.restaurantName ?? ''
  );
  const [ownerName, setOwnerName] = useState(existing?.ownerName ?? '');
  const [ownerEmail, setOwnerEmail] = useState(existing?.ownerEmail ?? '');
  const [ownerPassword, setOwnerPassword] = useState(
    existing ? '' : 'owner123'
  );
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [plan, setPlan] = useState<SubscriptionPlan>(existing?.plan ?? 'Growth');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    existing?.billingCycle ?? 'monthly'
  );
  const [status, setStatus] = useState<TenantStatus>(existing?.status ?? 'active');
  const [currencySymbol, setCurrencySymbol] = useState(
    existing?.settings.currencySymbol ?? '$'
  );
  const [taxRate, setTaxRate] = useState(existing?.settings.taxRate ?? 8.5);
  const [serviceChargeRate, setServiceChargeRate] = useState(
    existing?.settings.serviceChargeRate ?? 5
  );
  const [initialTableCount, setInitialTableCount] = useState(6);
  const [includeStarterMenu, setIncludeStarterMenu] = useState(true);

  const isEditing = Boolean(existing);
  const selectedPlanInfo = PLAN_CATALOG[plan];

  const handleSubmit = (e: React.FormEvent, openImmediately = false) => {
    e.preventDefault();
    if (!restaurantName.trim()) return;

    if (isEditing && existing && onUpdate) {
      onUpdate(existing.id, {
        restaurantName: restaurantName.trim(),
        ownerName: ownerName.trim() || 'Restaurant Owner',
        ownerEmail: ownerEmail.trim() || 'owner@restaurant.com',
        ownerPassword: ownerPassword.trim() || undefined,
        phone: phone.trim() || '—',
        location: location.trim() || 'Main Street',
        plan,
        billingCycle,
        status,
        currencySymbol,
        taxRate,
        serviceChargeRate,
      });
      onClose();
      return;
    }

    onCreate(
      {
        restaurantName: restaurantName.trim(),
        ownerName: ownerName.trim() || 'Restaurant Owner',
        ownerEmail: ownerEmail.trim() || 'owner@restaurant.com',
        ownerPassword: ownerPassword.trim() || 'owner123',
        phone: phone.trim() || '—',
        location: location.trim() || 'Main Street',
        plan,
        billingCycle,
        status,
        currencySymbol,
        taxRate,
        serviceChargeRate,
        initialTableCount,
        includeStarterMenu,
      },
      openImmediately
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Store size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {isEditing ? `Edit ${existing?.settings.restaurantName}` : 'Add New Restaurant Tenant'}
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {isEditing
                  ? 'Update restaurant admin login, subscription plan, or billing configuration'
                  : 'Create restaurant admin login credentials & provision subscription workspace'}
              </div>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e, false)}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Restaurant Name *</label>
                <input
                  className="input"
                  type="text"
                  required
                  placeholder="e.g. Saffron & Oak Bistro"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">City / Location</label>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. Midtown, Chicago"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Owner / Admin Name</label>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. Priya Nair"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="input"
                  type="text"
                  placeholder="+1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Restaurant Admin Login Email *</label>
                <input
                  className="input"
                  type="email"
                  required
                  placeholder="owner@restaurant.com"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  {isEditing ? 'New Login Password (leave blank to keep)' : 'Admin Login Password *'}
                </label>
                <input
                  className="input"
                  type="text"
                  required={!isEditing}
                  placeholder={isEditing ? 'Unchanged' : 'owner123'}
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Subscription Plan</label>
                <select
                  className="select"
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                >
                  {PLANS.map((p) => (
                    <option key={p} value={p}>
                      {p} (${PLAN_CATALOG[p].monthlyPrice}/mo • {PLAN_CATALOG[p].maxTables === 999 ? 'Unlimited' : `Max ${PLAN_CATALOG[p].maxTables}`} tables)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Billing Cycle</label>
                <select
                  className="select"
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                >
                  <option value="monthly">Monthly (${selectedPlanInfo.monthlyPrice}/mo)</option>
                  <option value="yearly">Yearly (${selectedPlanInfo.yearlyPrice}/yr)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Subscription Status</label>
                <select
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TenantStatus)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Currency</label>
                <select
                  className="select"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                >
                  <option value="$">$ (USD)</option>
                  <option value="₹">₹ (INR)</option>
                  <option value="€">€ (EUR)</option>
                  <option value="£">£ (GBP)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Tax Rate (%)</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  max={40}
                  step="0.5"
                  value={taxRate}
                  onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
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
                  value={serviceChargeRate}
                  onChange={(e) => setServiceChargeRate(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            {!isEditing && (
              <div
                style={{
                  background: 'var(--bg-muted)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: 14,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1.5fr',
                  gap: 14,
                  alignItems: 'center',
                }}
              >
                <div>
                  <label className="form-label">
                    Initial Tables (Max {selectedPlanInfo.maxTables})
                  </label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    max={selectedPlanInfo.maxTables}
                    value={Math.min(initialTableCount, selectedPlanInfo.maxTables)}
                    onChange={(e) =>
                      setInitialTableCount(
                        Math.min(
                          selectedPlanInfo.maxTables,
                          Math.max(1, parseInt(e.target.value, 10) || 4)
                        )
                      )
                    }
                  />
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                    marginTop: 14,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={includeStarterMenu}
                    onChange={(e) => setIncludeStarterMenu(e.target.checked)}
                  />
                  Pre-load 15 starter food & beverage menu items
                </label>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            {isEditing ? (
              <button type="submit" className="btn btn-primary" disabled={!restaurantName.trim()}>
                Save Restaurant
              </button>
            ) : (
              <>
                <button type="submit" className="btn btn-dark" disabled={!restaurantName.trim()}>
                  Add Restaurant
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!restaurantName.trim()}
                  onClick={(e) => handleSubmit(e, true)}
                >
                  Add & Open POS →
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
