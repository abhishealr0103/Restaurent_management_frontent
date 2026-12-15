import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChefHat,
  Clock,
  Crown,
  DollarSign,
  History,
  LayoutGrid,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { RestaurantTable, TableStatus, TableZone } from './types';
import {
  calculateBillBreakdown,
  formatCurrency,
  formatDurationShort,
} from './utils/format';
import { LoginView } from './components/LoginView';
import { TableCard } from './components/TableCard';
import { ActiveTablePanel } from './components/ActiveTablePanel';
import { SeatTableModal } from './components/SeatTableModal';
import { AddTableModal } from './components/AddTableModal';
import { OrderMenuModal } from './components/OrderMenuModal';
import { BillingModal } from './components/BillingModal';
import { HistoryView } from './components/HistoryView';
import { MenuManagerView } from './components/MenuManagerView';
import { SettingsView } from './components/SettingsView';
import { SuperadminView } from './components/SuperadminView';
import { SubscriptionModal } from './components/SubscriptionModal';

type AppTab = 'floor' | 'history' | 'menu' | 'settings';

const ZONES: Array<'All' | TableZone> = ['All', 'Main Hall', 'Window', 'Patio', 'VIP Lounge'];
const STATUS_FILTERS: Array<{ value: 'All' | TableStatus; label: string }> = [
  { value: 'All', label: 'All Tables' },
  { value: 'available', label: 'Available' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'billing', label: 'Billing Ready' },
];

