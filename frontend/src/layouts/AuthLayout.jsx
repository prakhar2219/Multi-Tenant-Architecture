import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function AuthLayout() {
  const {
    authError,
    regSuccess,
    isRegisteringClinic,
    setIsRegisteringClinic,
    handleLogin,
    handleRegisterClinic,
    loginEmail, setLoginEmail,
    loginPassword, setLoginPassword,
    regClinicName, setRegClinicName,
    regClinicCode, setRegClinicCode,
    regAdminName, setRegAdminName,
    regAdminEmail, setRegAdminEmail,
    regAdminPassword, setRegAdminPassword,
    regBranchAddress, setRegBranchAddress,
    setAuthError
  } = useAppContext();

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px', color: 'var(--primary)' }}>CareStack</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Multi-Tenant Clinic Management Platform</p>
        </div>

        {authError && (
          <div style={{ padding: '12px', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--accent)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: '6px', marginBottom: '20px', fontSize: '0.9rem' }}>
            {authError}
          </div>
        )}

        {regSuccess && (
          <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '6px', marginBottom: '20px', fontSize: '0.9rem' }}>
            {regSuccess}
          </div>
        )}

        {!isRegisteringClinic ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                className="form-input" 
                value={loginEmail} 
                onChange={(e) => setLoginEmail(e.target.value)} 
                placeholder="admin@apex.com" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={loginPassword} 
                onChange={(e) => setLoginPassword(e.target.value)} 
                placeholder="••••••••" 
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Log In to Clinic
            </button>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Register a new clinic tenant?{' '}
                <span 
                  onClick={() => { setIsRegisteringClinic(true); setAuthError(''); }} 
                  style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                >
                  Get Started
                </span>
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterClinic}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-primary)' }}>New Clinic Onboarding</h2>
            <div className="form-group">
              <label className="form-label">Clinic Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={regClinicName} 
                onChange={(e) => setRegClinicName(e.target.value)} 
                placeholder="Apex Physical Therapy" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Clinic Code (Unique Identifier)</label>
              <input 
                type="text" 
                className="form-input" 
                value={regClinicCode} 
                onChange={(e) => setRegClinicCode(e.target.value)} 
                placeholder="APEX01" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={regAdminName} 
                onChange={(e) => setRegAdminName(e.target.value)} 
                placeholder="John Doe" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input 
                type="email" 
                className="form-input" 
                value={regAdminEmail} 
                onChange={(e) => setRegAdminEmail(e.target.value)} 
                placeholder="admin@clinic.com" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={regAdminPassword} 
                onChange={(e) => setRegAdminPassword(e.target.value)} 
                placeholder="••••••••" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">First Branch Address</label>
              <input 
                type="text" 
                className="form-input" 
                value={regBranchAddress} 
                onChange={(e) => setRegBranchAddress(e.target.value)} 
                placeholder="123 Health Ave, Suite 100" 
                required 
              />
            </div>
            <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '10px' }}>
              Complete Registration
            </button>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Already have an account?{' '}
                <span 
                  onClick={() => { setIsRegisteringClinic(false); setAuthError(''); }} 
                  style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                >
                  Log In
                </span>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
