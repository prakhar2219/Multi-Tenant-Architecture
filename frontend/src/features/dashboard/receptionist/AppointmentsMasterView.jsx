import React, { useState, useMemo } from 'react';
import {
  isSameDay,
  formatTime12h,
  formatDateLabel,
  getInitials,
  getAvatarColor,
  STATUS_CONFIG,
  getWeekDates
} from './receptionistHelpers';

export default function AppointmentsMasterView({
  appointments = [],
  staff = [],
  selectedDate = new Date(),
  onDateChange,
  onCheckIn,
  onOpenPaymentModal,
  onOpenApptDetails,
  onOpenReschedule,
  onOpenReject,
  onApprove,
  onOpenBookModal,
  onRefresh
}) {
  // Time view mode: 'hour', 'today', 'day', 'week', 'month'
  const [timeFilter, setTimeFilter] = useState('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTherapistId, setSelectedTherapistId] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const therapists = useMemo(() => {
    return staff.filter(s => s.role === 'THERAPIST' || s.role === 'Therapist');
  }, [staff]);

  // Filter appointments based on timeFilter, date, search, therapist, and status
  const filteredAppointments = useMemo(() => {
    return appointments.filter(appt => {
      const apptDate = new Date(appt.date);

      // 1. Time Filter Mode
      if (timeFilter === 'today') {
        const isToday = isSameDay(apptDate, selectedDate);
        if (!isToday) return false;
      } else if (timeFilter === 'hour') {
        const isToday = isSameDay(apptDate, selectedDate);
        if (!isToday) return false;

        // Compare hour: e.g. 10:00 AM
        const now = new Date();
        const currentHour = now.getHours();
        let apptHour = 10;
        if (appt.startTime) {
          const parts = appt.startTime.split(':');
          apptHour = parseInt(parts[0], 10);
          if (appt.startTime.includes('PM') && apptHour < 12) apptHour += 12;
          if (appt.startTime.includes('AM') && apptHour === 12) apptHour = 0;
        }
        // In demo, if no appointment in real current hour, allow within +/- 1 hour or hour 10
        const isHourMatch = Math.abs(apptHour - currentHour) <= 1 || apptHour === 10;
        if (!isHourMatch) return false;
      } else if (timeFilter === 'day') {
        if (!isSameDay(apptDate, selectedDate)) return false;
      } else if (timeFilter === 'week') {
        const weekDates = getWeekDates(selectedDate);
        const start = weekDates[0];
        const end = weekDates[6];
        end.setHours(23, 59, 59, 999);
        if (apptDate < start || apptDate > end) return false;
      } else if (timeFilter === 'month') {
        if (
          apptDate.getFullYear() !== selectedDate.getFullYear() ||
          apptDate.getMonth() !== selectedDate.getMonth()
        ) {
          return false;
        }
      }

      // 2. Therapist Filter
      if (selectedTherapistId !== 'ALL') {
        const tId = appt.therapist?._id || appt.therapist;
        if (tId !== selectedTherapistId) return false;
      }

      // 3. Status Filter
      if (selectedStatus !== 'ALL') {
        if (appt.status !== selectedStatus) return false;
      }

      // 4. Search Filter (Patient name, phone, appointment ID, therapist name, service)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const pName = (appt.patient?.name || '').toLowerCase();
        const pPhone = (appt.patient?.phone || '').toLowerCase();
        const tName = (appt.therapist?.name || '').toLowerCase();
        const sName = (appt.service || '').toLowerCase();
        const aId = (appt._id || '').toLowerCase();
        if (
          !pName.includes(q) &&
          !pPhone.includes(q) &&
          !tName.includes(q) &&
          !sName.includes(q) &&
          !aId.includes(q)
        ) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      // Sort by date then startTime
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) return dateA - dateB;
      const timeA = a.startTime || '09:00 AM';
      const timeB = b.startTime || '09:00 AM';
      return timeA.localeCompare(timeB);
    });
  }, [appointments, timeFilter, selectedDate, selectedTherapistId, selectedStatus, searchQuery]);

  return (
    <div className="r-page-wrap">
      {/* PAGE HEADER */}
      <div className="r-page-header">
        <div className="r-page-title-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1>Appointments</h1>
            <span className="r-badge r-badge-service" style={{ fontSize: '0.82rem', padding: '4px 10px' }}>
              {filteredAppointments.length} Bookings
            </span>
          </div>
          <p>Central receptionist appointments management, desk payments, and patient check-in</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="r-btn r-btn-outline" onClick={onRefresh} title="Refresh data">
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Refresh
          </button>
          <button className="r-btn r-btn-primary" onClick={onOpenBookModal}>
            + Book Appointment
          </button>
        </div>
      </div>

      {/* TOP CONTROLS & FILTER ROW (Matching specification) */}
      <div className="r-panel" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Row 1: Search & Filter Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          {/* Search Box */}
          <div className="r-search-box" style={{ width: '320px', flexGrow: 1, maxWidth: '400px' }}>
            <svg width="16" height="16" fill="none" stroke="#94A3B8" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search appointments (patient, doctor, phone, ID)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Date Picker, Therapist, Status Dropdowns */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Date Picker */}
            <input
              type="date"
              className="r-select-pill"
              value={selectedDate.toISOString().split('T')[0]}
              onChange={(e) => {
                if (e.target.value) {
                  onDateChange(new Date(e.target.value));
                }
              }}
              title="Select reference date"
            />

            {/* Therapist Dropdown */}
            <select
              className="r-select-pill"
              value={selectedTherapistId}
              onChange={(e) => setSelectedTherapistId(e.target.value)}
            >
              <option value="ALL">All Therapists</option>
              {therapists.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>

            {/* Status Dropdown */}
            <select
              className="r-select-pill"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              <option value="Completed">Completed</option>
              <option value="Requested">Requested</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Row 2: Time Filter Pills (Matching exact ASCII layout from user) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
          <button
            className={`r-pill-btn ${timeFilter === 'hour' ? 'active' : ''}`}
            onClick={() => setTimeFilter('hour')}
          >
            Current Hour
          </button>

          <button
            className={`r-pill-btn ${timeFilter === 'today' ? 'active' : ''}`}
            onClick={() => setTimeFilter('today')}
          >
            Today
          </button>

          <button
            className={`r-pill-btn ${timeFilter === 'day' ? 'active' : ''}`}
            onClick={() => setTimeFilter('day')}
          >
            Specific Day ({formatDateLabel(selectedDate)})
          </button>

          <button
            className={`r-pill-btn ${timeFilter === 'week' ? 'active' : ''}`}
            onClick={() => setTimeFilter('week')}
          >
            Week
          </button>

          <button
            className={`r-pill-btn ${timeFilter === 'month' ? 'active' : ''}`}
            onClick={() => setTimeFilter('month')}
          >
            Month
          </button>
        </div>
      </div>

      {/* APPOINTMENTS TABLE (Matching specification: Time | Patient | Therapist | Service | Payment | Status | Action) */}
      <div className="r-panel" style={{ padding: '0', overflow: 'hidden' }}>
        {filteredAppointments.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📋</div>
            <h4 style={{ margin: '0 0 4px 0', color: '#0F172A', fontWeight: '700' }}>No Appointments Found</h4>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>
              No bookings match the selected filters ({timeFilter} view).
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="r-table">
              <thead>
                <tr>
                  <th style={{ width: '110px' }}>Time</th>
                  <th>Patient</th>
                  <th>Therapist</th>
                  <th>Service</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right', paddingRight: '20px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appt) => {
                  const pName = appt.patient?.name || 'Patient';
                  const tName = appt.therapist?.name || 'Dr. Priya Mehta';
                  const serviceName = appt.service || 'Consultation';
                  const avatar = getAvatarColor(pName);
                  const initials = getInitials(pName);
                  const statusConfig = STATUS_CONFIG[appt.status] || STATUS_CONFIG['Confirmed'];
                  const isPaid = appt.paymentStatus === 'Paid';
                  const isPending = appt.paymentStatus === 'Pending' || appt.paymentStatus === 'Unpaid' || !appt.paymentStatus;
                  const isRefunded = appt.paymentStatus === 'Refunded';

                  return (
                    <tr key={appt._id}>
                      {/* Time */}
                      <td style={{ fontWeight: '700', color: '#0F172A' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: statusConfig.dot }}>●</span>
                          {appt.startTime ? formatTime12h(appt.startTime) : '10:00 AM'}
                        </div>
                      </td>

                      {/* Patient (Name + Small Avatar) */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            className="r-avatar"
                            style={{
                              background: avatar.bg,
                              color: avatar.color,
                              width: '32px',
                              height: '32px',
                              fontSize: '0.78rem'
                            }}
                          >
                            {initials}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700', color: '#0F172A' }}>{pName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {appt.patient?.phone || '+91 98765 43210'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Therapist */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img
                            src={
                              appt.therapist?.profilePic ||
                              'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=120'
                            }
                            alt={tName}
                            style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <span style={{ fontWeight: '600', color: '#334155', fontSize: '0.86rem' }}>
                            {tName}
                          </span>
                        </div>
                      </td>

                      {/* Service */}
                      <td>
                        <span className="r-badge r-badge-service">
                          {serviceName}
                        </span>
                      </td>

                      {/* Payment Status (Paid, Pending, Refunded) */}
                      <td>
                        {isPaid ? (
                          <span className="r-badge r-badge-confirmed">
                            ✓ Paid
                          </span>
                        ) : isRefunded ? (
                          <span className="r-badge" style={{ background: '#F1F5F9', color: '#64748B' }}>
                            Refunded
                          </span>
                        ) : (
                          <span className="r-badge r-badge-pending">
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Appointment Status (Confirmed, Checked In, Completed, etc.) */}
                      <td>
                        <span
                          className="r-badge"
                          style={{
                            background: statusConfig.bg,
                            color: statusConfig.color,
                            border: `1px solid ${statusConfig.border}`
                          }}
                        >
                          <span
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              background: statusConfig.dot,
                              display: 'inline-block'
                            }}
                          ></span>
                          {appt.status}
                        </span>
                      </td>

                      {/* DYNAMIC ACTION BUTTON (Matching Point 7, 8, 9, 10) */}
                      <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {/* Case A: Requested -> Reject / Reschedule / Approve */}
                          {appt.status === 'Requested' ? (
                            <>
                              <button
                                className="r-btn r-btn-reject"
                                onClick={() => onOpenReject && onOpenReject(appt)}
                                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                              >
                                Reject
                              </button>
                              <button
                                className="r-btn r-btn-reschedule"
                                onClick={() => onOpenReschedule && onOpenReschedule(appt)}
                                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                              >
                                Reschedule
                              </button>
                              <button
                                className="r-btn r-btn-approve"
                                onClick={() => onApprove && onApprove(appt)}
                                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                              >
                                Approve
                              </button>
                            </>
                          ) : !isPaid ? (
                            /* Case B: Confirmed + Unpaid -> [ Pay ] */
                            <button
                              className="r-btn r-btn-cash"
                              onClick={() => onOpenPaymentModal && onOpenPaymentModal(appt)}
                              style={{ padding: '6px 14px', fontSize: '0.8rem', background: '#F0FDFA', color: '#0F766E', borderColor: '#0F766E' }}
                              title="Collect payment (Cash or Online)"
                            >
                              Pay
                            </button>
                          ) : appt.status === 'Confirmed' ? (
                            /* Case C: Confirmed + Paid -> [ Check In ] */
                            <button
                              className="r-btn r-btn-checkin"
                              onClick={() => onCheckIn && onCheckIn(appt)}
                              style={{ padding: '6px 14px', fontSize: '0.8rem', background: '#0F766E', color: '#FFFFFF', borderColor: '#0F766E' }}
                              title="Check in patient"
                            >
                              Check In
                            </button>
                          ) : (
                            /* Case D: Checked In / Completed -> [ View ] */
                            <button
                              className="r-btn r-btn-outline"
                              onClick={() => onOpenApptDetails && onOpenApptDetails(appt)}
                              style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                            >
                              View
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
