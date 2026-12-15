export type TableStatus = 'available' | 'occupied' | 'billing';

export type TableZone = 'Main Hall' | 'Window' | 'Patio' | 'VIP Lounge';

export type OrderItemStatus = 'ordered' | 'preparing' | 'served';

export type MenuCategory = 'Starters' | 'Mains' | 'Sides' | 'Desserts' | 'Beverages';

export type PaymentMethod = 'Cash' | 'Card' | 'UPI / QR';

export type SubscriptionPlan = 'Starter' | 'Growth' | 'Enterprise';

export type BillingCycle = 'monthly' | 'yearly';

export type TenantStatus = 'active' | 'trial' | 'expired' | 'suspended';

export type PortalRole = 'superadmin' | 'owner';

export interface PlanLimits {
  name: SubscriptionPlan;
  monthlyPrice: number;
  yearlyPrice: number;
  maxTables: number;
  maxMenuItems: number;
  allowTableTransfer: boolean;
  allowDiscountsAndTips: boolean;
  description: string;
  features: string[];
}

export interface AuthSession {
  role: PortalRole;
  email: string;
  name: string;
  restaurantId?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  isVeg: boolean;
  prepMinutes: number;
  available: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  status: OrderItemStatus;
  addedAt: number;
}

export interface TableSession {
  id: string;
  guestName: string;
  partySize: number;
  seatedAt: number;
  billRequestedAt?: number;
  orders: OrderItem[];
  discountPercent: number;
  notes?: string;
}

export interface RestaurantTable {
  id: string;
  name: string;
  zone: TableZone;
  capacity: number;
  status: TableStatus;
  session: TableSession | null;
}

export interface BillBreakdown {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  serviceChargeAmount: number;
  tipAmount: number;
  totalAmount: number;
}

export interface CompletedBill {
  id: string;
  billNumber: string;
  tableId: string;
  tableName: string;
  zone: TableZone;
  guestName: string;
  partySize: number;
  seatedAt: number;
  paidAt: number;
  durationMs: number;
  items: OrderItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  serviceChargeRate: number;
  serviceChargeAmount: number;
  tipAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
}

export interface RestaurantSettings {
  restaurantName: string;
  currencySymbol: string;
  taxRate: number;
  serviceChargeRate: number;
  longStayWarningMinutes: number;
  longStayCriticalMinutes: number;
}

export interface RestaurantTenant {
  id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  phone: string;
  location: string;
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  monthlyPrice: number;
  status: TenantStatus;
  subscriptionEndsAt: number;
  createdAt: number;
  settings: RestaurantSettings;
  tables: RestaurantTable[];
  menu: MenuItem[];
  history: CompletedBill[];
  nextBillNumber: number;
}

export interface NewRestaurantInput {
  restaurantName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  phone: string;
  location: string;
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  status: TenantStatus;
  currencySymbol: string;
  taxRate: number;
  serviceChargeRate: number;
  initialTableCount: number;
  includeStarterMenu: boolean;
}
