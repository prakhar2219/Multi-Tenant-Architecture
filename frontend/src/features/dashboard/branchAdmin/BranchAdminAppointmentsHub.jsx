import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../../context/AppContext';
import AppointmentsMasterView from '../receptionist/AppointmentsMasterView';
import AppointmentRequestsView from '../receptionist/AppointmentRequestsView';
import AppointmentScheduleGridView from '../receptionist/AppointmentScheduleGridView';
import TodayAppointmentsView from '../receptionist/TodayAppointmentsView';
import SpecificDayView from '../receptionist/SpecificDayView';
import WeekSummaryView from '../receptionist/WeekSummaryView';
import MonthCalendarView from '../receptionist/MonthCalendarView';
import {
  CashPaymentModal,
  RescheduleModal,
  RejectRequestModal,
  BookAppointmentModal,
  AppointmentDetailsModal
} from '../receptionist/ReceptionistModals';
import '../receptionist/ReceptionistPages.css';

export default function BranchAdminAppointmentsHub({ initialView = 'appointments' }) {
  const {
    appointments = [],
    setAppointments,
    appointmentRequests = [],
    setAppointmentRequests,
    patients = [],
    setPatients,
    staff = [],
    branches = [],
    user,
    apiFetch,
    showToast,
    fetchReceptionistData,
    currentView,
    setCurrentView
  } = useAppContext();

  // Helper to map incoming sidebar route to internal tab key
  const mapRouteToSubView = (routeKey) => {
    if (routeKey === 'ba-appointments-schedule') return 'schedule';
    if (routeKey === 'ba-appointments-requests') return 'requests';
    if (routeKey === 'ba-appointments-today') return 'today';
    if (['ca-appointments', 'ba-appointments', 'ba-appointments-history', 'appointments'].includes(routeKey)) {
      return 'appointments';
    }
    if (['requests', 'schedule', 'today', 'day', 'week', 'month'].includes(routeKey)) {
      return routeKey;
    }
    return 'appointments';
  };

  const [activeSubView, setActiveSubView] = useState(() => mapRouteToSubView(initialView));

  // Keep in sync if currentView changes from parent sidebar
  useEffect(() => {
    const mapped = mapRouteToSubView(currentView);
    if (mapped) {
      setActiveSubView(mapped);
    }
  }, [currentView]);

  // Selected date for day view, week view, month view
  const [selectedDate, setSelectedDate] = useState(() => {
    const hasAug2026 = (appointments || []).some(a => {
      const d = new Date(a.date);
      return d.getUTCFullYear() === 2026 && d.getUTCMonth() === 7;
    });
    return hasAug2026 ? new Date(Date.UTC(2026, 7, 26, 12, 0, 0)) : new Date();
  });

  // Modals state
  const [cashModalAppt, setCashModalAppt] = useState(null);
  const [rescheduleItem, setRescheduleItem] = useState(null);
  const [rejectItem, setRejectItem] = useState(null);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [detailsModalAppt, setDetailsModalAppt] = useState(null);

  // Filter staff to therapists belonging to this branch (or all therapists if no branch filter)
  const branchTherapists = useMemo(() => {
    return (staff || []).filter(s => {
      if (s.role !== 'THERAPIST') return false;
      if (!user?.branch) return true;
      const sBranchId = s.branch?._id || s.branch;
      return String(sBranchId) === String(user.branch);
    });
  }, [staff, user?.branch]);

  // Filter branch patients
  const branchPatients = useMemo(() => {
    if (!user?.branch) return patients || [];
    return (patients || []).filter(p => {
      const pBranchId = p.primaryBranch?._id || p.primaryBranch || p.branch?._id || p.branch;
      return !pBranchId || String(pBranchId) === String(user.branch);
    });
  }, [patients, user?.branch]);

  // Current branch details
  const currentBranchObj = useMemo(() => {
    return (branches || []).find(b => String(b._id) === String(user?.branch));
  }, [branches, user?.branch]);

  // Switch sub-views
  const handleSwitchSubView = (viewKey) => {
    setActiveSubView(viewKey);
  };

  // Drilldown handler: navigate to specific day view for a given date
  const handleDrillDownDay = (targetDate) => {
    setSelectedDate(new Date(targetDate));
    setActiveSubView('day');
  };

  // Refresh appointments & requests
  const handleRefresh = async () => {
    try {
      if (fetchReceptionistData) {
        await fetchReceptionistData();
      } else {
        const [apptsRes, reqsRes] = await Promise.all([
          apiFetch('/appointments'),
          apiFetch('/appointments/requests')
        ]);
        if (apptsRes?.data) setAppointments(apptsRes.data);
        if (reqsRes?.data) setAppointmentRequests(reqsRes.data);
      }
      showToast('Appointments data refreshed');
    } catch (err) {
      showToast(err.message || 'Failed to refresh data');
    }
  };

  // 1. APPROVE REQUEST HANDLER
  const handleApproveRequest = async (request) => {
    try {
      await apiFetch(`/appointments/${request._id}/approve`, {
        method: 'PATCH'
      });
      showToast(`Appointment request for ${request.patient?.name || 'Patient'} approved!`);

      // Update local state
      setAppointmentRequests(prev => prev.filter(r => r._id !== request._id));
      const updatedAppts = await apiFetch('/appointments');
      if (updatedAppts?.data) setAppointments(updatedAppts.data);
    } catch (err) {
      showToast(err.message || 'Failed to approve request');
    }
  };

  // 2. CHECK-IN APPOINTMENT HANDLER
  const handleCheckIn = async (appointment) => {
    try {
      await apiFetch(`/appointments/${appointment._id}/check-in`, {
        method: 'POST'
      });
      showToast(`✓ ${appointment.patient?.name || 'Patient'} has been checked in!`);

      setAppointments(prev =>
        prev.map(a => a._id === appointment._id ? { ...a, status: 'Checked In' } : a)
      );
    } catch (err) {
      showToast(err.message || 'Check-in failed');
    }
  };

  // 3. CASH / ONLINE PAYMENT CONFIRM HANDLER
  const handleConfirmCashPayment = async (apptId, amount, notes, method = 'cash') => {
    await apiFetch('/payments/cash', {
      method: 'POST',
      body: JSON.stringify({
        appointmentId: apptId,
        amount,
        notes,
        method
      })
    });
    showToast(`Payment of ₹${amount} recorded as Paid via ${method === 'online' ? 'Online' : 'Cash'}!`);

    setAppointments(prev =>
      prev.map(a => a._id === apptId ? { ...a, paymentStatus: 'Paid', paymentMethod: method } : a)
    );
  };

  // 4. RESCHEDULE CONFIRM HANDLER
  const handleConfirmReschedule = async (id, newDate, newTime, reason) => {
    await apiFetch(`/appointments/${id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({
        date: newDate,
        startTime: newTime,
        reason
      })
    });
    showToast('Appointment rescheduled successfully!');

    const updated = await apiFetch('/appointments');
    if (updated?.data) setAppointments(updated.data);
    const updatedReqs = await apiFetch('/appointments/requests');
    if (updatedReqs?.data) setAppointmentRequests(updatedReqs.data);
  };

  // 5. REJECT REQUEST CONFIRM HANDLER
  const handleConfirmReject = async (id, reason, suggestedDates) => {
    await apiFetch(`/appointments/requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({
        reason,
        suggestedDates: suggestedDates.split(',').map(s => s.trim()).filter(Boolean)
      })
    });
    showToast('Request decline notification sent to patient');

    setAppointmentRequests(prev => prev.filter(r => r._id !== id));
  };

  // 6. BOOK NEW APPOINTMENT HANDLER
  const handleConfirmBooking = async (formData) => {
    await apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patient: formData.patientId,
        therapist: formData.therapistId,
        branch: user?.branch,
        service: formData.service || 'Physical Therapy Session',
        date: formData.date,
        startTime: formData.startTime,
        fee: formData.fee,
        appointmentFee: formData.fee,
        notes: formData.notes,
        status: 'Confirmed',
        paymentStatus: 'Unpaid'
      })
    });
    showToast('New appointment scheduled successfully!');

    const updated = await apiFetch('/appointments');
    if (updated?.data) setAppointments(updated.data);
  };

  const pendingRequestsCount = (appointmentRequests || []).filter(
    r => r.status === 'Pending' || (!r.status && !r.isReschedule)
  ).length;

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', color: '#0F172A', paddingBottom: '60px' }}>
      {/* BRANCH ADMIN CONTEXT HEADER */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '20px',
        padding: '16px 20px',
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: '1.25rem'
          }}>
            📅
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
                Branch Appointments & Scheduling Hub
              </h1>
              <span style={{
                background: '#CCFBF1',
                color: '#0F766E',
                fontSize: '0.75rem',
                fontWeight: '700',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                {currentBranchObj?.name || 'Varanasi Branch'}
              </span>
            </div>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>
              Coordinate patient consultations, manage schedules, approve incoming requests, and record payments for your branch.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleRefresh}
            className="r-btn r-btn-outline"
            style={{ padding: '8px 14px', fontSize: '0.84rem' }}
            title="Refresh appointments data"
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => setIsBookModalOpen(true)}
            className="r-btn r-btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.86rem', background: '#0D9488', borderColor: '#0D9488' }}
            id="ba-book-appointment-btn"
          >
            + Schedule Appointment
          </button>
        </div>
      </div>

      {/* HUB TOP VIEW SELECTOR BAR */}
      <div className="r-hub-nav-bar">
        <div className="r-hub-tabs-group">
          {/* Master Appointments Table Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'appointments' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('appointments')}
            id="tab-appointments-master"
          >
            <span style={{ fontSize: '1rem' }}>📋</span>
            <span>All Appointments</span>
          </button>

          {/* Requests Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'requests' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('requests')}
            id="tab-appointments-requests"
          >
            <span style={{ fontSize: '1rem' }}>📥</span>
            <span>Booking Requests</span>
            {pendingRequestsCount > 0 && (
              <span className="r-hub-tab-badge">
                {pendingRequestsCount}
              </span>
            )}
          </button>

          {/* Schedule Grid Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'schedule' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('schedule')}
            id="tab-appointments-schedule"
          >
            <span style={{ fontSize: '1rem' }}>📅</span>
            <span>Week Schedule Grid</span>
          </button>

          {/* Today Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'today' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('today')}
            id="tab-appointments-today"
          >
            <span style={{ fontSize: '1rem' }}>🕒</span>
            <span>Today's Queue</span>
          </button>

          {/* Day View Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'day' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('day')}
          >
            <span style={{ fontSize: '1rem' }}>🗓️</span>
            <span>Day View</span>
          </button>

          {/* Week Summary Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'week' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('week')}
          >
            <span style={{ fontSize: '1rem' }}>📊</span>
            <span>Week Summary</span>
          </button>

          {/* Month Calendar Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'month' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('month')}
          >
            <span style={{ fontSize: '1rem' }}>📆</span>
            <span>Month Calendar</span>
          </button>
        </div>
      </div>

      {/* RENDER THE ACTIVE SUB-VIEW */}
      <div style={{ marginTop: '16px' }}>
        {/* MASTER APPOINTMENTS TABLE VIEW */}
        {activeSubView === 'appointments' && (
          <AppointmentsMasterView
            appointments={appointments || []}
            staff={branchTherapists}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onCheckIn={handleCheckIn}
            onOpenPaymentModal={(appt) => setCashModalAppt(appt)}
            onOpenApptDetails={(appt) => setDetailsModalAppt(appt)}
            onOpenReschedule={(appt) => setRescheduleItem(appt)}
            onOpenReject={(appt) => setRejectItem(appt)}
            onApprove={handleApproveRequest}
            onOpenBookModal={() => setIsBookModalOpen(true)}
            onRefresh={handleRefresh}
          />
        )}

        {/* PANEL 1: APPOINTMENT REQUESTS */}
        {activeSubView === 'requests' && (
          <AppointmentRequestsView
            requests={appointmentRequests || []}
            onApprove={handleApproveRequest}
            onOpenReschedule={(req) => setRescheduleItem(req)}
            onOpenReject={(req) => setRejectItem(req)}
            onOpenBookModal={() => setIsBookModalOpen(true)}
            onRefresh={handleRefresh}
          />
        )}

        {/* PANEL 2: WEEK SCHEDULE GRID */}
        {activeSubView === 'schedule' && (
          <AppointmentScheduleGridView
            appointments={appointments || []}
            staff={branchTherapists}
            currentDate={selectedDate}
            onDateChange={setSelectedDate}
            onDrillDownDay={handleDrillDownDay}
            onOpenApptDetails={(appt) => setDetailsModalAppt(appt)}
            onOpenPaymentModal={(appt) => setCashModalAppt(appt)}
            onCheckIn={handleCheckIn}
          />
        )}

        {/* PANEL 3: TODAY'S APPOINTMENTS */}
        {activeSubView === 'today' && (
          <TodayAppointmentsView
            appointments={appointments || []}
            staff={branchTherapists}
            targetDate={selectedDate}
            onCheckIn={handleCheckIn}
            onOpenPaymentModal={(appt) => setCashModalAppt(appt)}
            onOpenApptDetails={(appt) => setDetailsModalAppt(appt)}
            onOpenBookModal={() => setIsBookModalOpen(true)}
            onRefresh={handleRefresh}
          />
        )}

        {/* PANEL 4: SPECIFIC DAY VIEW */}
        {activeSubView === 'day' && (
          <SpecificDayView
            appointments={appointments || []}
            staff={branchTherapists}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onCheckIn={handleCheckIn}
            onOpenPaymentModal={(appt) => setCashModalAppt(appt)}
            onOpenReschedule={(appt) => setRescheduleItem(appt)}
            onOpenApptDetails={(appt) => setDetailsModalAppt(appt)}
            onOpenBookModal={() => setIsBookModalOpen(true)}
            onRefresh={handleRefresh}
          />
        )}

        {/* PANEL 5: WEEK VIEW SUMMARY */}
        {activeSubView === 'week' && (
          <WeekSummaryView
            appointments={appointments || []}
            currentDate={selectedDate}
            onDateChange={setSelectedDate}
            onDrillDownDay={handleDrillDownDay}
          />
        )}

        {/* PANEL 6: MONTH VIEW CALENDAR MATRIX */}
        {activeSubView === 'month' && (
          <MonthCalendarView
            appointments={appointments || []}
            currentDate={selectedDate}
            onDateChange={setSelectedDate}
            onDrillDownDay={handleDrillDownDay}
          />
        )}
      </div>

      {/* INTERACTIVE MODALS */}
      <CashPaymentModal
        appointment={cashModalAppt}
        isOpen={Boolean(cashModalAppt)}
        onClose={() => setCashModalAppt(null)}
        onConfirm={handleConfirmCashPayment}
      />

      <RescheduleModal
        targetItem={rescheduleItem}
        isOpen={Boolean(rescheduleItem)}
        onClose={() => setRescheduleItem(null)}
        onConfirm={handleConfirmReschedule}
      />

      <RejectRequestModal
        request={rejectItem}
        isOpen={Boolean(rejectItem)}
        onClose={() => setRejectItem(null)}
        onConfirm={handleConfirmReject}
      />

      <BookAppointmentModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        patients={branchPatients}
        staff={branchTherapists}
        branches={branches || []}
        onConfirm={handleConfirmBooking}
      />

      <AppointmentDetailsModal
        appointment={detailsModalAppt}
        isOpen={Boolean(detailsModalAppt)}
        onClose={() => setDetailsModalAppt(null)}
        onCheckIn={handleCheckIn}
        onOpenPaymentModal={(appt) => setCashModalAppt(appt)}
        onOpenReschedule={(appt) => setRescheduleItem(appt)}
      />
    </div>
  );
}
