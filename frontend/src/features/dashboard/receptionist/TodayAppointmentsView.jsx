import React, { useState, useMemo } from 'react';
import { 
  isSameDay, 
  formatTime12h, 
  formatDateLabel, 
  getInitials, 
  getAvatarColor, 
  STATUS_CONFIG 
} from './receptionistHelpers';

export default function TodayAppointmentsView({
  appointments = [],
  staff = [],
  targetDate = new Date(),
  onCheckIn,
  onOpenPaymentModal,
  onOpenApptDetails,
  onOpenBookModal,
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTherapistId, setSelectedTherapistId] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Filter appointments for today
  const todayAppointments = useMemo(() => {
    return appointments.filter(a => isSameDay(a.date, targetDate));
  }, [appointments, targetDate]);

  // Statistics
  const stats = useMemo(() => {
    const total = todayAppointments.length;
    const confirmed = todayAppointments.filter(a => a.status === 'Confirmed').length;
    const checkedIn = todayAppointments.filter(a => a.status === 'Checked In').length;
    const completed = todayAppointments.filter(a => a.status === 'Completed').length;
    const cancelled = todayAppointments.filter(a => a.status === 'Cancelled').length;
    return { total, confirmed, checkedIn, completed, cancelled };
  }, [todayAppointments]);

  // Filtered appointments list
  const filteredList = useMemo(() => {
    return todayAppointments.filter(a => {
      if (selectedTherapistId !== 'ALL') {
        const tId = a.therapist?._id || a.therapist;
        if (tId !== selectedTherapistId) return false;
      }
      if (selectedStatus !== 'ALL') {
        if (a.status !== selectedStatus) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const pName = (a.patient?.name || '').toLowerCase();
        const tName = (a.therapist?.name || '').toLowerCase();
        const sName = (a.service || '').toLowerCase();
        if (!pName.includes(q) && !tName.includes(q) && !sName.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      // Sort by time
      const timeA = a.startTime || '09:00 AM';
      const timeB = b.startTime || '09:00 AM';
      return timeA.localeCompare(timeB);
    });
  }, [todayAppointments, selectedTherapistId, selectedStatus, searchQuery]);

  const therapists = useMemo(() => {
    return staff.filter(s => s.role === 'THERAPIST');
  }, [staff]);

  const dateHeading = formatDateLabel(targetDate);

  return (
    <div className="r-page-wrap">
      {/* Header */}
      <div className="r-page-header">
        <div className="r-page-title-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1>Today's Appointments</h1>
            <span className="r-badge r-badge-service" style={{ fontSize: '0.82rem', padding: '4px 10px' }}>
              📅 {dateHeading}
            </span>
          </div>
          <p>Real-time queue management, patient check-ins, and on-site cash payment collection</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="r-btn r-btn-outline" onClick={onRefresh} title="Refresh">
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

      {/* Stats Counter Bar */}
      <div className="r-stats-row">
        <div className="r-stat-card">
          <div className="r-stat-val" style={{ color: '#0F172A' }}>{stats.total}</div>
          <div className="r-stat-label">Total Appointments</div>
        </div>

        <div className="r-stat-card" style={{ borderLeft: '3px solid #0D9488' }}>
          <div className="r-stat-val" style={{ color: '#0D9488' }}>{stats.confirmed}</div>
          <div className="r-stat-label">Confirmed</div>
        </div>

        <div className="r-stat-card" style={{ borderLeft: '3px solid #2563EB' }}>
          <div className="r-stat-val" style={{ color: '#2563EB' }}>{stats.checkedIn}</div>
          <div className="r-stat-label">Checked In</div>
        </div>

        <div className="r-stat-card" style={{ borderLeft: '3px solid #059669' }}>
          <div className="r-stat-val" style={{ color: '#059669' }}>{stats.completed}</div>
          <div className="r-stat-label">Completed</div>
        </div>

        <div className="r-stat-card" style={{ borderLeft: '3px solid #E11D48' }}>
          <div className="r-stat-val" style={{ color: '#E11D48' }}>{stats.cancelled}</div>
          <div className="r-stat-label">Cancelled</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="r-panel" style={{ padding: '16px 20px' }}>
        <div className="r-controls-row">
          <div className="r-search-box" style={{ width: '320px' }}>
            <svg width="16" height="16" fill="none" stroke="#94A3B8" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search patient, doctor, service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                ✕
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Therapist Filter */}
            <select
              className="r-select-pill"
              value={selectedTherapistId}
              onChange={(e) => setSelectedTherapistId(e.target.value)}
            >
              <option value="ALL">All Doctors</option>
              {therapists.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              className="r-select-pill"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="r-panel" style={{ padding: '0', overflow: 'hidden' }}>
        {filteredList.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🕒</div>
            <h4 style={{ margin: '0 0 4px 0', color: '#0F172A', fontWeight: '700' }}>No Appointments for Today</h4>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>No bookings match the selected filters for {dateHeading}.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="r-table">
              <thead>
                <tr>
                  <th style={{ width: '120px' }}>Time Slot</th>
                  <th>Patient</th>
                  <th>Doctor / Therapist</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th style={{ textAlign: 'right', paddingRight: '20px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((appt) => {
                  const pName = appt.patient?.name || 'Patient';
                  const tName = appt.therapist?.name || 'Dr. Sarah Jenkins';
                  const avatar = getAvatarColor(pName);
                  const initials = getInitials(pName);
                  const statusConfig = STATUS_CONFIG[appt.status] || STATUS_CONFIG['Confirmed'];
                  const isPaid = appt.paymentStatus === 'Paid';
                  const isConfirmed = appt.status === 'Confirmed';
                  const isCheckedIn = appt.status === 'Checked In';

                  return (
                    <tr key={appt._id}>
                      {/* Time */}
                      <td style={{ fontWeight: '700', color: '#0F172A' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#0D9488' }}>●</span>
                          {appt.startTime ? formatTime12h(appt.startTime) : '10:00 AM'}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#64748B', marginLeft: '12px' }}>
                          {appt.endTime ? formatTime12h(appt.endTime) : '10:45 AM'}
                        </div>
                      </td>

                      {/* Patient */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div 
                            className="r-avatar"
                            style={{ background: avatar.bg, color: avatar.color, width: '36px', height: '36px', fontSize: '0.82rem' }}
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

                      {/* Doctor */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img
                            src={appt.therapist?.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=120'}
                            alt={tName}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <span style={{ fontWeight: '600', color: '#334155', fontSize: '0.86rem' }}>{tName}</span>
                        </div>
                      </td>

                      {/* Service */}
                      <td>
                        <span className="r-badge r-badge-service">
                          {appt.service || 'Spine Assessment'}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span 
                          className="r-badge"
                          style={{
                            background: statusConfig.bg,
                            color: statusConfig.color,
                            border: `1px solid ${statusConfig.border}`
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusConfig.dot, display: 'inline-block' }}></span>
                          {appt.status}
                        </span>
                      </td>

                      {/* Payment */}
                      <td>
                        {isPaid ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span className="r-badge r-badge-confirmed">
                              ✓ Paid ₹{appt.fee || 1000} ({appt.paymentMethod || 'Cash'})
                            </span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="r-badge r-badge-cancelled">
                              Unpaid ₹{appt.fee || 1000}
                            </span>
                            <button
                              className="r-btn r-btn-cash"
                              onClick={() => onOpenPaymentModal(appt)}
                              title="Collect cash payment at desk"
                            >
                              💵 Collect Cash
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          {!isPaid ? (
                            <button
                              className="r-btn r-btn-cash"
                              onClick={() => onOpenPaymentModal(appt)}
                              title="Collect payment (Cash or Online)"
                              style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                            >
                              Pay
                            </button>
                          ) : isConfirmed ? (
                            <button
                              className="r-btn r-btn-checkin"
                              onClick={() => onCheckIn(appt)}
                              title="Mark patient as checked in"
                              style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                            >
                              ✓ Check In
                            </button>
                          ) : null}

                          {isCheckedIn && (
                            <span style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: '700' }}>
                              In Waiting Room
                            </span>
                          )}

                          <button
                            className="r-btn r-btn-outline"
                            onClick={() => onOpenApptDetails(appt)}
                            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                          >
                            View
                          </button>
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
