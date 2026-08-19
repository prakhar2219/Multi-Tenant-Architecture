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
        <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center' }}>
          <img src="/logo.png" alt="CareStack" style={{ height: '32px', objectFit: 'contain' }} />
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
            <>
              <button 
                className={`btn ${currentView === 'dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setCurrentView('dashboard'); setSelectedPatient(null); }}
                style={{ justifyContent: 'flex-start' }}
              >
                🏠 Dashboard
              </button>
              <button 
                className={`btn ${currentView === 'therapist-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('therapist-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Appointments
              </button>
              <button 
                className={`btn ${['patients', 'patient-file', 'conduct-session'].includes(currentView) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setCurrentView('patients'); setSelectedPatient(null); }}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 Patients
              </button>
              <button 
                className={`btn ${currentView === 'therapist-schedule' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('therapist-schedule')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Schedule
              </button>
              <button 
                className={`btn ${currentView === 'patients-records' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setCurrentView('patients'); setSelectedPatient(null); }}
                style={{ justifyContent: 'flex-start' }}
              >
                📄 Health Records
              </button>
              <button 
                className={`btn ${currentView === 'therapist-settings' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => showToast('Therapist Settings panel is coming soon!')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Settings
              </button>
            </>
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

        {/* Demo automation helper button */}
        <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
          <button 
            className="btn btn-outline" 
            onClick={handleSimulateJobs} 
            style={{ width: '100%', fontSize: '0.8rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
          >
            ⚡ Run Simulation Jobs
          </button>
        </div>

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-light)', paddingTop: '20px', position: 'relative' }}>
          <div 
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '8px', borderRadius: '8px', transition: 'background 0.2s' }}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.02)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem' }}>
              {user.name ? user.name[0] : 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.role === 'THERAPIST' ? (user.name.startsWith('Dr.') ? user.name : 'Dr. ' + user.name) : user.name}
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.role === 'THERAPIST' ? 'Therapist' : user.role === 'BRANCH_ADMIN' ? 'Branch Admin' : user.role === 'CLINIC_ADMIN' ? 'Clinic Admin' : user.role}
              </p>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>▼</span>
          </div>

          {showProfileMenu && (
            <div className="glass-panel" style={{ position: 'absolute', bottom: '65px', left: '0', width: '100%', zIndex: 100, padding: '8px', background: '#FFFFFF', boxShadow: 'var(--shadow-md)', borderRadius: '8px' }}>
              <button 
                className="btn btn-outline" 
                onClick={handleLogout} 
                style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)', justifyContent: 'center', padding: '8px 12px', fontSize: '0.8rem' }}
              >
                🚪 Log Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        
        {/* Header Bar */}
        <header style={{ height: '70px', padding: '0 40px', borderBottom: '1px solid var(--border-light)', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>
                {user.clinic ? user.clinic.name : 'CareStack platform'}
              </h3>
              {user.clinic && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Clinic Code: {user.clinic.code}
                </span>
              )}
            </div>

            {user.clinic && ['CLINIC_ADMIN', 'BRANCH_ADMIN', 'RECEPTIONIST', 'THERAPIST'].includes(user.role) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {user.branch ? (
                  <div style={{ fontSize: '0.85rem', background: 'rgba(99,102,241,0.1)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(99,102,241,0.2)', color: 'var(--primary)', fontWeight: '600' }}>
                    📍 Branch: {user.branch.name || 'Assigned Branch'}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Filter Site:</span>
                    <select
                      className="form-select"
                      style={{ width: 'auto', background: 'var(--bg-dark-card)', border: '1px solid var(--border-light)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--text-primary)' }}
                      value={selectedBranchId}
                      onChange={(e) => handleBranchChange(e.target.value)}
                    >
                      <option value="">All Branches</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative' }}>
            {/* Notification bell dropdown toggle */}
            <div 
              style={{ cursor: 'pointer', padding: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              🔔 
              {notifications.filter(n => n.status === 'Unread').length > 0 && (
                <span style={{ position: 'absolute', top: '2px', right: '115px', width: '8px', height: '8px', background: 'var(--accent)', borderRadius: '50%' }}></span>
              )}
            </div>

            {/* Notification List Dropdown */}
            {showNotifications && (
              <div className="glass-panel" style={{ position: 'absolute', top: '45px', right: '100px', width: '320px', maxHeight: '400px', overflowY: 'auto', zIndex: 100, padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>Simulation Alerts</h4>
                {notifications.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' }}>No notifications generated yet.</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n._id} 
                      style={{ fontSize: '0.8rem', background: n.status === 'Unread' ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer' }}
                      onClick={() => markNotificationRead(n._id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600' }}>
                        <span style={{ color: n.type === 'Exercise' ? 'var(--secondary)' : n.type === 'FollowUp' ? 'var(--accent)' : 'var(--primary)' }}>{n.type}</span>
                        {n.status === 'Unread' && <span style={{ color: 'var(--accent)' }}>● New</span>}
                      </div>
                      <p style={{ color: 'var(--text-primary)' }}>{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user.name}</span>
              <span className="badge badge-info">{user.role}</span>
            </div>
          </div>
        </header>

        {/* Content View */}
        <main style={{ flex: 1, padding: '40px' }}>

          {children}
        </main>
      </div>
    </div>
  );
}
