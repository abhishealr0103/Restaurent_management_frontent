import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialTenants,
  generateTablesForNewRestaurant,
  INITIAL_MENU,
  PLAN_CATALOG,
  SUPERADMIN_CREDENTIALS,
} from '../data/seed';
import {
  AuthSession,
  BillingCycle,
  CompletedBill,
  MenuItem,
  NewRestaurantInput,
  OrderItemStatus,
  PaymentMethod,
  PlanLimits,
  RestaurantSettings,
  RestaurantTable,
  RestaurantTenant,
  SubscriptionPlan,
  TableZone,
  TenantStatus,
} from '../types';
import { calculateBillBreakdown, generateId } from '../utils/format';

const STORAGE_KEY = 'tableflow_saas_state_v2';

interface PersistedSaasState {
  restaurants: RestaurantTenant[];
  authSession: AuthSession | null;
  impersonatedRestaurantId: string | null;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface RestaurantContextValue {
  now: number;
  authSession: AuthSession | null;
  isImpersonating: boolean;
  restaurants: RestaurantTenant[];
  activeRestaurant: RestaurantTenant;
  activePlanLimits: PlanLimits;
  isSubscriptionBlocked: boolean;
  tables: RestaurantTable[];
  menu: MenuItem[];
  history: CompletedBill[];
  settings: RestaurantSettings;

  // Authentication
  loginAsSuperadmin: (email: string, password: string) => AuthResult;
  loginAsRestaurantOwner: (email: string, password: string) => AuthResult;
  logout: () => void;

  // Superadmin / SaaS Navigation & Tenant Management
  impersonateRestaurant: (restaurantId: string) => void;
  exitImpersonation: () => void;
  addRestaurant: (input: NewRestaurantInput) => RestaurantTenant;
  updateRestaurant: (
    restaurantId: string,
    updates: {
      restaurantName?: string;
      ownerName?: string;
      ownerEmail?: string;
      ownerPassword?: string;
      phone?: string;
      location?: string;
      plan?: SubscriptionPlan;
      billingCycle?: BillingCycle;
      status?: TenantStatus;
      currencySymbol?: string;
      taxRate?: number;
      serviceChargeRate?: number;
    }
  ) => void;
  setTenantStatus: (restaurantId: string, status: TenantStatus) => void;
  changeSubscriptionPlan: (
    restaurantId: string,
    plan: SubscriptionPlan,
    billingCycle: BillingCycle
  ) => void;
  renewSubscription: (restaurantId: string, days?: number) => void;
  deleteRestaurant: (restaurantId: string) => void;

  // Active Restaurant POS Operations
  seatTable: (tableId: string, guestName: string, partySize: number, notes?: string) => void;
  updateSessionDetails: (
    tableId: string,
    updates: { guestName?: string; partySize?: number; notes?: string; discountPercent?: number }
  ) => void;
  addOrderItem: (tableId: string, menuItem: MenuItem, quantity?: number, notes?: string) => void;
  updateOrderQuantity: (tableId: string, orderItemId: string, delta: number) => void;
  updateOrderStatus: (tableId: string, orderItemId: string, status: OrderItemStatus) => void;
  markAllServed: (tableId: string) => void;
  removeOrderItem: (tableId: string, orderItemId: string) => void;
  requestBill: (tableId: string) => void;
  reopenTable: (tableId: string) => void;
  completePayment: (
    tableId: string,
    paymentMethod: PaymentMethod,
    tipAmount: number
  ) => CompletedBill | null;
  cancelEmptySession: (tableId: string) => void;
  transferTable: (fromTableId: string, toTableId: string) => void;
  addTable: (name: string, zone: TableZone, capacity: number) => { ok: boolean; error?: string };
  deleteTable: (tableId: string) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => { ok: boolean; error?: string };
  updateMenuItem: (item: MenuItem) => void;
  toggleMenuItemAvailability: (menuItemId: string) => void;
  deleteMenuItem: (menuItemId: string) => void;
  updateSettings: (updates: Partial<RestaurantSettings>) => void;
  resetDemoData: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

function loadInitialSaasState(): PersistedSaasState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedSaasState>;
      if (parsed.restaurants && parsed.restaurants.length > 0) {
        return {
          restaurants: parsed.restaurants,
          authSession: parsed.authSession ?? null,
          impersonatedRestaurantId: parsed.impersonatedRestaurantId ?? null,
        };
      }
    }
  } catch {
    // Fallback to initial seed
  }

  return {
    restaurants: createInitialTenants(Date.now()),
    authSession: null,
    impersonatedRestaurantId: null,
  };
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedSaasState>(() => loadInitialSaasState());
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeRestaurantId =
    state.authSession?.role === 'owner'
      ? state.authSession.restaurantId
      : state.impersonatedRestaurantId;

  const activeRestaurant =
    state.restaurants.find((r) => r.id === activeRestaurantId) ?? state.restaurants[0];

  const isImpersonating = Boolean(
    state.authSession?.role === 'superadmin' && state.impersonatedRestaurantId
  );

  const activePlanLimits = PLAN_CATALOG[activeRestaurant.plan];

  const isSubscriptionBlocked =
    activeRestaurant.status === 'suspended' ||
    activeRestaurant.status === 'expired' ||
    activeRestaurant.subscriptionEndsAt < now;

  const updateActiveTenant = (updater: (tenant: RestaurantTenant) => RestaurantTenant) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === activeRestaurant.id ? updater(r) : r
      ),
    }));
  };

  // Authentication
  const loginAsSuperadmin = (email: string, password: string): AuthResult => {
    const cleanEmail = email.trim().toLowerCase();
    if (
      cleanEmail !== SUPERADMIN_CREDENTIALS.email.toLowerCase() ||
      password !== SUPERADMIN_CREDENTIALS.password
    ) {
      return { ok: false, error: 'Invalid superadmin email or password.' };
    }
    setState((prev) => ({
      ...prev,
      authSession: {
        role: 'superadmin',
        email: SUPERADMIN_CREDENTIALS.email,
        name: SUPERADMIN_CREDENTIALS.name,
      },
      impersonatedRestaurantId: null,
    }));
    return { ok: true };
  };

  const loginAsRestaurantOwner = (email: string, password: string): AuthResult => {
    const cleanEmail = email.trim().toLowerCase();
    const tenant = state.restaurants.find(
      (r) => r.ownerEmail.toLowerCase() === cleanEmail && r.ownerPassword === password
    );
    if (!tenant) {
      return { ok: false, error: 'Invalid restaurant admin email or password.' };
    }
    setState((prev) => ({
      ...prev,
      authSession: {
        role: 'owner',
        email: tenant.ownerEmail,
        name: tenant.ownerName,
        restaurantId: tenant.id,
      },
      impersonatedRestaurantId: null,
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      authSession: null,
      impersonatedRestaurantId: null,
    }));
  };

  // Superadmin / SaaS Actions
  const impersonateRestaurant = (restaurantId: string) => {
    if (state.authSession?.role !== 'superadmin') return;
    setState((prev) => ({
      ...prev,
      impersonatedRestaurantId: prev.restaurants.some((r) => r.id === restaurantId)
        ? restaurantId
        : null,
    }));
  };

  const exitImpersonation = () => {
    setState((prev) => ({
      ...prev,
      impersonatedRestaurantId: null,
    }));
  };

  const addRestaurant = (input: NewRestaurantInput): RestaurantTenant => {
    const nowTs = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const planInfo = PLAN_CATALOG[input.plan];
    const monthlyEquivalent =
      input.billingCycle === 'yearly'
        ? Math.round(planInfo.yearlyPrice / 12)
        : planInfo.monthlyPrice;

    const durationDays =
      input.status === 'trial' ? 14 : input.billingCycle === 'yearly' ? 365 : 30;

    const cappedTables = Math.min(planInfo.maxTables, Math.max(1, input.initialTableCount));

    const tenant: RestaurantTenant = {
      id: generateId('rest'),
      ownerName: input.ownerName.trim() || 'Restaurant Owner',
      ownerEmail: input.ownerEmail.trim() || `owner_${Date.now().toString(36)}@restaurant.com`,
      ownerPassword: input.ownerPassword.trim() || 'owner123',
      phone: input.phone.trim() || '—',
      location: input.location.trim() || 'Main Street',
      plan: input.plan,
      billingCycle: input.billingCycle,
      monthlyPrice: monthlyEquivalent,
      status: input.status,
      subscriptionEndsAt:
        input.status === 'expired' ? nowTs - day : nowTs + durationDays * day,
      createdAt: nowTs,
      settings: {
        restaurantName: input.restaurantName.trim(),
        currencySymbol: input.currencySymbol,
        taxRate: Math.max(0, input.taxRate),
        serviceChargeRate: Math.max(0, input.serviceChargeRate),
        longStayWarningMinutes: 60,
        longStayCriticalMinutes: 90,
      },
      tables: generateTablesForNewRestaurant(cappedTables),
      menu: input.includeStarterMenu
        ? INITIAL_MENU.slice(0, planInfo.maxMenuItems).map((m) => ({
            ...m,
            id: generateId('menu'),
          }))
        : [],
      history: [],
      nextBillNumber: 1001,
    };

    setState((prev) => ({
      ...prev,
      restaurants: [tenant, ...prev.restaurants],
    }));

    return tenant;
  };

  const updateRestaurant: RestaurantContextValue['updateRestaurant'] = (
    restaurantId,
    updates
  ) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) => {
        if (r.id !== restaurantId) return r;
        const nextPlan = updates.plan ?? r.plan;
        const nextCycle = updates.billingCycle ?? r.billingCycle;
        const planInfo = PLAN_CATALOG[nextPlan];
        const monthlyPrice =
          nextCycle === 'yearly'
            ? Math.round(planInfo.yearlyPrice / 12)
            : planInfo.monthlyPrice;

        return {
          ...r,
          ownerName: updates.ownerName ?? r.ownerName,
          ownerEmail: updates.ownerEmail ?? r.ownerEmail,
          ownerPassword:
            updates.ownerPassword && updates.ownerPassword.trim()
              ? updates.ownerPassword.trim()
              : r.ownerPassword,
          phone: updates.phone ?? r.phone,
          location: updates.location ?? r.location,
          plan: nextPlan,
          billingCycle: nextCycle,
          monthlyPrice,
          status: updates.status ?? r.status,
          settings: {
            ...r.settings,
            restaurantName: updates.restaurantName ?? r.settings.restaurantName,
            currencySymbol: updates.currencySymbol ?? r.settings.currencySymbol,
            taxRate: updates.taxRate ?? r.settings.taxRate,
            serviceChargeRate: updates.serviceChargeRate ?? r.settings.serviceChargeRate,
          },
        };
      }),
    }));
  };

  const setTenantStatus = (restaurantId: string, status: TenantStatus) => {
    const day = 24 * 60 * 60 * 1000;
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) => {
        if (r.id !== restaurantId) return r;
        let nextEndsAt = r.subscriptionEndsAt;
        if (status === 'expired') {
          nextEndsAt = Date.now() - day;
        } else if (status === 'active' && r.subscriptionEndsAt < Date.now()) {
          nextEndsAt = Date.now() + 30 * day;
        }
        return { ...r, status, subscriptionEndsAt: nextEndsAt };
      }),
    }));
  };

  const changeSubscriptionPlan = (
    restaurantId: string,
    plan: SubscriptionPlan,
    billingCycle: BillingCycle
  ) => {
    const day = 24 * 60 * 60 * 1000;
    const planInfo = PLAN_CATALOG[plan];
    const monthlyPrice =
      billingCycle === 'yearly'
        ? Math.round(planInfo.yearlyPrice / 12)
        : planInfo.monthlyPrice;
    const durationDays = billingCycle === 'yearly' ? 365 : 30;

    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === restaurantId
          ? {
              ...r,
              plan,
              billingCycle,
              monthlyPrice,
              status: 'active',
              subscriptionEndsAt: Date.now() + durationDays * day,
            }
          : r
      ),
    }));
  };

  const renewSubscription = (restaurantId: string, days = 30) => {
    const dayMs = 24 * 60 * 60 * 1000;
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) => {
        if (r.id !== restaurantId) return r;
        const base = Math.max(Date.now(), r.subscriptionEndsAt);
        return {
          ...r,
          status: 'active',
          subscriptionEndsAt: base + days * dayMs,
        };
      }),
    }));
  };

  const deleteRestaurant = (restaurantId: string) => {
    setState((prev) => {
      if (prev.restaurants.length <= 1) return prev;
      const remaining = prev.restaurants.filter((r) => r.id !== restaurantId);
      const nextImpersonated =
        prev.impersonatedRestaurantId === restaurantId ? null : prev.impersonatedRestaurantId;
      return {
        ...prev,
        restaurants: remaining,
        impersonatedRestaurantId: nextImpersonated,
      };
    });
  };

  // Active Restaurant POS Operations
  const seatTable = (tableId: string, guestName: string, partySize: number, notes?: string) => {
    const seatedAt = Date.now();
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) =>
        t.id === tableId && t.status === 'available'
          ? {
              ...t,
              status: 'occupied',
              session: {
                id: generateId('ses'),
                guestName: guestName.trim() || 'Walk-in Guest',
                partySize: Math.max(1, partySize),
                seatedAt,
                orders: [],
                discountPercent: 0,
                notes: notes?.trim() || undefined,
              },
            }
          : t
      ),
    }));
  };

  const updateSessionDetails = (
    tableId: string,
    updates: { guestName?: string; partySize?: number; notes?: string; discountPercent?: number }
  ) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return {
          ...t,
          session: {
            ...t.session,
            ...updates,
          },
        };
      }),
    }));
  };

  const addOrderItem = (tableId: string, menuItem: MenuItem, quantity = 1, notes?: string) => {
    const addedAt = Date.now();
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;

        const cleanNotes = notes?.trim() || undefined;
        const existingIdx = t.session.orders.findIndex(
          (o) =>
            o.menuItemId === menuItem.id &&
            o.status === 'ordered' &&
            (o.notes || '') === (cleanNotes || '')
        );

        const nextOrders = [...t.session.orders];
        if (existingIdx >= 0) {
          const existing = nextOrders[existingIdx];
          nextOrders[existingIdx] = {
            ...existing,
            quantity: existing.quantity + quantity,
          };
        } else {
          nextOrders.push({
            id: generateId('ord'),
            menuItemId: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity,
            notes: cleanNotes,
            status: 'ordered',
            addedAt,
          });
        }

        return {
          ...t,
          status: t.status === 'billing' ? 'occupied' : t.status,
          session: {
            ...t.session,
            orders: nextOrders,
          },
        };
      }),
    }));
  };

  const updateOrderQuantity = (tableId: string, orderItemId: string, delta: number) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        const nextOrders = t.session.orders
          .map((item) =>
            item.id === orderItemId ? { ...item, quantity: item.quantity + delta } : item
          )
          .filter((item) => item.quantity > 0);
        return {
          ...t,
          session: {
            ...t.session,
            orders: nextOrders,
          },
        };
      }),
    }));
  };

  const updateOrderStatus = (tableId: string, orderItemId: string, status: OrderItemStatus) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return {
          ...t,
          session: {
            ...t.session,
            orders: t.session.orders.map((item) =>
              item.id === orderItemId ? { ...item, status } : item
            ),
          },
        };
      }),
    }));
  };

  const markAllServed = (tableId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return {
          ...t,
          session: {
            ...t.session,
            orders: t.session.orders.map((item) => ({ ...item, status: 'served' })),
          },
        };
      }),
    }));
  };

  const removeOrderItem = (tableId: string, orderItemId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return {
          ...t,
          session: {
            ...t.session,
            orders: t.session.orders.filter((item) => item.id !== orderItemId),
          },
        };
      }),
    }));
  };

  const requestBill = (tableId: string) => {
    const billRequestedAt = Date.now();
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return {
          ...t,
          status: 'billing',
          session: {
            ...t.session,
            billRequestedAt: t.session.billRequestedAt ?? billRequestedAt,
          },
        };
      }),
    }));
  };

  const reopenTable = (tableId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) => {
        if (t.id !== tableId || !t.session) return t;
        return { ...t, status: 'occupied' };
      }),
    }));
  };

  const completePayment = (
    tableId: string,
    paymentMethod: PaymentMethod,
    tipAmount: number
  ): CompletedBill | null => {
    const targetTable = activeRestaurant.tables.find((t) => t.id === tableId);
    if (!targetTable || !targetTable.session) return null;

    const paidAt = Date.now();
    const session = targetTable.session;
    const durationMs = Math.max(1000, paidAt - session.seatedAt);
    const breakdown = calculateBillBreakdown(
      session.orders,
      session.discountPercent,
      activeRestaurant.settings.taxRate,
      activeRestaurant.settings.serviceChargeRate,
      tipAmount
    );

    const completedBill: CompletedBill = {
      id: generateId('bill'),
      billNumber: `INV-${activeRestaurant.nextBillNumber}`,
      tableId: targetTable.id,
      tableName: targetTable.name,
      zone: targetTable.zone,
      guestName: session.guestName,
      partySize: session.partySize,
      seatedAt: session.seatedAt,
      paidAt,
      durationMs,
      items: session.orders,
      subtotal: Number(breakdown.subtotal.toFixed(2)),
      discountPercent: session.discountPercent,
      discountAmount: Number(breakdown.discountAmount.toFixed(2)),
      taxRate: activeRestaurant.settings.taxRate,
      taxAmount: Number(breakdown.taxAmount.toFixed(2)),
      serviceChargeRate: activeRestaurant.settings.serviceChargeRate,
      serviceChargeAmount: Number(breakdown.serviceChargeAmount.toFixed(2)),
      tipAmount: Number(breakdown.tipAmount.toFixed(2)),
      totalAmount: Number(breakdown.totalAmount.toFixed(2)),
      paymentMethod,
    };

    updateActiveTenant((tenant) => ({
      ...tenant,
      nextBillNumber: tenant.nextBillNumber + 1,
      history: [completedBill, ...tenant.history],
      tables: tenant.tables.map((t) =>
        t.id === tableId ? { ...t, status: 'available', session: null } : t
      ),
    }));

    return completedBill;
  };

  const cancelEmptySession = (tableId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.map((t) =>
        t.id === tableId ? { ...t, status: 'available', session: null } : t
      ),
    }));
  };

  const transferTable = (fromTableId: string, toTableId: string) => {
    if (fromTableId === toTableId) return;
    if (!activePlanLimits.allowTableTransfer) return;
    updateActiveTenant((tenant) => {
      const source = tenant.tables.find((t) => t.id === fromTableId);
      const dest = tenant.tables.find((t) => t.id === toTableId);
      if (!source || !source.session || !dest || dest.status !== 'available') return tenant;

      return {
        ...tenant,
        tables: tenant.tables.map((t) => {
          if (t.id === fromTableId) return { ...t, status: 'available', session: null };
          if (t.id === toTableId) return { ...t, status: source.status, session: source.session };
          return t;
        }),
      };
    });
  };

  const addTable = (name: string, zone: TableZone, capacity: number) => {
    if (activeRestaurant.tables.length >= activePlanLimits.maxTables) {
      return {
        ok: false,
        error: `${activeRestaurant.plan} plan allows up to ${activePlanLimits.maxTables} tables. Upgrade your subscription to add more.`,
      };
    }
    const newTable: RestaurantTable = {
      id: generateId('tbl'),
      name: name.trim(),
      zone,
      capacity: Math.max(1, capacity),
      status: 'available',
      session: null,
    };
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: [...tenant.tables, newTable],
    }));
    return { ok: true };
  };

  const deleteTable = (tableId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      tables: tenant.tables.filter((t) => !(t.id === tableId && t.status === 'available')),
    }));
  };

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    if (activeRestaurant.menu.length >= activePlanLimits.maxMenuItems) {
      return {
        ok: false,
        error: `${activeRestaurant.plan} plan allows up to ${activePlanLimits.maxMenuItems} menu items. Upgrade your subscription to add more.`,
      };
    }
    updateActiveTenant((tenant) => ({
      ...tenant,
      menu: [...tenant.menu, { ...item, id: generateId('menu') }],
    }));
    return { ok: true };
  };

  const updateMenuItem = (updated: MenuItem) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      menu: tenant.menu.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const toggleMenuItemAvailability = (menuItemId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      menu: tenant.menu.map((m) =>
        m.id === menuItemId ? { ...m, available: !m.available } : m
      ),
    }));
  };

  const deleteMenuItem = (menuItemId: string) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      menu: tenant.menu.filter((m) => m.id !== menuItemId),
    }));
  };

  const updateSettings = (updates: Partial<RestaurantSettings>) => {
    updateActiveTenant((tenant) => ({
      ...tenant,
      settings: { ...tenant.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    const seeded = createInitialTenants(Date.now());
    setState({
      restaurants: seeded,
      authSession: state.authSession,
      impersonatedRestaurantId: null,
    });
  };

  return (
    <RestaurantContext.Provider
      value={{
        now,
        authSession: state.authSession,
        isImpersonating,
        restaurants: state.restaurants,
        activeRestaurant,
        activePlanLimits,
        isSubscriptionBlocked,
        tables: activeRestaurant.tables,
        menu: activeRestaurant.menu,
        history: activeRestaurant.history,
        settings: activeRestaurant.settings,
        loginAsSuperadmin,
        loginAsRestaurantOwner,
        logout,
        impersonateRestaurant,
        exitImpersonation,
        addRestaurant,
        updateRestaurant,
        setTenantStatus,
        changeSubscriptionPlan,
        renewSubscription,
        deleteRestaurant,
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
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return ctx;
}
