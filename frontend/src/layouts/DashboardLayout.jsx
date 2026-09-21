import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function DashboardLayout({ children }) {
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);
  const [appointmentsMenuOpen, setAppointmentsMenuOpen] = React.useState(false);
  const [therapistsMenuOpen, setTherapistsMenuOpen] = React.useState(false);
  const [receptionistsMenuOpen, setReceptionistsMenuOpen] = React.useState(false);
  const [patientsMenuOpen, setPatientsMenuOpen] = React.useState(false);
  const [paymentsMenuOpen, setPaymentsMenuOpen] = React.useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = React.useState(false);
  const [leaveMenuOpen, setLeaveMenuOpen] = React.useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = React.useState(false);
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
    appointmentRequests,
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
      <aside style={{ width: '260px', borderRight: '1px solid var(--border-light)', background: '#FFFFFF', padding: '24px 16px 0 16px', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0, boxSizing: 'border-box' }}>
        <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', width: '100%', flexShrink: 0 }}>
          <img src="/sidebar_logo.png" alt="CareStack" style={{ width: '100%', maxWidth: '190px', height: 'auto', display: 'block', objectFit: 'contain' }} />
          {user.clinic && (
            <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '800', letterSpacing: '0.05em', marginTop: '-4px' }}>
              {user.clinic.code}
            </span>
          )}
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto', overflowX: 'hidden' }}>
          {user.role !== 'SUPER_ADMIN' && user.role !== 'THERAPIST' && user.role !== 'RECEPTIONIST' && user.role !== 'BRANCH_ADMIN' && (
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <button
                onClick={() => setCurrentView('ca-dashboard')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-dashboard' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-dashboard' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-dashboard' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-branches')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: ['ca-branches', 'branches'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-branches', 'branches'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: ['ca-branches', 'branches'].includes(currentView) ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                </svg>
                <span>Branches</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-branch-admins')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: ['ca-branch-admins', 'branch-admins'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-branch-admins', 'branch-admins'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: ['ca-branch-admins', 'branch-admins'].includes(currentView) ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <span>Branch Admins</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-staff')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-staff' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-staff' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-staff' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <span>Staff Roster</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-therapists')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-therapists' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-therapists' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-therapists' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                <span>Therapists</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-patients')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: ['ca-patients', 'ca-patient-details'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-patients', 'ca-patient-details'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: ['ca-patients', 'ca-patient-details'].includes(currentView) ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
                <span>Patients</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-appointments')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-appointments' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-appointments' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-appointments' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                </svg>
                <span>Appointments</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-billing')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-billing' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-billing' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-billing' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
                <span>Payments</span>
              </button>

              <button
                onClick={() => setCurrentView('ca-profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-profile' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-profile' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-profile' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Clinic Settings</span>
              </button>
            </div>
          )}

          {user.role === 'BRANCH_ADMIN' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {/* Overview */}
              <button
                onClick={() => setCurrentView('ca-dashboard')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'ca-dashboard' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'ca-dashboard' ? '#0D9488' : '#475569',
                  fontWeight: currentView === 'ca-dashboard' ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentView !== 'ca-dashboard') {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentView !== 'ca-dashboard') {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
                <span>Overview</span>
              </button>

              {/* Appointments Accordion Header */}
              <div
                onClick={() => setAppointmentsMenuOpen(!appointmentsMenuOpen)}
                id="sidebar-ba-appointments-accordion"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ca-appointments', 'ba-appointments-history', 'ba-appointments-schedule', 'ba-appointments-requests', 'ba-appointments-today'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-appointments', 'ba-appointments-history', 'ba-appointments-schedule', 'ba-appointments-requests', 'ba-appointments-today'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ca-appointments', 'ba-appointments-history', 'ba-appointments-schedule', 'ba-appointments-requests', 'ba-appointments-today'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ca-appointments', 'ba-appointments-history', 'ba-appointments-schedule', 'ba-appointments-requests', 'ba-appointments-today'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                  <span>Appointments</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: appointmentsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Appointments */}
              {appointmentsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ca-appointments', label: 'All Appointments' },
                    { key: 'ba-appointments-schedule', label: 'Week Schedule' },
                    { 
                      key: 'ba-appointments-requests', 
                      label: 'Booking Requests',
                      badge: appointmentRequests?.filter(r => r.status === 'Pending').length || null
                    },
                    { key: 'ba-appointments-today', label: "Today's Queue" }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ca-appointments' && currentView === 'ba-appointments-history'));
                    return (
                      <button
                        key={sub.key}
                        id={`sidebar-${sub.key}`}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        <span>{sub.label}</span>
                        {sub.badge && (
                          <span
                            style={{
                              background: '#EF4444',
                              color: '#FFFFFF',
                              fontSize: '0.68rem',
                              fontWeight: '700',
                              minWidth: '18px',
                              height: '18px',
                              borderRadius: '9px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '0 4px'
                            }}
                          >
                            {sub.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Patients Accordion */}
              <div
                onClick={() => setPatientsMenuOpen(!patientsMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ca-patients', 'ba-patients-register'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-patients', 'ba-patients-register'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ca-patients', 'ba-patients-register'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ca-patients', 'ba-patients-register'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                  <span>Patients</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: patientsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Patients */}
              {patientsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ca-patients', label: 'All Patients' },
                    { key: 'ba-patients-register', label: 'Add Patient' }
                  ].map(sub => {
                    const isSubActive = currentView === sub.key;
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Therapists Accordion */}
              <div
                onClick={() => setTherapistsMenuOpen(!therapistsMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ba-staff-therapists', 'ba-therapists', 'ba-therapists-availability', 'ba-therapists-leaves', 'ca-therapists'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ba-staff-therapists', 'ba-therapists', 'ba-therapists-availability', 'ba-therapists-leaves', 'ca-therapists'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ba-staff-therapists', 'ba-therapists', 'ba-therapists-availability', 'ba-therapists-leaves', 'ca-therapists'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ba-staff-therapists', 'ba-therapists', 'ba-therapists-availability', 'ba-therapists-leaves', 'ca-therapists'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                  <span>Therapists</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: therapistsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Therapists */}
              {therapistsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-staff-therapists', label: 'All Therapists' },
                    { key: 'ba-therapists-availability', label: 'Availability' },
                    { key: 'ba-therapists-leaves', label: 'Leave Requests' }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ba-staff-therapists' && currentView === 'ca-therapists'));
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Receptionists Accordion */}
              <div
                onClick={() => setReceptionistsMenuOpen(!receptionistsMenuOpen)}
                id="sidebar-ba-receptionists-accordion"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: (currentView === 'ba-staff-receptionists' || currentView === 'ba-receptionists-schedule') ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: (currentView === 'ba-staff-receptionists' || currentView === 'ba-receptionists-schedule') ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!(currentView === 'ba-staff-receptionists' || currentView === 'ba-receptionists-schedule')) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!(currentView === 'ba-staff-receptionists' || currentView === 'ba-receptionists-schedule')) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
                  </svg>
                  <span>Receptionists</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: receptionistsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Receptionists */}
              {receptionistsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-staff-receptionists', label: 'All Receptionists' },
                    { key: 'ba-receptionists-schedule', label: 'Staff Schedule' }
                  ].map(sub => {
                    const isSubActive = currentView === sub.key;
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        id={`sidebar-${sub.key}`}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Services Accordion */}
              <div
                onClick={() => setServicesMenuOpen(!servicesMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['services', 'ba-services', 'ba-service-categories'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['services', 'ba-services', 'ba-service-categories'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['services', 'ba-services', 'ba-service-categories'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['services', 'ba-services', 'ba-service-categories'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                  <span>Services</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: servicesMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Services */}
              {servicesMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-services', label: 'All Services' },
                    { key: 'ba-service-categories', label: 'Service Categories' }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ba-services' && currentView === 'services'));
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Payments Accordion */}
              <div
                onClick={() => {
                  setPaymentsMenuOpen(!paymentsMenuOpen);
                  if (!['ca-billing', 'ba-payments', 'ba-payments-pending', 'ba-payments-refunds', 'ba-payments-reports'].includes(currentView)) {
                    setCurrentView('ba-payments');
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ca-billing', 'ba-payments', 'ba-payments-pending', 'ba-payments-refunds', 'ba-payments-reports'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ca-billing', 'ba-payments', 'ba-payments-pending', 'ba-payments-refunds', 'ba-payments-reports'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ca-billing', 'ba-payments', 'ba-payments-pending', 'ba-payments-refunds', 'ba-payments-reports'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ca-billing', 'ba-payments', 'ba-payments-pending', 'ba-payments-refunds', 'ba-payments-reports'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                  </svg>
                  <span>Payments</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: paymentsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Payments */}
              {paymentsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-payments', label: 'All Payments' },
                    { key: 'ba-payments-pending', label: 'Pending Payments' },
                    { key: 'ba-payments-refunds', label: 'Refunds' },
                    { key: 'ba-payments-reports', label: 'Reports & Analytics' }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ba-payments' && currentView === 'ca-billing'));
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Leave Management Accordion */}
              <div
                onClick={() => {
                  setLeaveMenuOpen(!leaveMenuOpen);
                  if (!['ba-leaves', 'ba-leaves-approvals', 'ba-leaves-calendar', 'ba-leaves-balance', 'ba-leaves-settings'].includes(currentView)) {
                    setCurrentView('ba-leaves');
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ba-leaves', 'ba-leaves-approvals', 'ba-leaves-calendar', 'ba-leaves-balance', 'ba-leaves-settings', 'ba-therapists-leaves'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ba-leaves', 'ba-leaves-approvals', 'ba-leaves-calendar', 'ba-leaves-balance', 'ba-leaves-settings', 'ba-therapists-leaves'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ba-leaves', 'ba-leaves-approvals', 'ba-leaves-calendar', 'ba-leaves-balance', 'ba-leaves-settings', 'ba-therapists-leaves'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ba-leaves', 'ba-leaves-approvals', 'ba-leaves-calendar', 'ba-leaves-balance', 'ba-leaves-settings', 'ba-therapists-leaves'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                  <span>Leave Management</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: leaveMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Leave Management */}
              {leaveMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-leaves', label: 'All Requests' },
                    { key: 'ba-leaves-calendar', label: 'Leave Calendar' },
                    { key: 'ba-leaves-balance', label: 'Staff Balances' },
                    { key: 'ba-leaves-settings', label: 'Leave Settings' }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ba-leaves' && currentView === 'ba-therapists-leaves'));
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Branch Settings Accordion */}
              <div
                onClick={() => {
                  setSettingsMenuOpen(!settingsMenuOpen);
                  if (!['ba-settings', 'ba-settings-general', 'ba-settings-hours', 'ba-settings-holidays', 'ba-settings-appointments', 'ba-settings-payments'].includes(currentView)) {
                    setCurrentView('ba-settings-general');
                  }
                }}
                id="sidebar-ba-settings-accordion"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: ['ba-settings', 'ba-settings-general', 'ba-settings-hours', 'ba-settings-holidays', 'ba-settings-appointments', 'ba-settings-payments'].includes(currentView) ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: ['ba-settings', 'ba-settings-general', 'ba-settings-hours', 'ba-settings-holidays', 'ba-settings-appointments', 'ba-settings-payments'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!['ba-settings', 'ba-settings-general', 'ba-settings-hours', 'ba-settings-holidays', 'ba-settings-appointments', 'ba-settings-payments'].includes(currentView)) {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!['ba-settings', 'ba-settings-general', 'ba-settings-hours', 'ba-settings-holidays', 'ba-settings-appointments', 'ba-settings-payments'].includes(currentView)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Branch Settings</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: settingsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Branch Settings */}
              {settingsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'ba-settings-general', label: 'General' },
                    { key: 'ba-settings-hours', label: 'Operating Hours' },
                    { key: 'ba-settings-appointments', label: 'Appointment Settings' },
                    { key: 'ba-settings-payments', label: 'Payment Settings' },
                    { key: 'ba-settings-holidays', label: 'Holidays' }
                  ].map(sub => {
                    const isSubActive = (currentView === sub.key || (sub.key === 'ba-settings-general' && currentView === 'ba-settings'));
                    return (
                      <button
                        key={sub.key}
                        onClick={() => setCurrentView(sub.key)}
                        id={`sidebar-${sub.key}`}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSubActive ? '#E6F4F2' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#475569',
                          fontWeight: isSubActive ? '700' : '600',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Profile */}
              <button
                id="sidebar-ba-profile"
                onClick={() => setCurrentView('ba-profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: (currentView === 'ba-profile' || currentView === 'profile') ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: (currentView === 'ba-profile' || currentView === 'profile') ? '#0D9488' : '#475569',
                  fontWeight: (currentView === 'ba-profile' || currentView === 'profile') ? '700' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentView !== 'ba-profile' && currentView !== 'profile') {
                    e.currentTarget.style.background = 'rgba(241, 245, 249, 0.6)';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentView !== 'ba-profile' && currentView !== 'profile') {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Profile</span>
              </button>
            </div>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {/* Overview */}
              <button
                onClick={() => setCurrentView('receptionist-overview')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'receptionist-overview' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'receptionist-overview' ? '#0D9488' : '#475569',
                  fontWeight: '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
                <span>Overview</span>
              </button>

              {/* Appointments Accordion Header */}
              <div
                onClick={() => setAppointmentsMenuOpen(!appointmentsMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: ['schedule', 'appointments', 'dashboard', 'requests', 'today', 'day', 'week', 'month'].includes(currentView) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                  <span>Appointments</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: appointmentsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Appointments */}
              {appointmentsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {/* Requests */}
                  <button
                    onClick={() => setCurrentView('requests')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'requests' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'requests' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'requests' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <span>Requests</span>
                    <span
                      style={{
                        background: '#EF4444',
                        color: '#FFFFFF',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        minWidth: '18px',
                        height: '18px',
                        borderRadius: '9px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 4px'
                      }}
                    >
                      {appointmentRequests?.filter(r => r.status === 'Pending').length || 0}
                    </span>
                  </button>

                  {/* Schedule */}
                  <button
                    onClick={() => setCurrentView('schedule')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'schedule' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'schedule' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'schedule' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Schedule Grid
                  </button>

                  {/* Today */}
                  <button
                    onClick={() => setCurrentView('today')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'today' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'today' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'today' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Today
                  </button>

                  {/* Day View */}
                  <button
                    onClick={() => setCurrentView('day')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'day' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'day' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'day' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Day View
                  </button>

                  {/* Week Summary */}
                  <button
                    onClick={() => setCurrentView('week')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'week' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'week' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'week' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Week Summary
                  </button>

                  {/* Month Calendar */}
                  <button
                    onClick={() => setCurrentView('month')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: currentView === 'month' ? '#E6F4F2' : 'transparent',
                      color: currentView === 'month' ? '#0F766E' : '#475569',
                      fontWeight: currentView === 'month' ? '700' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Month Calendar
                  </button>
                </div>
              )}

              {/* Patients */}
              <button
                onClick={() => {
                  setSelectedPatient(null);
                  setCurrentView('patients');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: (currentView === 'patients' || currentView === 'add-patient') ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: (currentView === 'patients' || currentView === 'add-patient') ? '#0D9488' : '#475569',
                  fontWeight: '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                  <span>Patients</span>
                </div>
              </button>

              {/* Therapists Accordion */}
              <div
                onClick={() => setTherapistsMenuOpen(!therapistsMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: (currentView === 'therapists' || currentView.startsWith('therapists-')) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                  <span>Therapists</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: therapistsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Therapists */}
              {therapistsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'therapists', label: 'All Therapists' },
                    { key: 'therapists-availability', label: 'Availability' },
                    { key: 'therapists-hours', label: 'Working Hours' },
                    { key: 'therapists-services', label: 'Services' }
                  ].map(sub => (
                    <button
                      key={sub.key}
                      onClick={() => setCurrentView(sub.key)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: currentView === sub.key ? '#E6F4F2' : 'transparent',
                        color: currentView === sub.key ? '#0F766E' : '#475569',
                        fontWeight: currentView === sub.key ? '700' : '600',
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Payments Accordion */}
              <div
                onClick={() => setPaymentsMenuOpen(!paymentsMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: (currentView === 'payments' || currentView.startsWith('payments-')) ? '#0D9488' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                  </svg>
                  <span>Payments</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  style={{ transform: paymentsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {/* Submenu for Payments */}
              {paymentsMenuOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '32px' }}>
                  {[
                    { key: 'payments', label: 'All Payments' },
                    { key: 'payments-create', label: 'Create Payment' },
                    { key: 'payments-refunds', label: 'Refunds' }
                  ].map(sub => (
                    <button
                      key={sub.key}
                      onClick={() => setCurrentView(sub.key)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: currentView === sub.key ? '#E6F4F2' : 'transparent',
                        color: currentView === sub.key ? '#0F766E' : '#475569',
                        fontWeight: currentView === sub.key ? '700' : '600',
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Follow-ups */}
              <button
                onClick={() => setCurrentView('follow-ups')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'follow-ups' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'follow-ups' ? '#0D9488' : '#475569',
                  fontWeight: '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                <span>Follow-ups</span>
              </button>

              {/* Profile */}
              <button
                onClick={() => setCurrentView('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentView === 'profile' ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                  color: currentView === 'profile' ? '#0D9488' : '#475569',
                  fontWeight: '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Profile</span>
              </button>
            </div>
          )}
        </nav>

        {/* Bottom Section (Profile) */}
        <div style={{ marginTop: 'auto', flexShrink: 0, display: 'flex', flexDirection: 'column', paddingTop: '10px' }}>
          {/* Profile Card Dropdown Toggle (Bottom) */}
          <div style={{ position: 'relative', marginLeft: '-16px', marginRight: '-16px', marginBottom: '0' }}>
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                cursor: 'pointer', 
                padding: '14px 16px', 
                borderTop: '1px solid #E2E8F0', 
                background: '#FFFFFF', 
                transition: 'all 0.2s ease' 
              }}
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
            >
              {user.profilePic ? (
                <img 
                  src={user.profilePic} 
                  alt={user.name} 
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : user.role === 'THERAPIST' ? (
                <img 
                  src={'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=120'} 
                  alt="Dr. James Carter" 
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : user.role === 'RECEPTIONIST' ? (
                <img 
                  src={'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120'} 
                  alt="Receptionist" 
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : (
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.08)', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.92rem' }}>
                  {getProfileInitial()}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{ margin: 0, fontSize: '0.84rem', color: '#0F172A', fontWeight: '800', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.role === 'THERAPIST' ? 'Dr. James Carter' : user.role === 'RECEPTIONIST' ? (user.name || 'Receptionist') : user.name}
                </h4>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.72rem', color: '#64748B', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.role === 'THERAPIST' ? 'Physiotherapist' : user.role === 'RECEPTIONIST' ? (user.clinic?.name || 'CareStack Clinic') : user.role === 'BRANCH_ADMIN' ? 'Branch Admin' : user.role === 'CLINIC_ADMIN' ? 'Clinic Admin' : user.role}
                </p>
              </div>
              <svg width="12" height="12" fill="none" stroke="#64748B" strokeWidth="2.5" viewBox="0 0 24 24" style={{ marginLeft: 'auto' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>

            {showProfileMenu && (
              <div className="glass-panel" style={{ position: 'absolute', bottom: '70px', left: '16px', width: 'calc(100% - 32px)', zIndex: 100, padding: '8px', background: '#FFFFFF', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button 
                  className="btn btn-outline" 
                  id="btn-sidebar-my-profile"
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (user.role === 'BRANCH_ADMIN') setCurrentView('ba-profile');
                    else if (user.role === 'RECEPTIONIST') setCurrentView('profile');
                    else if (user.role === 'THERAPIST') setCurrentView('profile');
                    else setCurrentView('ca-profile');
                  }} 
                  style={{ width: '100%', borderColor: '#E2E8F0', color: '#0F172A', justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.84rem', fontWeight: '700', borderRadius: '8px', background: '#F8FAFC' }}
                >
                  👤 My Profile
                </button>
                <button 
                  className="btn btn-outline" 
                  onClick={handleLogout} 
                  style={{ width: '100%', borderColor: '#FCA5A5', color: '#EF4444', justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.84rem', fontWeight: '700', borderRadius: '8px' }}
                >
                  🚪 Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        {/* Content View */}
        <main style={{ flex: 1, padding: user.role === 'BRANCH_ADMIN' ? '28px 32px' : '40px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
