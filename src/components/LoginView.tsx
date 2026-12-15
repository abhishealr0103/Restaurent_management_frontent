import React, { useState } from 'react';
import {
  ChefHat,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  Sparkles,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { SUPERADMIN_CREDENTIALS } from '../data/seed';
import { PortalRole } from '../types';

export const LoginView: React.FC = () => {
  const { restaurants, loginAsSuperadmin, loginAsRestaurantOwner } = useRestaurant();

  const [selectedRole, setSelectedRole] = useState<PortalRole>('owner');
  const [email, setEmail] = useState(restaurants[0]?.ownerEmail ?? '');
  const [password, setPassword] = useState(restaurants[0]?.ownerPassword ?? 'owner123');
  const [error, setError] = useState<string | null>(null);

  const handleRoleSwitch = (role: PortalRole) => {
    setSelectedRole(role);
    setError(null);
    if (role === 'superadmin') {
      setEmail(SUPERADMIN_CREDENTIALS.email);
      setPassword(SUPERADMIN_CREDENTIALS.password);
    } else {
      setEmail(restaurants[0]?.ownerEmail ?? '');
      setPassword(restaurants[0]?.ownerPassword ?? 'owner123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res =
      selectedRole === 'superadmin'
        ? loginAsSuperadmin(email, password)
        : loginAsRestaurantOwner(email, password);

    if (!res.ok) {
      setError(res.error ?? 'Authentication failed.');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #111827 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          background: '#ffffff',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* Left Branding / SaaS Info Column */}
        <div
          style={{
            background: 'linear-gradient(160deg, #111827 0%, #1f2937 100%)',
            color: '#ffffff',
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div className="brand-icon" style={{ width: 44, height: 44 }}>
                <ChefHat size={24} />
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>TableFlow SaaS</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>
                  Multi-Tenant Restaurant Table & Billing Platform
                </div>
              </div>
            </div>

            <h1 style={{ margin: '0 0 12px', fontSize: 26, lineHeight: 1.25 }}>
              Manage Tables, Stay Timers, Food Orders & Subscriptions.
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: '#cbd5e1', lineHeight: 1.6 }}>
              Sign in as <strong>Superadmin</strong> to onboard restaurants and manage SaaS subscriptions, or as a <strong>Restaurant Admin</strong> to run live floor operations.
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 12,
              padding: 16,
              fontSize: 12,
              color: '#e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, color: '#fbbf24' }}>
              <Sparkles size={14} /> Subscription Plans
            </div>
            <div>• <strong>Starter ($49/mo)</strong>: Up to 8 tables, 25 dishes</div>
            <div>• <strong>Growth ($99/mo)</strong>: Up to 25 tables, transfers, tips & discounts</div>
            <div>• <strong>Enterprise ($199/mo)</strong>: Unlimited tables & full menu catalog</div>
          </div>
        </div>

        {/* Right Login Form Column */}
        <div style={{ padding: 36 }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Sign In to Your Portal</h2>
          <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted)' }}>
            Choose your portal role and enter your credentials.
          </p>

          {/* Role Tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              background: 'var(--bg-muted)',
              padding: 5,
              borderRadius: 10,
              border: '1px solid var(--border-color)',
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              onClick={() => handleRoleSwitch('owner')}
              className="btn"
              style={{
                background: selectedRole === 'owner' ? '#ffffff' : 'transparent',
                color: selectedRole === 'owner' ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: selectedRole === 'owner' ? 'var(--shadow-sm)' : 'none',
                borderColor: selectedRole === 'owner' ? 'var(--border-color)' : 'transparent',
              }}
            >
              <Store size={15} /> Restaurant Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('superadmin')}
              className="btn"
              style={{
                background: selectedRole === 'superadmin' ? '#ffffff' : 'transparent',
                color: selectedRole === 'superadmin' ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: selectedRole === 'superadmin' ? 'var(--shadow-sm)' : 'none',
                borderColor: selectedRole === 'superadmin' ? 'var(--border-color)' : 'transparent',
              }}
            >
              <ShieldCheck size={15} /> Superadmin
            </button>
          </div>

          {error && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--red-soft)',
                border: '1px solid var(--red-border)',
                color: '#991b1b',
                fontSize: 13,
                fontWeight: 500,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail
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
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    selectedRole === 'superadmin'
                      ? 'superadmin@tableflow.io'
                      : 'owner@restaurant.com'
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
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
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', fontSize: 14, marginTop: 4 }}
            >
              <KeyRound size={15} />
              Sign In as {selectedRole === 'superadmin' ? 'Superadmin' : 'Restaurant Admin'}
            </button>
          </form>

          {/* Demo Accounts Helper */}
          <div
            style={{
              marginTop: 22,
              padding: 14,
              borderRadius: 12,
              background: 'var(--bg-muted)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>
              Quick-Fill {selectedRole === 'superadmin' ? 'Superadmin' : 'Restaurant'} Credentials
            </div>

            {selectedRole === 'superadmin' ? (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                style={{ width: '100%', justifyContent: 'space-between' }}
                onClick={() => {
                  setEmail(SUPERADMIN_CREDENTIALS.email);
                  setPassword(SUPERADMIN_CREDENTIALS.password);
                  setError(null);
                }}
              >
                <span>{SUPERADMIN_CREDENTIALS.email}</span>
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  pw: {SUPERADMIN_CREDENTIALS.password}
                </span>
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
                {restaurants.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="btn btn-sm btn-outline"
                    style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left' }}
                    onClick={() => {
                      setEmail(r.ownerEmail);
                      setPassword(r.ownerPassword);
                      setError(null);
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <strong>{r.settings.restaurantName}</strong> ({r.ownerEmail})
                    </span>
                    <span
                      className={`status-badge ${
                        r.status === 'active'
                          ? 'available'
                          : r.status === 'trial'
                            ? 'occupied'
                            : 'billing'
                      }`}
                    >
                      {r.plan} • {r.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
