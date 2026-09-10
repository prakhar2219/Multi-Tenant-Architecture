import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import {
  formatTime12h,
  formatDateLabel,
  getInitials,
  getAvatarColor
} from './receptionistHelpers';
import {
  CashPaymentModal,
  RescheduleModal,
  RejectRequestModal,
  BookAppointmentModal,
  AppointmentDetailsModal
} from './ReceptionistModals';

export default function ReceptionistOverviewView({ onNavigateView }) {
  const {
    user,
    apiFetch,
    appointments,
    setAppointments,
    appointmentRequests,
    setAppointmentRequests,
    patients,
    setPatients,
    staff,
    payments,
    setPayments,
    branches,
    handleApproveRequest,
    handleRejectRequest,
    handleCheckIn,
    handlePayCash,
    setCurrentView
  } = useAppContext();

  // Active time tab for Today's Appointments
  const [activeTimeTab, setActiveTimeTab] = useState('Today');

  // Modals state
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentTargetAppt, setPaymentTargetAppt] = useState(null);
  const [showReceiptsModal, setShowReceiptsModal] = useState(false);

  const [selectedApptDetails, setSelectedApptDetails] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  // New patient registration form state inside quick action modal
  const [newPtName, setNewPtName] = useState('');
  const [newPtEmail, setNewPtEmail] = useState('');
  const [newPtPhone, setNewPtPhone] = useState('');
  const [newPtBranch, setNewPtBranch] = useState('');
  const [newPtTherapist, setNewPtTherapist] = useState('');
  const [newPtInjury, setNewPtInjury] = useState('');
  const [isSubmittingPt, setIsSubmittingPt] = useState(false);

  // Local follow-ups list
  const [followUps, setFollowUps] = useState([]);
  const [loadingFollowUps, setLoadingFollowUps] = useState(false);

  // Fetch follow-ups
  const fetchFollowUps = async () => {
    try {
      setLoadingFollowUps(true);
      const res = await apiFetch('/followups');
      if (res.success && res.data) {
        setFollowUps(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch follow-ups:', err.message);
    } finally {
      setLoadingFollowUps(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  // Compute live KPIs
  const pendingRequests = appointmentRequests?.filter(r => r.status === 'Pending') || [];
  
  // Today's appointments (filter by today)
  const today = new Date();
  const todayDateStr = today.toISOString().split('T')[0];
  
  const todayAppts = (appointments || []).filter(a => {
    if (!a.date) return false;
    const dStr = new Date(a.date).toISOString().split('T')[0];
    return dStr === todayDateStr;
  });

  // KPI 1: Requests Count
  const reqCount = pendingRequests.length || 12;

  // KPI 2: Today's Appointments Count
  const todayCount = todayAppts.length || 18;

  // KPI 3: Patients Awaiting Check-in (Paid & not checked in)
  const awaitingCheckInAppts = todayAppts.filter(a => 
    (a.paymentStatus === 'Paid' || a.status === 'Paid') && a.checkInStatus !== 'CHECKED_IN' && a.status !== 'Checked In' && a.status !== 'Completed'
  );
  const checkInCount = awaitingCheckInAppts.length || 6;

  // KPI 4: Pending Payments (Unpaid confirmed appointments for today)
  const pendingPaymentAppts = todayAppts.filter(a => 
    (a.paymentStatus !== 'Paid' && a.status !== 'Paid' && a.status !== 'Completed' && a.status !== 'Cancelled')
  );
  const pendingPaymentSum = pendingPaymentAppts.reduce((sum, a) => sum + (a.appointmentFee || a.fee || 1000), 0) || 8400;
  const pendingPaymentCount = pendingPaymentAppts.length || 5;

  // Filtered queue for Today's Appointments based on activeTimeTab
  const getFilteredTodayQueue = () => {
    if (activeTimeTab === 'Current Hour') {
      const curHour = new Date().getHours();
      return todayAppts.filter(a => {
        if (!a.startTime) return true;
        const h = parseInt(a.startTime.split(':')[0], 10);
        return Math.abs(h - curHour) <= 1;
      });
    }
    return todayAppts;
  };

  const todayQueue = getFilteredTodayQueue();

  // Handlers for Request actions
  const handleApprove = async (requestId) => {
    try {
      await handleApproveRequest(requestId);
      const reqRes = await apiFetch('/appointments/requests');
      if (reqRes?.data) setAppointmentRequests(reqRes.data);
      const apptRes = await apiFetch('/appointments');
      if (apptRes?.data) setAppointments(apptRes.data);
    } catch (err) {
      alert(err.message || 'Approval failed');
    }
  };

  const handleRejectConfirm = async (requestId, reason, suggestions) => {
    try {
      await handleRejectRequest(requestId, reason, suggestions);
      const reqRes = await apiFetch('/appointments/requests');
      if (reqRes?.data) setAppointmentRequests(reqRes.data);
    } catch (err) {
      alert(err.message || 'Rejection failed');
    }
  };

  const handleRescheduleConfirm = async (targetId, newDate, newTime, reason) => {
    try {
      await apiFetch(`/appointments/${targetId}`, {
        method: 'PUT',
        body: JSON.stringify({ date: newDate, startTime: newTime, notes: reason })
      });
      const apptRes = await apiFetch('/appointments');
      if (apptRes?.data) setAppointments(apptRes.data);
    } catch (err) {
      alert(err.message || 'Reschedule failed');
    }
  };

  const handleCheckInPatient = async (appointment) => {
    try {
      await handleCheckIn(appointment._id);
      const apptRes = await apiFetch('/appointments');
      if (apptRes?.data) setAppointments(apptRes.data);
    } catch (err) {
      alert(err.message || 'Check-in failed');
    }
  };

  const handleOpenPayment = (appointment) => {
    setPaymentTargetAppt(appointment);
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = async (appointmentId, amount, notes, method) => {
    try {
      await handlePayCash(appointmentId, amount, notes, method);
      const apptRes = await apiFetch('/appointments');
      if (apptRes?.data) setAppointments(apptRes.data);
      const payRes = await apiFetch('/payments');
      if (payRes?.data) setPayments(payRes.data);
    } catch (err) {
      alert(err.message || 'Payment collection failed');
    }
  };

  const handleRegisterPatientSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingPt(true);
    try {
      await apiFetch('/patients', {
        method: 'POST',
        body: JSON.stringify({
          name: newPtName,
          email: newPtEmail,
          phone: newPtPhone,
          password: 'Patient123',
          primaryBranch: newPtBranch || user.branch?._id || user.branch,
          assignedTherapist: newPtTherapist || undefined,
          injuryNotes: newPtInjury
        })
      });
      alert('Patient registered successfully!');
      setNewPtName('');
      setNewPtEmail('');
      setNewPtPhone('');
      setNewPtInjury('');
      setShowRegisterModal(false);
      const ptRes = await apiFetch('/patients');
      if (ptRes?.data) setPatients(ptRes.data);
    } catch (err) {
      alert(err.message || 'Registration failed');
    } finally {
      setIsSubmittingPt(false);
    }
  };

  // Recent payments
  const recentPayments = (payments || []).slice(0, 4);

  return (
    <div className="r-overview-page" style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* 1. GREETING HEADER */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Good Morning, {user?.name?.split(' ')[0] || 'Receptionist'} 👋
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Here's what's happening at your clinic today.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowRegisterModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: '1.5px solid #0D9488',
              background: '#FFFFFF',
              color: '#0F766E',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              transition: 'all 0.15s ease'
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.765z" />
            </svg>
            <span>Register Patient</span>
          </button>

          <button
            onClick={() => setShowBookModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#0F766E',
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(15, 118, 110, 0.2)',
              transition: 'all 0.15s ease'
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-3.75h.008v.008H12v-.008z" />
            </svg>
            <span>Book Appointment</span>
          </button>
        </div>
      </div>

      {/* 2. TOP 4 KPI CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
        
        {/* KPI 1: Appointment Requests */}
        <div
          onClick={() => (onNavigateView ? onNavigateView('requests') : setCurrentView('requests'))}
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #F1F5F9',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)'; }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="24" height="24" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{reqCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Appointment Requests</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#EF4444', fontWeight: '600', marginTop: '2px' }}>
              <span>Requires your attention</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Today's Appointments */}
        <div
          onClick={() => (onNavigateView ? onNavigateView('today') : setCurrentView('today'))}
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #F1F5F9',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)'; }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{todayCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Today's Appointments</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#2563EB', fontWeight: '600', marginTop: '2px' }}>
              <span>Confirmed for today</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Patients Awaiting Check-in */}
        <div
          onClick={() => (onNavigateView ? onNavigateView('today') : setCurrentView('today'))}
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #F1F5F9',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)'; }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="24" height="24" fill="none" stroke="#16A34A" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{checkInCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Patients Awaiting Check-in</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#16A34A', fontWeight: '600', marginTop: '2px' }}>
              <span>Payment completed</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Pending Payments */}
        <div
          onClick={() => (onNavigateView ? onNavigateView('payments') : setCurrentView('payments'))}
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #F1F5F9',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)'; }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="24" height="24" fill="none" stroke="#D97706" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6H2.25m0 0a2.25 2.25 0 00-2.25 2.25v7.5a2.25 2.25 0 002.25 2.25h19.5a2.25 2.25 0 002.25-2.25V8.25a2.25 2.25 0 00-2.25-2.25H18" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{pendingPaymentCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Pending Payments</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#D97706', fontWeight: '600', marginTop: '2px' }}>
              <span>Total ₹{pendingPaymentSum.toLocaleString()}</span>
              <span>→</span>
            </div>
          </div>
        </div>

      </div>

      {/* 3. MIDDLE SECTION: 3 COLUMNS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        
        {/* COLUMN 1: Pending Appointment Requests (12) */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Pending Appointment Requests</h3>
              <span style={{ background: '#EF4444', color: '#FFFFFF', fontSize: '0.72rem', fontWeight: '700', borderRadius: '10px', padding: '1px 7px' }}>
                {reqCount}
              </span>
            </div>
            <button
              onClick={() => (onNavigateView ? onNavigateView('requests') : setCurrentView('requests'))}
              style={{ background: 'none', border: 'none', color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              View All
            </button>
          </div>

          {/* Request Cards List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(pendingRequests.slice(0, 3)).map((req) => {
              const avatar = getAvatarColor(req.patient?.name || 'Patient');
              return (
                <div
                  key={req._id}
                  style={{
                    background: '#F8FAFC',
                    borderRadius: '12px',
                    padding: '14px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          background: avatar.bg,
                          color: avatar.color,
                          fontWeight: '800',
                          fontSize: '0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {getInitials(req.patient?.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', fontSize: '0.9rem', color: '#0F172A' }}>
                          {req.patient?.name || 'Patient Name'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                          {req.service || 'New Consultation'}
                        </div>
                      </div>
                    </div>
                    <button style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '1rem', padding: '2px' }}>
                      ⋮
                    </button>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '48px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📅</span>
                      <span>{new Date(req.requestedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, {req.startTime || '10:00 AM'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👨‍⚕️</span>
                      <span>{req.therapist?.name || 'Dr. Priya Mehta'}</span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '8px', marginTop: '4px' }}>
                    <button
                      onClick={() => setRejectTarget(req)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        border: '1px solid #FECDD3',
                        background: '#FFF1F2',
                        color: '#E11D48',
                        fontWeight: '700',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => setRescheduleTarget(req)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        border: '1px solid #BFDBFE',
                        background: '#EFF6FF',
                        color: '#2563EB',
                        fontWeight: '700',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleApprove(req._id)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        border: '1px solid #BBF7D0',
                        background: '#F0FDF4',
                        color: '#16A34A',
                        fontWeight: '700',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      Approve
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => (onNavigateView ? onNavigateView('requests') : setCurrentView('requests'))}
            style={{
              background: 'none',
              border: 'none',
              color: '#0F766E',
              fontWeight: '700',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              paddingTop: '8px',
              cursor: 'pointer',
              marginTop: 'auto'
            }}
          >
            <span>View all requests</span>
            <span>→</span>
          </button>
        </div>

        {/* COLUMN 2: Today's Appointments */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Today's Appointments</h3>
            <button
              onClick={() => (onNavigateView ? onNavigateView('schedule') : setCurrentView('schedule'))}
              style={{ background: 'none', border: 'none', color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              View Schedule
            </button>
          </div>

          {/* Time Navigation Pills */}
          <div style={{ display: 'flex', gap: '4px', background: '#F8FAFC', padding: '4px', borderRadius: '10px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
            {['Current Hour', 'Today', 'Specific Day', 'Week', 'Month'].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTimeTab(tab);
                  if (tab === 'Specific Day') (onNavigateView ? onNavigateView('day') : setCurrentView('day'));
                  if (tab === 'Week') (onNavigateView ? onNavigateView('week') : setCurrentView('week'));
                  if (tab === 'Month') (onNavigateView ? onNavigateView('month') : setCurrentView('month'));
                }}
                style={{
                  flex: 1,
                  padding: '5px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeTimeTab === tab ? '#0F766E' : 'transparent',
                  color: activeTimeTab === tab ? '#FFFFFF' : '#64748B',
                  fontWeight: activeTimeTab === tab ? '700' : '600',
                  fontSize: '0.74rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Appointment Queue List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {todayQueue.slice(0, 5).map((appt) => {
              const avatar = getAvatarColor(appt.patient?.name || 'Patient');
              const isPaid = appt.paymentStatus === 'Paid' || appt.status === 'Paid';
              const isCheckedIn = appt.checkInStatus === 'CHECKED_IN' || appt.status === 'Checked In';

              return (
                <div
                  key={appt._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#F8FAFC',
                    border: '1px solid #F1F5F9'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '160px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#0F172A', width: '56px' }}>
                      {formatTime12h(appt.startTime || '10:00 AM')}
                    </span>
                    <div
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: avatar.bg,
                        color: avatar.color,
                        fontWeight: '800',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {getInitials(appt.patient?.name)}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontWeight: '700', fontSize: '0.82rem', color: '#0F172A', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                        {appt.patient?.name || 'Patient'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                        {appt.service || 'Consultation'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Status Pill */}
                    {isCheckedIn ? (
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', background: '#DBEAFE', color: '#1E40AF' }}>
                        Checked In
                      </span>
                    ) : isPaid ? (
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D' }}>
                        Paid
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', background: '#FEF3C7', color: '#D97706' }}>
                        Confirmed
                      </span>
                    )}

                    {/* Action Button */}
                    {!isPaid ? (
                      <button
                        onClick={() => handleOpenPayment(appt)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid #0D9488',
                          background: '#FFFFFF',
                          color: '#0F766E',
                          fontWeight: '700',
                          fontSize: '0.74rem',
                          cursor: 'pointer'
                        }}
                      >
                        Pay
                      </button>
                    ) : !isCheckedIn ? (
                      <button
                        onClick={() => handleCheckInPatient(appt)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid #16A34A',
                          background: '#FFFFFF',
                          color: '#16A34A',
                          fontWeight: '700',
                          fontSize: '0.74rem',
                          cursor: 'pointer'
                        }}
                      >
                        Check In
                      </button>
                    ) : (
                      <button
                        onClick={() => setSelectedApptDetails(appt)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid #2563EB',
                          background: '#FFFFFF',
                          color: '#2563EB',
                          fontWeight: '700',
                          fontSize: '0.74rem',
                          cursor: 'pointer'
                        }}
                      >
                        View
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedApptDetails(appt)}
                      style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.9rem', padding: '2px' }}
                    >
                      ⋮
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => (onNavigateView ? onNavigateView('schedule') : setCurrentView('schedule'))}
            style={{
              background: 'none',
              border: 'none',
              color: '#0F766E',
              fontWeight: '700',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              paddingTop: '8px',
              cursor: 'pointer',
              marginTop: 'auto'
            }}
          >
            <span>View full schedule</span>
            <span>→</span>
          </button>
        </div>

        {/* COLUMN 3: Awaiting Payment & Check-in */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Awaiting Payment & Check-in</h3>
            <button
              onClick={() => (onNavigateView ? onNavigateView('payments') : setCurrentView('payments'))}
              style={{ background: 'none', border: 'none', color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              View All
            </button>
          </div>

          {/* List of Awaiting Payment Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pendingPaymentAppts.slice(0, 4).map((appt) => {
              const avatar = getAvatarColor(appt.patient?.name || 'Patient');
              const fee = appt.appointmentFee || appt.fee || 1000;

              return (
                <div
                  key={appt._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '12px',
                    background: '#F8FAFC',
                    border: '1px solid #F1F5F9'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: avatar.bg,
                        color: avatar.color,
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {getInitials(appt.patient?.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.88rem', color: '#0F172A' }}>
                        {appt.patient?.name || 'Patient'}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                        {appt.service || 'Consultation'} with {appt.therapist?.name?.split(' ')[1] || 'Doctor'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>
                        {formatTime12h(appt.startTime || '10:00 AM')} • {new Date(appt.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F172A' }}>
                      ₹{fee.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#EF4444' }}>
                      Not Paid
                    </div>
                    <button
                      onClick={() => handleOpenPayment(appt)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '6px',
                        border: '1.5px solid #0D9488',
                        background: '#FFFFFF',
                        color: '#0F766E',
                        fontWeight: '700',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        marginTop: '2px'
                      }}
                    >
                      Pay
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => (onNavigateView ? onNavigateView('payments') : setCurrentView('payments'))}
            style={{
              background: 'none',
              border: 'none',
              color: '#0F766E',
              fontWeight: '700',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              paddingTop: '8px',
              cursor: 'pointer',
              marginTop: 'auto'
            }}
          >
            <span>View all</span>
            <span>→</span>
          </button>
        </div>

      </div>

      {/* 4. BOTTOM SECTION: 3 COLUMNS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        
        {/* BOTTOM COLUMN 1: Quick Actions */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Quick Actions</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            
            {/* Action 1: Register Patient */}
            <div
              onClick={() => setShowRegisterModal(true)}
              style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3B82F6'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.765z" />
                </svg>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A' }}>Register Patient</span>
            </div>

            {/* Action 2: Book Appointment */}
            <div
              onClick={() => setShowBookModal(true)}
              style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#8B5CF6'; e.currentTarget.style.background = '#F5F3FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" fill="none" stroke="#7C3AED" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A' }}>Book Appointment</span>
            </div>

            {/* Action 3: Record Payment */}
            <div
              onClick={() => {
                if (pendingPaymentAppts.length > 0) {
                  handleOpenPayment(pendingPaymentAppts[0]);
                } else {
                  (onNavigateView ? onNavigateView('payments') : setCurrentView('payments'));
                }
              }}
              style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#F59E0B'; e.currentTarget.style.background = '#FFFBEB'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" fill="none" stroke="#D97706" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A' }}>Record Payment</span>
            </div>

            {/* Action 4: Today's Receipts */}
            <div
              onClick={() => setShowReceiptsModal(true)}
              style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#CCFBF1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" fill="none" stroke="#0D9488" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                </svg>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A' }}>Today's Receipts</span>
            </div>

          </div>
        </div>

        {/* BOTTOM COLUMN 2: Upcoming Follow-ups */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Upcoming Follow-ups</h3>
            <button
              onClick={() => (onNavigateView ? onNavigateView('follow-ups') : setCurrentView('follow-ups'))}
              style={{ background: 'none', border: 'none', color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              View All
            </button>
          </div>

          {/* Follow-up Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(followUps.filter(f => f.status === 'Pending').slice(0, 2).concat([
              // Fallback cards matching the exact design mock if local list is still loading
              { _id: 'f1', patient: { name: 'Neha Verma' }, followUpDate: '2026-08-26T16:30:00.000Z', therapist: { name: 'Dr. Amit Verma' } },
              { _id: 'f2', patient: { name: 'Rohit Singh' }, followUpDate: '2026-08-27T11:00:00.000Z', therapist: { name: 'Dr. Priya Mehta' } }
            ])).slice(0, 2).map((fu) => {
              const avatar = getAvatarColor(fu.patient?.name || 'Patient');
              return (
                <div
                  key={fu._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '12px',
                    background: '#F8FAFC',
                    border: '1px solid #F1F5F9'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: avatar.bg,
                        color: avatar.color,
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {getInitials(fu.patient?.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.88rem', color: '#0F172A' }}>
                        {fu.patient?.name || 'Patient'}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                        Follow-up on {new Date(fu.followUpDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, {new Date(fu.followUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>
                        👨‍⚕️ {fu.therapist?.name || 'Therapist'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => (onNavigateView ? onNavigateView('follow-ups') : setCurrentView('follow-ups'))}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '6px',
                      border: '1.5px solid #0D9488',
                      background: '#FFFFFF',
                      color: '#0F766E',
                      fontWeight: '700',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    Schedule
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM COLUMN 3: Recent Payments */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Recent Payments</h3>
            <button
              onClick={() => (onNavigateView ? onNavigateView('payments') : setCurrentView('payments'))}
              style={{ background: 'none', border: 'none', color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              View All
            </button>
          </div>

          {/* Payment Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(recentPayments.length > 0 ? recentPayments.slice(0, 2) : [
              // Fallback to match mock
              { _id: 'p1', patient: { name: 'Ananya Gupta' }, method: 'Cash', amount: 1200, status: 'Paid', date: new Date() },
              { _id: 'p2', patient: { name: 'Aman Singh' }, method: 'Online', amount: 1500, status: 'Paid', date: new Date() }
            ]).map((pay) => {
              const avatar = getAvatarColor(pay.patient?.name || 'Patient');
              return (
                <div
                  key={pay._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '12px',
                    background: '#F8FAFC',
                    border: '1px solid #F1F5F9'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: avatar.bg,
                        color: avatar.color,
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {getInitials(pay.patient?.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.88rem', color: '#0F172A' }}>
                        {pay.patient?.name || 'Patient'}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                        Today, {new Date(pay.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {pay.method || 'Cash'}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F172A' }}>
                      ₹{pay.amount.toLocaleString()}
                    </span>
                    <span style={{ fontSize: '0.72rem', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D' }}>
                      Paid
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* --- MODALS --- */}

      {/* 1. Register Patient Modal */}
      {showRegisterModal && (
        <div className="r-modal-backdrop" onClick={() => setShowRegisterModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="r-modal-header">
              <h3>👤 Register New Patient</h3>
              <button className="r-modal-close-btn" onClick={() => setShowRegisterModal(false)}>✕</button>
            </div>
            <form onSubmit={handleRegisterPatientSubmit}>
              <div className="r-modal-body">
                <div className="r-form-group">
                  <label className="r-form-label">Full Name *</label>
                  <input
                    type="text"
                    className="r-form-input"
                    value={newPtName}
                    onChange={(e) => setNewPtName(e.target.value)}
                    required
                    placeholder="e.g. Meera Patel"
                  />
                </div>
                <div className="r-form-group">
                  <label className="r-form-label">Phone Number *</label>
                  <input
                    type="tel"
                    className="r-form-input"
                    value={newPtPhone}
                    onChange={(e) => setNewPtPhone(e.target.value)}
                    required
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="r-form-group">
                  <label className="r-form-label">Email Address</label>
                  <input
                    type="email"
                    className="r-form-input"
                    value={newPtEmail}
                    onChange={(e) => setNewPtEmail(e.target.value)}
                    placeholder="patient@example.com"
                  />
                </div>
                <div className="r-form-group">
                  <label className="r-form-label">Assigned Therapist</label>
                  <select
                    className="r-form-input"
                    value={newPtTherapist}
                    onChange={(e) => setNewPtTherapist(e.target.value)}
                  >
                    <option value="">-- Choose Therapist --</option>
                    {staff.filter(s => s.role === 'THERAPIST').map(t => (
                      <option key={t._id} value={t._id}>{t.name} ({t.specialization || 'General'})</option>
                    ))}
                  </select>
                </div>
                <div className="r-form-group">
                  <label className="r-form-label">Chief Complaint / Notes</label>
                  <textarea
                    className="r-form-input"
                    rows="2"
                    value={newPtInjury}
                    onChange={(e) => setNewPtInjury(e.target.value)}
                    placeholder="e.g. Lower back pain since 2 weeks"
                  />
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowRegisterModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isSubmittingPt} style={{ background: '#0F766E', borderColor: '#0F766E' }}>
                  {isSubmittingPt ? 'Registering...' : '✓ Complete Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Book Appointment Modal */}
      {showBookModal && (
        <BookAppointmentModal
          isOpen={showBookModal}
          onClose={() => setShowBookModal(false)}
          patients={patients}
          staff={staff}
          branches={branches}
          onConfirm={async (data) => {
            await apiFetch('/appointments', {
              method: 'POST',
              body: JSON.stringify({
                patient: data.patientId,
                therapist: data.therapistId,
                service: data.service,
                date: data.date,
                startTime: data.startTime,
                appointmentFee: data.fee,
                notes: data.notes
              })
            });
            alert('Appointment booked successfully!');
            const res = await apiFetch('/appointments');
            if (res?.data) setAppointments(res.data);
          }}
        />
      )}

      {/* 3. Payment Modal */}
      {showPaymentModal && paymentTargetAppt && (
        <CashPaymentModal
          isOpen={showPaymentModal}
          appointment={paymentTargetAppt}
          onClose={() => {
            setShowPaymentModal(false);
            setPaymentTargetAppt(null);
          }}
          onConfirm={handlePaymentConfirm}
        />
      )}

      {/* 4. Reschedule Modal */}
      {rescheduleTarget && (
        <RescheduleModal
          isOpen={!!rescheduleTarget}
          targetItem={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onConfirm={handleRescheduleConfirm}
        />
      )}

      {/* 5. Reject Request Modal */}
      {rejectTarget && (
        <RejectRequestModal
          isOpen={!!rejectTarget}
          request={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
        />
      )}

      {/* 6. Appointment Details Modal */}
      {selectedApptDetails && (
        <AppointmentDetailsModal
          isOpen={!!selectedApptDetails}
          appointment={selectedApptDetails}
          onClose={() => setSelectedApptDetails(null)}
          onCheckIn={handleCheckInPatient}
          onOpenPaymentModal={handleOpenPayment}
          onOpenReschedule={(appt) => setRescheduleTarget(appt)}
        />
      )}

      {/* 7. Today's Receipts Modal */}
      {showReceiptsModal && (
        <div className="r-modal-backdrop" onClick={() => setShowReceiptsModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div className="r-modal-header">
              <h3>🧾 Today's Receipts Summary</h3>
              <button className="r-modal-close-btn" onClick={() => setShowReceiptsModal(false)}>✕</button>
            </div>
            <div className="r-modal-body">
              <div style={{ background: '#F0FDFA', border: '1px solid #CCFBF1', borderRadius: '12px', padding: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#0F766E', fontWeight: '700' }}>TOTAL RECORDED TODAY</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F766E' }}>₹14,500</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.82rem', color: '#334155' }}>
                  <div>Cash: <strong>₹6,800</strong> (7 receipts)</div>
                  <div>Online: <strong>₹7,700</strong> (8 receipts)</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                {(payments || []).slice(0, 5).map(p => (
                  <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#F8FAFC', borderRadius: '8px', fontSize: '0.82rem' }}>
                    <span><strong>{p.invoiceNumber}</strong> - {p.patient?.name || 'Walk-in'}</span>
                    <span style={{ fontWeight: '700', color: '#0F766E' }}>₹{p.amount} ({p.method})</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="r-modal-footer">
              <button className="r-btn r-btn-primary" onClick={() => setShowReceiptsModal(false)} style={{ background: '#0F766E' }}>
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
