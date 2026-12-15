import React, { useState } from 'react';
import { Check, Crown, Sparkles, X } from 'lucide-react';
import { PLAN_CATALOG } from '../data/seed';
import { BillingCycle, RestaurantTenant, SubscriptionPlan } from '../types';

interface SubscriptionModalProps {
  restaurant: RestaurantTenant;
  now: number;
  onSelectPlan: (plan: SubscriptionPlan, cycle: BillingCycle) => void;
  onClose?: () => void;
  isBlocking?: boolean;
}

const PLANS: SubscriptionPlan[] = ['Starter', 'Growth', 'Enterprise'];

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  restaurant,
  now,
  onSelectPlan,
  onClose,
  isBlocking = false,
}) => {
  const [cycle, setCycle] = useState<BillingCycle>(restaurant.billingCycle);

  const daysRemaining = Math.max(
    0,
    Math.ceil((restaurant.subscriptionEndsAt - now) / (24 * 60 * 60 * 1000))
  );

  return (
    <div className="modal-backdrop" onClick={() => !isBlocking && onClose?.()}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Crown size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                Subscription & Plan — {restaurant.settings.restaurantName}
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Current: <strong>{restaurant.plan}</strong> ({restaurant.status.toUpperCase()}) •{' '}
                {restaurant.status === 'expired' || restaurant.subscriptionEndsAt < now
                  ? 'Subscription expired'
                  : `${daysRemaining} days remaining`}
              </div>
            </div>
          </div>
          {!isBlocking && onClose && (
            <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          )}
        </div>

        <div className="modal-body">
          {/* Billing Cycle Toggle */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
            <div
              style={{
                display: 'inline-flex',
                background: 'var(--bg-muted)',
                padding: 4,
                borderRadius: 10,
                border: '1px solid var(--border-color)',
                gap: 4,
              }}
            >
              <button
                type="button"
                className={`filter-pill ${cycle === 'monthly' ? 'active' : ''}`}
                onClick={() => setCycle('monthly')}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                className={`filter-pill ${cycle === 'yearly' ? 'active' : ''}`}
                onClick={() => setCycle('yearly')}
              >
                Yearly Billing (Save 20%)
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            {PLANS.map((planName) => {
              const info = PLAN_CATALOG[planName];
              const isCurrent =
                restaurant.plan === planName &&
                restaurant.status === 'active' &&
                restaurant.subscriptionEndsAt >= now;
              const price =
                cycle === 'yearly' ? Math.round(info.yearlyPrice / 12) : info.monthlyPrice;

              return (
                <div
                  key={planName}
                  style={{
                    border:
                      planName === 'Growth'
                        ? '2px solid var(--accent)'
                        : '1px solid var(--border-strong)',
                    borderRadius: 14,
                    padding: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    background: planName === 'Growth' ? '#fffdf7' : '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: 16 }}>{info.name}</h4>
                    {planName === 'Growth' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 10,
                          fontWeight: 700,
                          background: 'var(--accent-soft)',
                          color: '#92400e',
                          padding: '2px 8px',
                          borderRadius: 999,
                        }}
                      >
                        <Sparkles size={10} /> Popular
                      </span>
                    )}
                  </div>

                  <div style={{ margin: '10px 0 6px' }}>
                    <span className="mono" style={{ fontSize: 28, fontWeight: 700 }}>
                      ${price}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}> / month</span>
                  </div>
                  {cycle === 'yearly' && (
                    <div style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600, marginBottom: 8 }}>
                      Billed ${info.yearlyPrice} yearly
                    </div>
                  )}

                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '0 0 12px', minHeight: 34 }}>
                    {info.description}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 16, flex: 1 }}>
                    {info.features.map((feat) => (
                      <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                        <Check size={14} color="var(--green)" style={{ flexShrink: 0 }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`btn ${isCurrent ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => {
                      onSelectPlan(planName, cycle);
                      onClose?.();
                    }}
                  >
                    {isCurrent
                      ? `Renew ${planName}`
                      : restaurant.status === 'expired'
                        ? `Subscribe to ${planName}`
                        : `Switch to ${planName}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