const RestaurantDashboard: React.FC = () => {
  const {
    now,
    authSession,
    isImpersonating,
    activeRestaurant,
    activePlanLimits,
    isSubscriptionBlocked,
    tables,
    menu,
    history,
    settings,
    logout,
    exitImpersonation,
    changeSubscriptionPlan,
    seatTable,
    updateSessionDetails,
    addOrderItem,
    updateOrderQuantity,
    updateOrderStatus,
    markAllServed,
    removeOrderItem,
    requestBill,
    reopenTable,
    completePayment,
    cancelEmptySession,
    transferTable,
    addTable,
    deleteTable,
    addMenuItem,
    updateMenuItem,
    toggleMenuItemAvailability,
    deleteMenuItem,
    updateSettings,
    resetDemoData,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<AppTab>('floor');
  const [zoneFilter, setZoneFilter] = useState<'All' | TableZone>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TableStatus>('All');
  const [selectedTableId, setSelectedTableId] = useState<string>(() => tables[0]?.id ?? '');

  const [seatModalTable, setSeatModalTable] = useState<RestaurantTable | null>(null);
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [quotaError, setQuotaError] = useState<string | null>(null);

  useEffect(() => {
    if (!tables.some((t) => t.id === selectedTableId)) {
      setSelectedTableId(tables[0]?.id ?? '');
    }
    setShowOrderModal(false);
    setShowBillingModal(false);
    setSeatModalTable(null);
    setQuotaError(null);
  }, [activeRestaurant.id, tables, selectedTableId]);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? tables[0] ?? null,
    [tables, selectedTableId]
  );

  const availableTables = useMemo(
    () => tables.filter((t) => t.status === 'available'),
    [tables]
  );

  const filteredTables = useMemo(() => {
    return tables.filter((t) => {
      if (zoneFilter !== 'All' && t.zone !== zoneFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [tables, zoneFilter, statusFilter]);

  const floorMetrics = useMemo(() => {
    const activeTables = tables.filter((t) => t.status !== 'available' && t.session);
    const activeOrderValue = activeTables.reduce((sum, t) => {
      if (!t.session) return sum;
      return (
        sum +
        calculateBillBreakdown(
          t.session.orders,
          t.session.discountPercent,
          settings.taxRate,
          settings.serviceChargeRate,
          0
        ).totalAmount
      );
    }, 0);

    const avgActiveMs =
      activeTables.length > 0
        ? activeTables.reduce(
            (sum, t) => sum + Math.max(0, now - (t.session?.seatedAt ?? now)),
            0
          ) / activeTables.length
        : 0;

    const todayRevenue = history.reduce((sum, b) => sum + b.totalAmount, 0);

    return {
      occupiedCount: activeTables.length,
      totalTables: tables.length,
      availableCount: tables.length - activeTables.length,
      activeOrderValue,
      avgActiveMs,
      todayRevenue,
    };
  }, [tables, history, settings, now]);

  if (!authSession) {
    return <LoginView />;
  }

  const showSuperadminConsole = authSession.role === 'superadmin' && !isImpersonating;
  const daysLeft = Math.max(
    0,
    Math.ceil((activeRestaurant.subscriptionEndsAt - now) / (24 * 60 * 60 * 1000))
  );

  const handleOpenAddTable = () => {
    if (tables.length >= activePlanLimits.maxTables) {
      setQuotaError(
        `${activeRestaurant.plan} plan allows up to ${activePlanLimits.maxTables} tables. Upgrade your subscription to add more.`
      );
      setShowSubscriptionModal(true);
      return;
    }
    setQuotaError(null);
    setShowAddTableModal(true);
  };

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            {showSuperadminConsole ? <ShieldCheck size={21} /> : <ChefHat size={21} />}
          </div>
          <div>
            <div className="brand-title">
              {showSuperadminConsole ? 'TableFlow SaaS' : settings.restaurantName}
            </div>
            <div className="brand-subtitle">
              {showSuperadminConsole
                ? `Signed in as ${authSession.email}`
                : `${activeRestaurant.location} • ${activeRestaurant.ownerEmail}`}
            </div>
          </div>
        </div>

        {/* Center Navigation for Restaurant Workspace */}
        {!showSuperadminConsole && (
          <nav className="nav-tabs" aria-label="Restaurant POS Navigation">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'floor' ? 'active' : ''}`}
              onClick={() => setActiveTab('floor')}
            >
              <LayoutGrid size={15} /> Floor & Tables
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={15} /> Billing & Time Log
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <UtensilsCrossed size={15} /> Menu
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={15} /> Settings
            </button>
          </nav>
        )}

        <div className="topbar-right">
          {!showSuperadminConsole && (
            <button
              type="button"
              onClick={() => setShowSubscriptionModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: isSubscriptionBlocked ? '#991b1b' : '#1f2937',
                border: '1px solid #374151',
                color: '#fbbf24',
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
              title="View or upgrade subscription plan"
            >
              <Crown size={13} />
              {activeRestaurant.plan}
              <span style={{ color: '#d1d5db', fontWeight: 500 }}>
                • {isSubscriptionBlocked ? activeRestaurant.status : `${daysLeft}d`}
              </span>
            </button>
          )}

          <div className="live-clock-pill mono">
            <span className="pulse-dot" />
            {new Date(now).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>

          <button
            type="button"
            onClick={logout}
            className="btn btn-sm"
            style={{
              background: '#1f2937',
              borderColor: '#374151',
              color: '#f3f4f6',
            }}
            title="Sign out"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      <main className="main-content">
        {showSuperadminConsole ? (
          <SuperadminView />
        ) : (
          <>
            {/* Superadmin Impersonation Banner */}
            {isImpersonating && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 16px',
                  borderRadius: 12,
                  background: '#1e293b',
                  color: '#ffffff',
                  marginBottom: 14,
                  fontSize: 13,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={17} color="#fbbf24" />
                  <span>
                    Superadmin previewing <strong>{settings.restaurantName}</strong> ({activeRestaurant.plan} Plan)
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={exitImpersonation}
                >
                  <ArrowLeft size={14} /> Back to Superadmin Console
                </button>
              </div>
            )}

            {/* Subscription Lock Screen for Restaurant Owner if Expired or Suspended */}
            {isSubscriptionBlocked && authSession.role === 'owner' ? (
              <div
                className="floor-panel"
                style={{
                  maxWidth: 560,
                  margin: '48px auto',
                  textAlign: 'center',
                  padding: 36,
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'var(--red-soft)',
                    color: 'var(--red)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <AlertTriangle size={28} />
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>
                  {activeRestaurant.status === 'suspended'
                    ? 'Restaurant Account Suspended'
                    : 'Subscription Expired'}
                </h2>
                <p style={{ margin: '0 0 22px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {activeRestaurant.status === 'suspended'
                    ? `Access for ${settings.restaurantName} has been suspended by the platform Superadmin. Please contact support or sign in as Superadmin to reactivate.`
                    : `Your ${activeRestaurant.plan} subscription for ${settings.restaurantName} has expired. Renew or upgrade your plan to resume table management, ordering, and billing.`}
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {activeRestaurant.status !== 'suspended' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setShowSubscriptionModal(true)}
                    >
                      <Crown size={15} /> Renew / Upgrade Subscription
                    </button>
                  )}
                  <button type="button" className="btn btn-outline" onClick={logout}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                {quotaError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: 'var(--amber-soft)',
                      border: '1px solid var(--amber-border)',
                      color: '#92400e',
                      fontSize: 13,
                      fontWeight: 600,
                      marginBottom: 14,
                    }}
                  >
                    <span>{quotaError}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => setShowSubscriptionModal(true)}
                    >
                      Upgrade Plan
                    </button>
                  </div>
                )}

                {activeTab === 'floor' && (
                  <>
                    {/* Live Operational KPIs */}
                    <div className="kpi-grid">
                      <div className="kpi-card">
                        <div>
                          <div className="kpi-label">Active Tables</div>
                          <div className="kpi-value mono">
                            {floorMetrics.occupiedCount} / {floorMetrics.totalTables}
                          </div>
                          <div className="kpi-sub">
                            Plan quota: {tables.length} /{' '}
                            {activePlanLimits.maxTables === 999 ? '∞' : activePlanLimits.maxTables}
                          </div>
                        </div>
                        <div className="kpi-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
                          <LayoutGrid size={20} />
                        </div>
                      </div>

                      <div className="kpi-card">
                        <div>
                          <div className="kpi-label">Open Table Bills</div>
                          <div className="kpi-value mono">
                            {formatCurrency(floorMetrics.activeOrderValue, settings.currencySymbol)}
                          </div>
                          <div className="kpi-sub">In-progress dining total</div>
                        </div>
                        <div className="kpi-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
                          <UtensilsCrossed size={20} />
                        </div>
                      </div>

                      <div className="kpi-card">
                        <div>
                          <div className="kpi-label">Avg. Active Stay Time</div>
                          <div className="kpi-value mono">
                            {floorMetrics.avgActiveMs > 0
                              ? formatDurationShort(floorMetrics.avgActiveMs)
                              : '—'}
                          </div>
                          <div className="kpi-sub">Live seated duration</div>
                        </div>
                        <div className="kpi-icon" style={{ background: '#ede9fe', color: '#6d28d9' }}>
                          <Clock size={20} />
                        </div>
                      </div>

                      <div className="kpi-card">
                        <div>
                          <div className="kpi-label">Settled Today</div>
                          <div className="kpi-value mono">
                            {formatCurrency(floorMetrics.todayRevenue, settings.currencySymbol)}
                          </div>
                          <div className="kpi-sub">{history.length} completed payments</div>
                        </div>
                        <div className="kpi-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
                          <DollarSign size={20} />
                        </div>
                      </div>
                    </div>

                    {/* Main Floor + Active Table Panel */}
                    <div className="floor-layout">
                      <section className="floor-panel">
                        <div className="toolbar">
                          <div className="pill-group">
                            {ZONES.map((z) => (
                              <button
                                key={z}
                                type="button"
                                className={`filter-pill ${zoneFilter === z ? 'active' : ''}`}
                                onClick={() => setZoneFilter(z)}
                              >
                                {z}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            className="btn btn-dark btn-sm"
                            onClick={handleOpenAddTable}
                          >
                            <Plus size={14} /> Add Table
                          </button>
                        </div>

                        <div className="pill-group" style={{ marginBottom: 16 }}>
                          {STATUS_FILTERS.map((sf) => (
                            <button
                              key={sf.value}
                              type="button"
                              className={`filter-pill ${statusFilter === sf.value ? 'active' : ''}`}
                              onClick={() => setStatusFilter(sf.value)}
                            >
                              {sf.label}
                            </button>
                          ))}
                        </div>

                        <div className="tables-grid">
                          {filteredTables.map((table) => (
                            <TableCard
                              key={table.id}
                              table={table}
                              isSelected={selectedTable?.id === table.id}
                              now={now}
                              settings={settings}
                              onSelect={setSelectedTableId}
                            />
                          ))}
                        </div>

                        {filteredTables.length === 0 && (
                          <div
                            style={{
                              textAlign: 'center',
                              padding: 40,
                              color: 'var(--text-muted)',
                              fontSize: 13,
                            }}
                          >
                            No tables match the selected zone or status filter.
                          </div>
                        )}
                      </section>

                      <ActiveTablePanel
                        table={selectedTable}
                        availableTables={availableTables}
                        allowTableTransfer={activePlanLimits.allowTableTransfer}
                        now={now}
                        settings={settings}
                        onSeatClick={(t) => setSeatModalTable(t)}
                        onOpenMenu={() => setShowOrderModal(true)}
                        onOpenBilling={() => setShowBillingModal(true)}
                        onUpdateQty={(orderId, delta) =>
                          selectedTable && updateOrderQuantity(selectedTable.id, orderId, delta)
                        }
                        onCycleStatus={(orderId, next) =>
                          selectedTable && updateOrderStatus(selectedTable.id, orderId, next)
                        }
                        onMarkAllServed={() => selectedTable && markAllServed(selectedTable.id)}
                        onRemoveItem={(orderId) =>
                          selectedTable && removeOrderItem(selectedTable.id, orderId)
                        }
                        onRequestBill={() => selectedTable && requestBill(selectedTable.id)}
                        onReopenTable={() => selectedTable && reopenTable(selectedTable.id)}
                        onTransferTable={(toId) =>
                          selectedTable && transferTable(selectedTable.id, toId)
                        }
                        onCancelEmptySession={() =>
                          selectedTable && cancelEmptySession(selectedTable.id)
                        }
                        onDeleteAvailableTable={(id) => deleteTable(id)}
                      />
                    </div>
                  </>
                )}

                {activeTab === 'history' && (
                  <HistoryView history={history} settings={settings} />
                )}

                {activeTab === 'menu' && (
                  <MenuManagerView
                    menu={menu}
                    currencySymbol={settings.currencySymbol}
                    maxMenuItems={activePlanLimits.maxMenuItems}
                    onAdd={addMenuItem}
                    onUpdate={updateMenuItem}
                    onToggleAvailability={toggleMenuItemAvailability}
                    onDelete={deleteMenuItem}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    settings={settings}
                    onUpdate={updateSettings}
                    onResetDemo={resetDemoData}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {seatModalTable && (
        <SeatTableModal
          table={seatModalTable}
          onClose={() => setSeatModalTable(null)}
          onConfirm={(guestName, partySize, notes) => {
            seatTable(seatModalTable.id, guestName, partySize, notes);
            setSelectedTableId(seatModalTable.id);
            setSeatModalTable(null);
          }}
        />
      )}

      {showAddTableModal && (
        <AddTableModal
          onClose={() => setShowAddTableModal(false)}
          onAdd={(name, zone, capacity) => {
            const res = addTable(name, zone, capacity);
            if (!res.ok && res.error) {
              setQuotaError(res.error);
            }
          }}
        />
      )}

      {showOrderModal && selectedTable && selectedTable.session && (
        <OrderMenuModal
          table={selectedTable}
          menu={menu}
          currencySymbol={settings.currencySymbol}
          onAddItem={(item, qty, notes) => addOrderItem(selectedTable.id, item, qty, notes)}
          onClose={() => setShowOrderModal(false)}
        />
      )}

      {showBillingModal && selectedTable && (
        <BillingModal
          table={selectedTable}
          now={now}
          settings={settings}
          allowDiscountsAndTips={activePlanLimits.allowDiscountsAndTips}
          onUpdateDiscount={(discountPercent) =>
            updateSessionDetails(selectedTable.id, { discountPercent })
          }
          onCompletePayment={(method, tipAmount) =>
            completePayment(selectedTable.id, method, tipAmount)
          }
          onClose={() => setShowBillingModal(false)}
        />
      )}

      {showSubscriptionModal && (
        <SubscriptionModal
          restaurant={activeRestaurant}
          now={now}
          onSelectPlan={(plan, cycle) => {
            changeSubscriptionPlan(activeRestaurant.id, plan, cycle);
            setQuotaError(null);
          }}
          onClose={() => setShowSubscriptionModal(false)}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <RestaurantProvider>
      <RestaurantDashboard />
    </RestaurantProvider>
  );
}

export default App;
