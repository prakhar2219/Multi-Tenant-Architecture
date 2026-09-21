import React, { useState, useEffect } from 'react';

// 1. APPOINTMENT SETTINGS VIEW
export function BranchAppointmentSettingsView({ branch, onSave, saving }) {
  const [settings, setSettings] = useState({
    appointmentDuration: 60,
    bookingWindowDays: 30,
    cancellationPolicyHours: 24,
    emergencyBufferMinutes: 15
  });

  useEffect(() => {
    if (branch?.settings) {
      setSettings(prev => ({ ...prev, ...branch.settings }));
    }
  }, [branch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      settings: {
        ...(branch?.settings || {}),
        ...settings
      }
    });
  };

  return (
    <div className="b-content-panel">
      <div className="b-section-header">
        <h2 className="b-section-title">Appointment Settings</h2>
        <p className="b-section-subtitle">Configure booking rules, session durations, and scheduling buffers.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: '640px' }}>
        <div className="b-form-group">
          <label className="b-form-label">Default Consultation Duration (Minutes)</label>
          <select
            className="b-form-input"
            value={settings.appointmentDuration}
            onChange={(e) => setSettings(s => ({ ...s, appointmentDuration: Number(e.target.value) }))}
          >
            <option value="30">30 Minutes (Short Session)</option>
            <option value="45">45 Minutes (Standard Therapy)</option>
            <option value="60">60 Minutes (Full Rehab Consultation)</option>
            <option value="90">90 Minutes (Comprehensive Assessment)</option>
          </select>
        </div>

        <div className="b-form-group">
          <label className="b-form-label">Advance Booking Window (Days)</label>
          <input
            type="number"
            className="b-form-input"
            min="1"
            max="180"
            value={settings.bookingWindowDays}
            onChange={(e) => setSettings(s => ({ ...s, bookingWindowDays: Number(e.target.value) }))}
          />
          <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'block', marginTop: '4px' }}>
            Patients and receptionists can book appointments up to this many days in advance.
          </span>
        </div>

        <div className="b-form-group">
          <label className="b-form-label">Cancellation Policy Cutoff (Hours)</label>
          <input
            type="number"
            className="b-form-input"
            min="0"
            max="72"
            value={settings.cancellationPolicyHours}
            onChange={(e) => setSettings(s => ({ ...s, cancellationPolicyHours: Number(e.target.value) }))}
          />
          <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'block', marginTop: '4px' }}>
            Minimum notice required before appointment start time for free cancellations.
          </span>
        </div>

        <div className="b-form-group">
          <label className="b-form-label">Emergency Buffer Between Sessions (Minutes)</label>
          <select
            className="b-form-input"
            value={settings.emergencyBufferMinutes}
            onChange={(e) => setSettings(s => ({ ...s, emergencyBufferMinutes: Number(e.target.value) }))}
          >
            <option value="0">0 Minutes (Back-to-back)</option>
            <option value="10">10 Minutes Buffer</option>
            <option value="15">15 Minutes (Recommended for sanitization)</option>
            <option value="30">30 Minutes Buffer</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px' }}>
          <button type="submit" className="b-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Appointment Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

// 2. PAYMENT SETTINGS VIEW
export function BranchPaymentSettingsView({ branch, onSave, saving }) {
  const [settings, setSettings] = useState({
    currency: 'INR',
    taxRate: 18,
    invoicePrefix: 'INV-VAR',
    allowCash: true,
    allowOnline: true
  });

  useEffect(() => {
    if (branch?.settings) {
      setSettings(prev => ({ ...prev, ...branch.settings }));
    }
  }, [branch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      settings: {
        ...(branch?.settings || {}),
        ...settings
      }
    });
  };

  return (
    <div className="b-content-panel">
      <div className="b-section-header">
        <h2 className="b-section-title">Payment & Billing Settings</h2>
        <p className="b-section-subtitle">Set up currency, GST/tax calculation, and invoice formatting.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: '640px' }}>
        <div className="b-form-group">
          <label className="b-form-label">Currency</label>
          <select
            className="b-form-input"
            value={settings.currency}
            onChange={(e) => setSettings(s => ({ ...s, currency: e.target.value }))}
          >
            <option value="INR">₹ INR (Indian Rupee)</option>
            <option value="USD">$ USD (US Dollar)</option>
            <option value="EUR">€ EUR (Euro)</option>
            <option value="GBP">£ GBP (British Pound)</option>
          </select>
        </div>

        <div className="b-form-group">
          <label className="b-form-label">GST / Tax Rate (%)</label>
          <input
            type="number"
            className="b-form-input"
            min="0"
            max="100"
            value={settings.taxRate}
            onChange={(e) => setSettings(s => ({ ...s, taxRate: Number(e.target.value) }))}
          />
        </div>

        <div className="b-form-group">
          <label className="b-form-label">Invoice Number Prefix</label>
          <input
            type="text"
            className="b-form-input"
            value={settings.invoicePrefix}
            onChange={(e) => setSettings(s => ({ ...s, invoicePrefix: e.target.value }))}
            placeholder="INV-VAR"
          />
          <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'block', marginTop: '4px' }}>
            Invoices generated for this branch will follow {settings.invoicePrefix}-2026-XXXX format.
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px' }}>
          <button type="submit" className="b-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Payment Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

