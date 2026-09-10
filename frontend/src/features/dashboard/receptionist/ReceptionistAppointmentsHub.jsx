import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import AppointmentsMasterView from './AppointmentsMasterView';
import AppointmentRequestsView from './AppointmentRequestsView';
import AppointmentScheduleGridView from './AppointmentScheduleGridView';
import TodayAppointmentsView from './TodayAppointmentsView';
import SpecificDayView from './SpecificDayView';
import WeekSummaryView from './WeekSummaryView';
import MonthCalendarView from './MonthCalendarView';
import {
  CashPaymentModal,
  RescheduleModal,
  RejectRequestModal,
  BookAppointmentModal,
  AppointmentDetailsModal
} from './ReceptionistModals';
import './ReceptionistPages.css';

export default function ReceptionistAppointmentsHub({ initialView = 'appointments', onNavigateView }) {
  const {
    appointments,
    setAppointments,
    appointmentRequests,
    setAppointmentRequests,
    patients,
    setPatients,
    staff,
    branches,
    user,
    apiFetch,
    showToast,
    fetchReceptionistData,
    currentView,
    setCurrentView
  } = useAppContext();

  // Active view inside receptionist appointment hub:
  // 'appointments', 'requests', 'schedule', 'today', 'day', 'week', 'month'
  const [activeSubView, setActiveSubView] = useState(() => {
    if (['appointments', 'requests', 'schedule', 'today', 'day', 'week', 'month'].includes(currentView)) {
      return currentView;
    }
    if (['appointments', 'requests', 'schedule', 'today', 'day', 'week', 'month'].includes(initialView)) {
      return initialView;
    }
    return 'appointments';
  });

  // Sync when currentView changes from sidebar
  useEffect(() => {
    if (['appointments', 'requests', 'schedule', 'today', 'day', 'week', 'month'].includes(currentView)) {
      setActiveSubView(currentView);
    }
  }, [currentView]);

  // Selected date for day view, week view, month view
  // Default to 2026-08-26 if August 2026 data exists, otherwise today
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

  // Switch views and notify parent
  const handleSwitchSubView = (viewKey) => {
    setActiveSubView(viewKey);
    if (setCurrentView) setCurrentView(viewKey);
  };

  // Drilldown handler: navigate to specific day view for a given date
  const handleDrillDownDay = (targetDate) => {
    setSelectedDate(new Date(targetDate));
    setActiveSubView('day');
  };

  // Refresh all receptionist data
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
      showToast('Data refreshed successfully');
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

      // Update local state
      setAppointments(prev =>
        prev.map(a => a._id === appointment._id ? { ...a, status: 'Checked In' } : a)
      );
    } catch (err) {
      showToast(err.message || 'Check-in failed');
    }
  };

  // 3. CASH / ONLINE PAYMENT CONFIRM HANDLER (Matching Point 8)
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

    // Update appointment paymentStatus to Paid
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

    // Refresh appointments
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

    // Remove from local pending requests
    setAppointmentRequests(prev => prev.filter(r => r._id !== id));
  };

  // 6. BOOK NEW APPOINTMENT HANDLER
  const handleConfirmBooking = async (formData) => {
    const res = await apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patient: formData.patientId,
        therapist: formData.therapistId,
        service: formData.service,
        date: formData.date,
        startTime: formData.startTime,
        fee: formData.fee,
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
      {/* HUB TOP VIEW SELECTOR BAR */}
      <div className="r-hub-nav-bar">
        <div className="r-hub-tabs-group">
          {/* 0. Master Appointments Table Tab (User Specification) */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'appointments' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('appointments')}
          >
            <span style={{ fontSize: '1rem' }}>📋</span>
            <span>Appointments</span>
          </button>

          {/* 1. Requests Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'requests' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('requests')}
          >
            <span style={{ fontSize: '1rem' }}>📥</span>
            <span>Appointment Requests</span>
            {pendingRequestsCount > 0 && (
              <span className="r-hub-tab-badge">
                {pendingRequestsCount}
              </span>
            )}
          </button>

          {/* 2. Schedule Grid Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'schedule' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('schedule')}
          >
            <span style={{ fontSize: '1rem' }}>📅</span>
            <span>Week Schedule Grid</span>
          </button>

          {/* 3. Today Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'today' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('today')}
          >
            <span style={{ fontSize: '1rem' }}>🕒</span>
            <span>Today's Queue</span>
          </button>

          {/* 4. Day View Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'day' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('day')}
          >
            <span style={{ fontSize: '1rem' }}>🗓️</span>
            <span>Day View</span>
          </button>

          {/* 5. Week Summary Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'week' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('week')}
          >
            <span style={{ fontSize: '1rem' }}>📊</span>
            <span>Week Summary</span>
          </button>

          {/* 6. Month Calendar Tab */}
          <button
            className={`r-hub-tab-btn ${activeSubView === 'month' ? 'active' : ''}`}
            onClick={() => handleSwitchSubView('month')}
          >
            <span style={{ fontSize: '1rem' }}>📆</span>
            <span>Month Calendar</span>
          </button>
        </div>

        {/* Global Hub Action: Book Appointment */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className="r-btn r-btn-primary"
            onClick={() => setIsBookModalOpen(true)}
            style={{ padding: '8px 16px', fontSize: '0.86rem' }}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            + Book Appointment
          </button>
        </div>
      </div>

      {/* RENDER THE ACTIVE SUB-VIEW */}
      <div style={{ marginTop: '16px' }}>
        {/* MASTER APPOINTMENTS TABLE VIEW */}
        {activeSubView === 'appointments' && (
          <AppointmentsMasterView
            appointments={appointments || []}
            staff={staff || []}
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
            staff={staff || []}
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
            staff={staff || []}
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
            staff={staff || []}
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

      {/* RECEPTIONIST INTERACTIVE MODALS */}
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
        patients={patients || []}
        staff={staff || []}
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
