import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  ExternalLink,
  MapPin,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { PLAN_CATALOG } from '../data/seed';
import {
  RestaurantTenant,
  SubscriptionPlan,
  TenantStatus,
} from '../types';
import {
  formatCurrency,
  formatDurationShort,
} from '../utils/format';
import { RestaurantModal } from './RestaurantModal';

export const SuperadminView: React.FC = () => {
  const {
    restaurants,
    now,
    impersonateRestaurant,
    addRestaurant,
    updateRestaurant,
    setTenantStatus,
    renewSubscription,
    deleteRestaurant,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TenantStatus>('All');
  const [planFilter, setPlanFilter] = useState<'All' | SubscriptionPlan>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<RestaurantTenant | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const filteredRestaurants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (planFilter !== 'All' && r.plan !== planFilter) return false;
      if (
        q &&
        !r.settings.restaurantName.toLowerCase().includes(q) &&
        !r.ownerName.toLowerCase().includes(q) &&
        !r.ownerEmail.toLowerCase().includes(q) &&
        !r.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [restaurants, search, statusFilter, planFilter]);

  const saasStats = useMemo(() => {
    const activeCount = restaurants.filter((r) => r.status === 'active').length;
    const trialCount = restaurants.filter((r) => r.status === 'trial').length;
    const mrr = restaurants
      .filter((r) => r.status === 'active')
      .reduce((sum, r) => sum + r.monthlyPrice, 0);

    let totalTables = 0;
    let occupiedTables = 0;
    let activeGuests = 0;
    let settledBillsCount = 0;

    restaurants.forEach((r) => {
      totalTables += r.tables.length;
      settledBillsCount += r.history.length;
      r.tables.forEach((t) => {
        if (t.status !== 'available' && t.session) {
          occupiedTables += 1;
          activeGuests += t.session.partySize;
        }
      });
    });

    return {
      totalRestaurants: restaurants.length,
      activeCount,
      trialCount,
      mrr,
      totalTables,
      occupiedTables,
      activeGuests,
      settledBillsCount,
    };
  }, [restaurants]);

  return (
    <div>
      {/* Superadmin Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #111827 0%, #1e293b 100%)',
          color: '#ffffff',
          borderRadius: 16,
          padding: '20px 24px',
          marginBottom: 20,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#fbbf24',
              marginBottom: 6,
            }}
          >
            <Building2 size={14} /> SaaS Superadmin Console
          </div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
            Multi-Restaurant Subscription & Tenant Control
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#cbd5e1' }}>
            Onboard restaurants with dedicated admin logins, manage subscription renewals, monitor live tables, and inspect any restaurant POS.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '11px 18px', fontSize: 14 }}
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={17} /> Add Restaurant
        </button>
      </div>

      {toastMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--green-soft)',
            border: '1px solid var(--green-border)',
            color: '#065f46',
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          <CheckCircle2 size={16} />
          {toastMsg}
        </div>
      )}

      {/* Platform KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Registered Restaurants</div>
            <div className="kpi-value mono">{saasStats.totalRestaurants}</div>
            <div className="kpi-sub">
              {saasStats.activeCount} active • {saasStats.trialCount} trial
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
            <Building2 size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">SaaS Monthly MRR</div>
            <div className="kpi-value mono">${saasStats.mrr}</div>
            <div className="kpi-sub">Active paid subscriptions</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
            <DollarSign size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Live Floor Occupancy</div>
            <div className="kpi-value mono">
              {saasStats.occupiedTables} / {saasStats.totalTables}
            </div>
            <div className="kpi-sub">{saasStats.activeGuests} guests seated right now</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
            <Users size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Platform Bills Settled</div>
            <div className="kpi-value mono">{saasStats.settledBillsCount}</div>
            <div className="kpi-sub">Tracked with full table time</div>
          </div>
          <div className="kpi-icon" style={{ background: '#ede9fe', color: '#6d28d9' }}>
            <Clock size={20} />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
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
              placeholder="Search restaurant, owner, email, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <div className="pill-group">
              {(['All', 'active', 'trial', 'expired', 'suspended'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'All' ? 'All Status' : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>

            <select
              className="select"
              style={{ width: 150, padding: '6px 10px', fontSize: 12 }}
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as 'All' | SubscriptionPlan)}
            >
              <option value="All">All Plans</option>
              <option value="Starter">Starter ($49)</option>
              <option value="Growth">Growth ($99)</option>
              <option value="Enterprise">Enterprise ($199)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Restaurants Directory Table */}
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>Admin Login & Contact</th>
              <th>Subscription Plan</th>
              <th>Status & Renewal</th>
              <th>Tables / Quota</th>
              <th>Revenue & Stay</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRestaurants.map((tenant) => {
              const occupied = tenant.tables.filter(
                (t) => t.status !== 'available' && t.session
              );
              const settledRev = tenant.history.reduce((s, b) => s + b.totalAmount, 0);
              const avgStayMs =
                tenant.history.length > 0
                  ? tenant.history.reduce((s, b) => s + b.durationMs, 0) / tenant.history.length
                  : occupied.length > 0
                    ? occupied.reduce(
                        (s, t) => s + Math.max(0, now - (t.session?.seatedAt ?? now)),
                        0
                      ) / occupied.length
                    : 0;

              const planLimits = PLAN_CATALOG[tenant.plan];
              const daysLeft = Math.ceil(
                (tenant.subscriptionEndsAt - now) / (24 * 60 * 60 * 1000)
              );

              const statusBadgeClass =
                tenant.status === 'active'
                  ? 'available'
                  : tenant.status === 'trial'
                    ? 'occupied'
                    : 'billing';

              return (
                <tr key={tenant.id}>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {tenant.settings.restaurantName}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        marginTop: 2,
                      }}
                    >
                      <MapPin size={11} /> {tenant.location}
                    </div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{tenant.ownerName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {tenant.ownerEmail}
                    </div>
                    <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      pw: {tenant.ownerPassword}
                    </div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {tenant.plan} ({tenant.billingCycle})
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      ${tenant.monthlyPrice}/mo eq.
                    </div>
                  </td>

                  <td>
                    <span className={`status-badge ${statusBadgeClass}`}>
                      {tenant.status.charAt(0).toUpperCase() + tenant.status.slice(1)}
                    </span>
                    <div style={{ fontSize: 11, color: daysLeft <= 0 ? 'var(--red)' : 'var(--text-muted)', marginTop: 3 }}>
                      {daysLeft <= 0 ? 'Expired' : `${daysLeft}d left`}
                    </div>
                  </td>

                  <td>
                    <div className="mono" style={{ fontWeight: 600 }}>
                      {occupied.length} busy / {tenant.tables.length} tables
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Quota: {tenant.tables.length}/{planLimits.maxTables === 999 ? '∞' : planLimits.maxTables} tables
                    </div>
                  </td>

                  <td>
                    <div className="mono" style={{ fontWeight: 700 }}>
                      {formatCurrency(settledRev, tenant.settings.currencySymbol)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Avg stay: {avgStayMs > 0 ? formatDurationShort(avgStayMs) : '—'}
                    </div>
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => impersonateRestaurant(tenant.id)}
                        title="Open this restaurant's POS"
                      >
                        <ExternalLink size={13} /> Open POS
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        style={{ color: 'var(--green)' }}
                        onClick={() => {
                          renewSubscription(tenant.id, 30);
                          showToast(`Extended ${tenant.settings.restaurantName} subscription by +30 days.`);
                        }}
                        title="Renew subscription (+30 days)"
                      >
                        <RefreshCw size={13} /> +30d
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => setEditingTenant(tenant)}
                        title="Edit restaurant & subscription"
                      >
                        <Edit3 size={13} />
                      </button>

                      {tenant.status === 'suspended' || tenant.status === 'expired' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          style={{ color: 'var(--green)' }}
                          onClick={() => {
                            setTenantStatus(tenant.id, 'active');
                            showToast(`${tenant.settings.restaurantName} activated.`);
                          }}
                          title="Activate restaurant"
                        >
                          <PlayCircle size={13} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          style={{ color: 'var(--amber)' }}
                          onClick={() => {
                            setTenantStatus(tenant.id, 'suspended');
                            showToast(`${tenant.settings.restaurantName} suspended.`);
                          }}
                          title="Suspend restaurant"
                        >
                          <PauseCircle size={13} />
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-sm btn-danger-outline"
                        disabled={restaurants.length <= 1}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Delete "${tenant.settings.restaurantName}" and all its tables/orders?`
                            )
                          ) {
                            deleteRestaurant(tenant.id);
                            showToast(`Removed ${tenant.settings.restaurantName}.`);
                          }
                        }}
                        title={
                          restaurants.length <= 1
                            ? 'At least one restaurant must remain'
                            : 'Delete restaurant'
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredRestaurants.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                  No restaurants match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Restaurant Modal */}
      {showAddModal && (
        <RestaurantModal
          onClose={() => setShowAddModal(false)}
          onCreate={(input, openImmediately) => {
            const created = addRestaurant(input);
            if (openImmediately) {
              impersonateRestaurant(created.id);
            } else {
              showToast(
                `Added "${created.settings.restaurantName}" (Login: ${created.ownerEmail} / ${created.ownerPassword}).`
              );
            }
          }}
        />
      )}

      {/* Edit Restaurant Modal */}
      {editingTenant && (
        <RestaurantModal
          existing={editingTenant}
          onClose={() => setEditingTenant(null)}
          onCreate={() => {}}
          onUpdate={(id, updates) => {
            updateRestaurant(id, updates);
            showToast(`Updated "${updates.restaurantName}".`);
          }}
        />
      )}
    </div>
  );
};