// 3. NOTIFICATION SETTINGS VIEW
export function BranchNotificationSettingsView({ branch, onSave, saving }) {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true
  });

  useEffect(() => {
    if (branch?.settings) {
      setSettings(prev => ({
        emailNotifications: branch.settings.emailNotifications ?? true,
        smsNotifications: branch.settings.smsNotifications ?? true,
        whatsappNotifications: branch.settings.whatsappNotifications ?? true
      }));
    }
  }, [branch]);

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      settings: {
        ...(branch?.settings || {}),
        ...settings
      }
    });
  };

  return (
    <div className="b-content-panel">
      <div className="b-section-header">
        <h2 className="b-section-title">Notification Preferences</h2>
        <p className="b-section-subtitle">Configure automated patient reminders and staff alert channels.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: '640px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div>
              <strong style={{ color: '#0F172A', display: 'block' }}>📧 Email Notifications</strong>
              <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Send appointment confirmations and invoices via email.</span>
            </div>
            <div className="b-toggle-container" onClick={() => handleToggle('emailNotifications')}>
              <div className={`b-toggle ${settings.emailNotifications ? 'active' : ''}`}>
                <div className="b-toggle-knob" />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div>
              <strong style={{ color: '#0F172A', display: 'block' }}>📱 SMS Alerts</strong>
              <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Send 2-hour slot reminders via SMS text messages.</span>
            </div>
            <div className="b-toggle-container" onClick={() => handleToggle('smsNotifications')}>
              <div className={`b-toggle ${settings.smsNotifications ? 'active' : ''}`}>
                <div className="b-toggle-knob" />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div>
              <strong style={{ color: '#0F172A', display: 'block' }}>💬 WhatsApp Direct Alerts</strong>
              <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Send prescription notes and payment receipts on WhatsApp.</span>
            </div>
            <div className="b-toggle-container" onClick={() => handleToggle('whatsappNotifications')}>
              <div className={`b-toggle ${settings.whatsappNotifications ? 'active' : ''}`}>
                <div className="b-toggle-knob" />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="b-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Notification Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

// 4. BILLING & SUBSCRIPTION VIEW
export function BranchBillingSubscriptionView({ branch }) {
  return (
    <div className="b-content-panel">
      <div className="b-section-header">
        <h2 className="b-section-title">Billing & Subscription</h2>
        <p className="b-section-subtitle">Review active CareStack clinic enterprise tier and branch allocation.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: '#F0FDFA', border: '1px solid #CCFBF1', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '0.78rem', color: '#0D9488', fontWeight: '800', textTransform: 'uppercase' }}>Current Plan</span>
          <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.4rem', color: '#0F766E' }}>Enterprise CareStack</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>Multi-tenant full clinic access</p>
        </div>

        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Branch Status</span>
          <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.4rem', color: '#059669' }}>Active • Scoped</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>Licensed for 12 Staff & Unlimited Patients</p>
        </div>
      </div>

      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#0F172A' }}>Enterprise Inclusions</h4>
        <ul style={{ margin: 0, paddingLeft: '20px', color: '#334155', fontSize: '0.88rem', lineHeight: '1.8' }}>
          <li>Unlimited Patient Directory & Multi-tenant scoping</li>
          <li>Therapist & Receptionist schedule coordination</li>
          <li>Real-time operating hours & holiday availability pipeline</li>
          <li>Automated leave management & workflow approvals</li>
        </ul>
      </div>
    </div>
  );
}
