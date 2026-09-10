import React, { useState, useMemo } from 'react';
import { 
  getWeekDates, 
  isSameDay, 
  formatTime12h, 
  getInitials, 
  getAvatarColor, 
  STATUS_CONFIG 
} from './receptionistHelpers';

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM'
];

export default function AppointmentScheduleGridView({
  appointments = [],
  staff = [],
  currentDate = new Date(),
  onDateChange,
  onDrillDownDay,
  onOpenApptDetails,
  onOpenPaymentModal,
  onCheckIn
}) {
  const [selectedTherapistId, setSelectedTherapistId] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Compute 7 days for the currently selected week (Monday to Sunday)
  const weekDays = useMemo(() => {
    return getWeekDates(currentDate);
  }, [currentDate]);

  // Navigate week
  const handlePrevWeek = () => {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 7);
    onDateChange(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 7);
    onDateChange(next);
  };

  const handleToday = () => {
    // If August 2026 data exists, use 2026-08-26, otherwise current real date
    const hasAug2026 = appointments.some(a => {
      const d = new Date(a.date);
      return d.getUTCFullYear() === 2026 && d.getUTCMonth() === 7;
    });
    if (hasAug2026) {
      onDateChange(new Date(Date.UTC(2026, 7, 26, 12, 0, 0)));
    } else {
      onDateChange(new Date());
    }
  };

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      if (selectedTherapistId !== 'ALL') {
        const tId = a.therapist?._id || a.therapist;
        if (tId !== selectedTherapistId) return false;
      }
      if (selectedStatus !== 'ALL') {
        if (a.status !== selectedStatus) return false;
      }
      return true;
    });
  }, [appointments, selectedTherapistId, selectedStatus]);

  // Format week header label e.g. "Week of Aug 24 - Aug 30, 2026"
  const weekLabel = useMemo(() => {
    if (!weekDays || weekDays.length < 7) return '';
    const start = weekDays[0];
    const end = weekDays[6];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `Week of ${months[start.getMonth()]} ${start.getDate()} - ${months[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  }, [weekDays]);

  // Helper to find appointments for a given day and hour slot
  const getApptsForSlot = (dayDate, slotHourStr) => {
    // slotHourStr e.g. "09:00 AM" -> hour 9
    const slotHour = parseInt(slotHourStr.split(':')[0], 10) + (slotHourStr.includes('PM') && !slotHourStr.startsWith('12') ? 12 : 0);

    return filteredAppointments.filter(appt => {
      if (!isSameDay(appt.date, dayDate)) return false;

      // Extract appointment hour
      let apptHour = 10;
      if (appt.startTime) {
        const parts = appt.startTime.split(':');
        let h = parseInt(parts[0], 10);
        if (appt.startTime.includes('PM') && h < 12) h += 12;
        if (appt.startTime.includes('AM') && h === 12) h = 0;
        apptHour = h;
      } else if (appt.date) {
        apptHour = new Date(appt.date).getHours();
      }

      return apptHour === slotHour;
    });
  };

  // Therapists list for filter
  const therapists = useMemo(() => {
    return staff.filter(s => s.role === 'THERAPIST');
  }, [staff]);

  return (
    <div className="r-page-wrap">
      {/* Header */}
      <div className="r-page-header">
        <div className="r-page-title-box">
          <h1>Appointment Schedule</h1>
          <p>Weekly multi-therapist calendar and time-slot occupancy matrix</p>
        </div>

        {/* Navigator & Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div className="r-nav-box">
            <button className="r-nav-btn" onClick={handlePrevWeek} title="Previous Week">
              ◀
            </button>
            <span className="r-nav-label">
              📅 {weekLabel}
            </span>
            <button className="r-nav-btn" onClick={handleNextWeek} title="Next Week">
              ▶
            </button>
          </div>

          <button className="r-btn r-btn-outline" onClick={handleToday} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
            Today
          </button>

          {/* Doctor Selector */}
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

          {/* Status Selector */}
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

      {/* Time Grid Table Container */}
      <div className="r-panel" style={{ padding: '0', overflowX: 'auto' }}>
        <table className="r-grid-table">
          <thead>
            <tr>
              <th className="r-grid-time-col" style={{ width: '85px', textAlign: 'center' }}>Time</th>
              {weekDays.map((day, idx) => {
                const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                const isSelectedDay = isSameDay(day, currentDate);
                const isTodayDate = isSameDay(day, new Date());

                return (
                  <th 
                    key={idx}
                    className="r-grid-day-col"
                    onClick={() => onDrillDownDay && onDrillDownDay(day)}
                    style={{ cursor: 'pointer' }}
                    title="Click to view single day details"
                  >
                    <div className="r-grid-day-header-cell">
                      <div className="r-grid-day-name">{dayNames[idx]}</div>
                      <div className={`r-grid-day-number ${isSelectedDay ? 'current' : ''}`}>
                        {day.getDate()}
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map((timeStr, tIdx) => (
              <tr key={tIdx}>
                <td className="r-grid-time-label">{timeStr}</td>
                {weekDays.map((day, dIdx) => {
                  const appts = getApptsForSlot(day, timeStr);
                  return (
                    <td key={dIdx} className="r-grid-slot-cell">
                      {appts.map((appt) => {
                        const pName = appt.patient?.name || 'Patient';
                        const tName = appt.therapist?.name || 'Dr. Sarah';
                        const statusConfig = STATUS_CONFIG[appt.status] || STATUS_CONFIG['Confirmed'];
                        const initials = getInitials(pName);
                        const avatarStyle = getAvatarColor(pName);

                        return (
                          <div
                            key={appt._id}
                            className="r-grid-appt-chip"
                            style={{
                              borderLeft: `4px solid ${statusConfig.dot}`,
                              background: statusConfig.bg
                            }}
                            onClick={() => onOpenApptDetails(appt)}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                              <span className="r-grid-appt-name" title={pName}>
                                {pName}
                              </span>
                              <span style={{ fontSize: '0.68rem', fontWeight: '700', color: statusConfig.color }}>
                                {appt.startTime ? formatTime12h(appt.startTime) : timeStr}
                              </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '3px' }}>
                              <span style={{ fontSize: '0.68rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {appt.service || 'Physiotherapy'}
                              </span>
                              <div
                                style={{
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: '50%',
                                  background: avatarStyle.bg,
                                  color: avatarStyle.color,
                                  fontSize: '0.6rem',
                                  fontWeight: '700',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}
                                title={`Doctor: ${tName}`}
                              >
                                {initials}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
