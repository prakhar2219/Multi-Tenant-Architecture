import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import './AuthLayout.css';

const DEMO_ROLES = [
  {
    role: 'Platform Super Admin',
    badge: 'Platform Root',
    email: 'superadmin@platform.com',
    password: 'superadmin123',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    )
  },
  {
    role: 'Clinic Admin',
    badge: 'Apex Owner',
    email: 'apex.admin@apex.com',
    password: 'admin123',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>
      </svg>
    )
  },
  {
    role: 'Branch Admin',
    badge: 'Branch Lead',
    email: 'rahul@apex.com',
    password: 'admin123',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/>
        <path d="M6 12H4a2 2 0 0 0-2 2v8h4"/>
        <path d="M18 9h2a2 2 0 0 1 2 2v11h-4"/>
      </svg>
    )
  },
  {
    role: 'Therapist',
    badge: 'Dr. Fletcher',
    email: 'john.therapist@apex.com',
    password: 'therapist123',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/>
        <circle cx="20" cy="10" r="2"/>
      </svg>
    )
  },
  {
    role: 'Receptionist',
    badge: 'Front Desk',
    email: 'receptionist@apex.com',
    password: 'receptionist123',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
      </svg>
    )
  }
];

export default function AuthLayout() {
  const {
    authError,
    handleLogin,
    handleDemoLogin,
    authLoading,
    loginEmail, setLoginEmail,
    loginPassword, setLoginPassword
  } = useAppContext();

  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-page-container">
      <div className="auth-page-overlay"></div>

      <div className="auth-page-content">
        {/* LEFT BRANDING & VALUE PROPOSITION HERO */}
        <div className="auth-hero-col">
          <div className="auth-brand-logo">
            <img 
              src="/sidebar_logo.png" 
              alt="CareStack" 
              className="auth-brand-img"
            />
            <span className="auth-brand-tagline">Care • Connect • Grow</span>
          </div>

          <h1 className="auth-headline">
            A Smarter Way to<br />
            Manage Healthcare
          </h1>

          <p className="auth-subheadline">
            CareStack helps therapists, clinics, and care teams streamline appointments, notes, and patient care — all in one secure platform.
          </p>

          <div className="auth-features-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <div className="auth-feature-info">
                <h4>Effortless Scheduling</h4>
                <p>Manage appointments with ease</p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div className="auth-feature-info">
                <h4>Collaborative Care</h4>
                <p>Connect patients, therapists, and staff</p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <div className="auth-feature-info">
                <h4>Secure & Organized</h4>
                <p>Keep notes and records in one place</p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
              </div>
              <div className="auth-feature-info">
                <h4>Better Outcomes</h4>
                <p>Focus more on care, less on admin</p>
              </div>
            </div>
          </div>

          <div className="auth-footer-tagline">
            <div className="auth-footer-bar"></div>
            <div className="auth-footer-text">People &nbsp;|&nbsp; Progress &nbsp;|&nbsp; Healthier Tomorrows</div>
          </div>
        </div>

        {/* RIGHT LOGIN CARD */}
        <div className="auth-form-col">
          <div className="auth-card">
            <div className="auth-card-header">
              <h2 className="auth-card-title">Welcome Back</h2>
              <p className="auth-card-subtitle">Sign in to your CareStack account</p>
            </div>

            {authError && (
              <div style={{ 
                padding: '12px 16px', 
                background: '#fef2f2', 
                color: '#b91c1c', 
                border: '1px solid #fecaca', 
                borderRadius: '10px', 
                marginBottom: '18px', 
                fontSize: '0.88rem' 
              }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="auth-form-group">
                <label className="auth-label">Email Address</label>
                <div className="auth-input-wrapper">
                  <div className="auth-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  <input
                    type="email"
                    className="auth-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="auth-form-group" style={{ marginBottom: '8px' }}>
                <label className="auth-label">Password</label>
                <div className="auth-input-wrapper">
                  <div className="auth-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-forgot-link">
                <span onClick={() => alert('Please contact your clinic administrator to reset credentials.')}>
                  Forgot password?
                </span>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={authLoading}
              >
                {authLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* DEMO USER LOGIN SECTION - FULLY BLENDED */}
            <div className="auth-divider">
              <div className="auth-divider-line"></div>
              <span className="auth-divider-text">OR LOGIN WITH DEMO ROLE</span>
              <div className="auth-divider-line"></div>
            </div>

            <div className="auth-demo-grid">
              {DEMO_ROLES.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  className={`auth-demo-card ${demo.role === 'Receptionist' ? 'full-width' : ''}`}
                  onClick={() => handleDemoLogin(demo.email, demo.password)}
                  disabled={authLoading}
                >
                  <div className="auth-demo-card-top">
                    <div className="auth-demo-icon">{demo.icon}</div>
                    <span className="auth-demo-badge">
                      {demo.badge}
                    </span>
                  </div>
                  <span className="auth-demo-role">{demo.role}</span>
                  <span className="auth-demo-email">{demo.email}</span>
                </button>
              ))}
            </div>

            <div className="auth-mobile-hint">
              📱 <strong>Patient Mobile App:</strong> Log in via phone using Clinic Code <strong>APEX01</strong> & email <strong>prakhar@apex.com</strong> (prakhar123)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
