import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function DashboardLayout({ children }) {
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);
  const {
    toastMessage,
    user,
    currentView,
    setCurrentView,
    setSelectedPatient,
    branches,
    selectedBranchId,
    handleBranchChange,
    showNotifications,
    setShowNotifications,
    notifications,
    handleSimulateJobs,
    handleLogout
  } = useAppContext();

  // Custom markNotificationRead wrapper locally mapping to handleSaMarkNotificationRead
  const { handleSaMarkNotificationRead } = useAppContext();
  const markNotificationRead = (id) => {
    handleSaMarkNotificationRead(id);
  };

  const getProfileInitial = () => {
    if (!user.name) return 'U';
    let cleanName = user.name.replace(/^Dr\.\s*/i, '');
    return cleanName ? cleanName[0].toUpperCase() : 'U';
  };

  const formatTherapistName = () => {
    if (!user.name) return 'Dr. James Carter';
    if (user.name.toLowerCase().startsWith('dr.')) {
      return user.name;
    }
    return 'Dr. ' + user.name;
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', background: 'rgba(20, 27, 45, 0.95)', border: '1px solid var(--primary)', padding: '16px 24px', borderRadius: '10px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%' }}></span>
          <span style={{ fontSize: '0.92rem', color: 'white', fontWeight: '500' }}>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside style={{ width: '260px', borderRight: '1px solid var(--border-light)', background: '#FFFFFF', padding: '30px 20px', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0 }}>
        <div style={{ marginBottom: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', width: '100%' }}>
          <img src="/sidebar_logo.png" alt="CareStack" style={{ width: '100%', maxWidth: '200px', height: 'auto', display: 'block', objectFit: 'contain' }} />
          {user.clinic && (
            <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '800', letterSpacing: '0.05em', marginTop: '-4px' }}>
              {user.clinic.code}
            </span>
          )}
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {user.role !== 'SUPER_ADMIN' && user.role !== 'THERAPIST' && (
            <button 
              className={`btn ${currentView === 'dashboard' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setCurrentView('dashboard'); setSelectedPatient(null); }}
              style={{ justifyContent: 'flex-start' }}
            >
              📋 Main Dashboard
            </button>
          )}

          {user.role === 'SUPER_ADMIN' && (
            <>
              <button 
                className={`btn ${currentView === 'sa-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Platform Overview
              </button>
              <button 
                className={`btn ${['sa-clinics', 'sa-clinic-details'].includes(currentView) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setCurrentView('sa-clinics'); setSaSelectedClinic(null); }}
                style={{ justifyContent: 'flex-start' }}
              >
                🏢 Clinic Tenants
              </button>
              <button 
                className={`btn ${currentView === 'sa-branches' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-branches')}
                style={{ justifyContent: 'flex-start' }}
              >
                📍 Platform Branches
              </button>
              <button 
                className={`btn ${currentView === 'sa-users' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-users')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 Platform Roster
              </button>
              <button 
                className={`btn ${currentView === 'sa-subscriptions' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-subscriptions')}
                style={{ justifyContent: 'flex-start' }}
              >
                💳 Subscriptions & Plans
              </button>
              <button 
                className={`btn ${currentView === 'sa-analytics' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-analytics')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Platform Analytics
              </button>
              <button 
                className={`btn ${currentView === 'sa-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Templates
              </button>
              <button 
                className={`btn ${currentView === 'sa-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Audit Logs
              </button>
              <button 
                className={`btn ${currentView === 'sa-health' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-health')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 System Health
              </button>
              <button 
                className={`btn ${currentView === 'sa-settings' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-settings')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Platform Settings
              </button>
            </>
          )}

          {user.role === 'CLINIC_ADMIN' && (
            <>
              <button 
                className={`btn ${currentView === 'ca-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Clinic Dashboard
              </button>
              <button 
                className={`btn ${currentView === 'ca-profile' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-profile')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏢 Clinic Settings
              </button>
              <button 
                className={`btn ${currentView === 'ca-branches' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-branches')}
                style={{ justifyContent: 'flex-start' }}
              >
                📍 Branch Offices
              </button>
              <button 
                className={`btn ${currentView === 'ca-staff' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-staff')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 Staff Roster
              </button>
              <button 
                className={`btn ${currentView === 'ca-therapists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-therapists')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 Therapists Info
              </button>
              <button 
                className={`btn ${['ca-patients', 'ca-patient-details'].includes(currentView) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-patients')}
                style={{ justifyContent: 'flex-start' }}
              >
                🧑‍🦽 Patient Directory
              </button>
              <button 
                className={`btn ${currentView === 'ca-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Calendar Schedule
              </button>
              <button 
                className={`btn ${currentView === 'ca-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Templates
              </button>
              <button 
                className={`btn ${currentView === 'ca-billing' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-billing')}
                style={{ justifyContent: 'flex-start' }}
              >
                💵 Patient Billing
              </button>
              <button 
                className={`btn ${currentView === 'ca-reports' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-reports')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Reports & Charts
              </button>
              <button 
                className={`btn ${currentView === 'ca-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Audit Ledger
              </button>
            </>
          )}

          {user.role === 'BRANCH_ADMIN' && (
            <>
              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Dashboard</div>
              <button 
                className={`btn ${currentView === 'ca-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Dashboard
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Branch</div>
              <button 
                className={`btn ${currentView === 'ba-branch-settings' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-branch-settings')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Settings & Profile
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Staff</div>
              <button 
                className={`btn ${currentView === 'ca-staff' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-staff')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 All Staff
              </button>
              <button 
                className={`btn ${currentView === 'ba-staff-therapists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-staff-therapists')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 Therapists
              </button>
              <button 
                className={`btn ${currentView === 'ba-staff-receptionists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-staff-receptionists')}
                style={{ justifyContent: 'flex-start' }}
              >
                💼 Receptionists
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Patients</div>
              <button 
                className={`btn ${currentView === 'ca-patients' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-patients')}
                style={{ justifyContent: 'flex-start' }}
              >
                🧑‍🦽 All Patients
              </button>
              <button 
                className={`btn ${currentView === 'ba-patients-register' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-patients-register')}
                style={{ justifyContent: 'flex-start' }}
              >
                ➕ Add Patient
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Appointments</div>
              <button 
                className={`btn ${currentView === 'ca-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Calendar
              </button>
              <button 
                className={`btn ${currentView === 'ba-appointments-history' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-appointments-history')}
                style={{ justifyContent: 'flex-start' }}
              >
                📋 Bookings List
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Treatment</div>
              <button 
                className={`btn ${currentView === 'ba-treatment-overview' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-treatment-overview')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Activity Monitor
              </button>
              <button 
                className={`btn ${currentView === 'ca-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Library
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Operations</div>
              <button 
                className={`btn ${currentView === 'ca-billing' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-billing')}
                style={{ justifyContent: 'flex-start' }}
              >
                💵 Patient Billing
              </button>
              <button 
                className={`btn ${currentView === 'ca-reports' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-reports')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Branch Reports
              </button>
              <button 
                className={`btn ${currentView === 'ba-automation' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-automation')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚡ Automation Settings
              </button>
              <button 
                className={`btn ${currentView === 'ca-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Branch Audit Logs
              </button>
              <button 
                className={`btn ${currentView === 'ba-my-profile' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-my-profile')}
                style={{ justifyContent: 'flex-start' }}
              >
                👤 My Account Profile
              </button>
            </>
          )}

          {user.role === 'THERAPIST' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { view: 'dashboard', label: 'Dashboard', icon: (active) => (
                  <svg width="18" height="18" fill="none" stroke={active ? '#0D9488' : '#64748B'} strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                )},
                { view: 'therapist-appointments', label: 'Appointments', icon: (active) => (
                  <svg width="18" height="18" fill="none" stroke={active ? '#0D9488' : '#64748B'} strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                )},
                { view: 'patients', label: 'Patients', icon: (active) => (
                  <svg width="18" height="18" fill="none" stroke={active ? '#0D9488' : '#64748B'} strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                )},
                { view: 'therapist-schedule', label: 'Schedule', icon: (active) => (
                  <svg width="18" height="18" fill="none" stroke={active ? '#0D9488' : '#64748B'} strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                )},
                { view: 'therapist-profile', label: 'Profile', icon: (active) => (
                  <svg width="18" height="18" fill="none" stroke={active ? '#0D9488' : '#64748B'} strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                )}
              ].map((item, index) => {
                const isActive = currentView === item.view || (item.view === 'patients' && currentView === 'add-patient');
                
                return (
                  <button 
                    key={index}
                    onClick={() => {
                      if (item.view === 'dashboard' || item.view === 'patients') {
                        setSelectedPatient(null);
                      }
                      setCurrentView(item.view);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: 'none',
                      background: isActive ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                      color: isActive ? '#0D9488' : '#475569',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      fontFamily: 'var(--font-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                        e.currentTarget.style.color = '#0F172A';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#475569';
                      }
                    }}
                  >
                    {item.icon(isActive)}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}


          {user.role === 'RECEPTIONIST' && (
            <>
              <button 
                className={`btn ${currentView === 'appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Appointment Calendar
              </button>
              <button 
                className={`btn ${currentView === 'payments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('payments')}
                style={{ justifyContent: 'flex-start' }}
              >
                💳 Billing & Payments
              </button>
            </>
          )}
        </nav>

        {/* Profile Card Dropdown Toggle (Bottom) */}
        <div style={{ marginTop: 'auto', position: 'relative', marginLeft: '-20px', marginRight: '-20px', marginBottom: '-30px' }}>
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              cursor: 'pointer', 
              padding: '16px 20px', 
              borderTop: '1px solid #E2E8F0', 
              background: '#FFFFFF', 
              transition: 'all 0.2s ease' 
            }}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
          >
            {user.role === 'THERAPIST' ? (
              <img 
                src={'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=120'} 
                alt="Dr. James Carter" 
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} 
              />
            ) : user.profilePic ? (
              <img 
                src={user.profilePic} 
                alt={user.name} 
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} 
              />
            ) : (
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.08)', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.95rem' }}>
                {getProfileInitial()}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ margin: 0, fontSize: '0.85rem', color: '#0F172A', fontWeight: '800', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.role === 'THERAPIST' ? 'Dr. James Carter' : user.name}
              </h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.72rem', color: '#64748B', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.role === 'THERAPIST' ? 'Physiotherapist' : user.role === 'BRANCH_ADMIN' ? 'Branch Admin' : user.role === 'CLINIC_ADMIN' ? 'Clinic Admin' : user.role}
              </p>
            </div>
            <svg width="12" height="12" fill="none" stroke="#64748B" strokeWidth="2.5" viewBox="0 0 24 24" style={{ marginLeft: 'auto' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>

          {showProfileMenu && (
            <div className="glass-panel" style={{ position: 'absolute', bottom: '75px', left: '20px', width: 'calc(100% - 40px)', zIndex: 100, padding: '8px', background: '#FFFFFF', boxShadow: 'var(--shadow-md)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <button 
                className="btn btn-outline" 
                onClick={handleLogout} 
                style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)', justifyContent: 'center', padding: '10px 12px', fontSize: '0.82rem', fontWeight: '700', borderRadius: '8px' }}
              >
                🚪 Log Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        
        {/* Top navigation bar removed */}

        {/* Content View */}
        <main style={{ flex: 1, padding: '40px' }}>

          {children}
        </main>
      </div>
    </div>
  );
}
