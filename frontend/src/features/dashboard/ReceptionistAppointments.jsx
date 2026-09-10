import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import './ReceptionistAppointments.css';

// Default initial color map for patient avatars
const AVATAR_COLORS = [
  { bg: '#FEE2E2', color: '#DC2626' }, // Coral
  { bg: '#F3E8FF', color: '#7E22CE' }, // Purple
  { bg: '#FEF3C7', color: '#D97706' }, // Amber
  { bg: '#CCFBF1', color: '#0D9488' }, // Teal
  { bg: '#DBEAFE', color: '#1D4ED8' }, // Blue
  { bg: '#FCE7F3', color: '#BE185D' }, // Pink
  { bg: '#DCFCE7', color: '#15803D' }, // Green
  { bg: '#E0E7FF', color: '#4338CA' }  // Indigo
];

function getInitials(name) {
  if (!name) return 'PT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export default function ReceptionistAppointments({ onNavigateView }) {
  const {
    appointments,
    setAppointments,
    patients,
    staff,
    user,
    apiFetch,
    showToast,
    fetchReceptionistData,
    notifications
  } = useAppContext();

  // Search input state
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // Time view mode: 'today', 'hour', 'day', 'week', 'month'
  const [viewMode, setViewMode] = useState('day');

  // Selected date: Default to 2026-08-25 if appointments exist on that day for demo match, otherwise today
  const [selectedDate, setSelectedDate] = useState(() => {
    const hasAugust2026 = appointments.some(a => {
      const d = new Date(a.date);
      return d.getUTCFullYear() === 2026 && d.getUTCMonth() === 7 && d.getUTCDate() === 25;
    });
    return hasAugust2026 ? new Date(Date.UTC(2026, 7, 25, 12, 0, 0)) : new Date();
  });

  // Mini calendar current viewing month
  const [calMonth, setCalMonth] = useState(() => new Date(selectedDate));

  // Therapist filter: empty array means "All Therapists"
  const [selectedTherapistIds, setSelectedTherapistIds] = useState([]);

  // Active dropdown menu for three dots: appointmentId
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Modals state
  const [paymentModalAppt, setPaymentModalAppt] = useState(null);
  const [cashAmount, setCashAmount] = useState('');
  const [payMethod, setPayMethod] = useState('cash'); // 'cash' or 'online'
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [rescheduleModalAppt, setRescheduleModalAppt] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  const [detailsModalAppt, setDetailsModalAppt] = useState(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookPatient, setBookPatient] = useState('');
  const [bookTherapist, setBookTherapist] = useState('');
  const [bookService, setBookService] = useState('New Consultation');
  const [bookDuration, setBookDuration] = useState('60');
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('10:00 AM');
  const [bookNotes, setBookNotes] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Keyboard shortcut Ctrl + K for search focus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter therapists (role THERAPIST)
  const therapistsList = useMemo(() => {
    return staff.filter(s => s.role === 'THERAPIST' || s.role === 'Therapist');
  }, [staff]);

  // Prepopulate cash amount when payment modal opens
  useEffect(() => {
    if (paymentModalAppt) {
      setCashAmount(paymentModalAppt.appointmentFee || 1000);
      setPayMethod('cash');
    }
  }, [paymentModalAppt]);

  // Filter appointments according to selectedDate, viewMode, therapist filter, and search query
  const filteredAppointments = useMemo(() => {
    return appointments.filter(appt => {
      const apptDate = new Date(appt.date);

      // View mode date filtering
      if (viewMode === 'today') {
        const today = new Date();
        const isSame = apptDate.toDateString() === today.toDateString();
        if (!isSame) return false;
      } else if (viewMode === 'hour') {
        const now = new Date();
        const isSameDay = apptDate.toDateString() === now.toDateString();
        if (!isSameDay) return false;
        // Check hour match if available
        if (appt.startTime) {
          const [h] = appt.startTime.split(':');
          const apptH = parseInt(h, 10);
          if (!isNaN(apptH) && apptH !== now.getHours()) return false;
        }
      } else if (viewMode === 'day' || viewMode === 'specific-day') {
        const isSameDay = (
          apptDate.getFullYear() === selectedDate.getFullYear() &&
          apptDate.getMonth() === selectedDate.getMonth() &&
          apptDate.getDate() === selectedDate.getDate()
        );
        if (!isSameDay) return false;
      } else if (viewMode === 'week') {
        const startOfWeek = new Date(selectedDate);
        startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay() + 1);
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        if (apptDate < startOfWeek || apptDate > endOfWeek) return false;
      } else if (viewMode === 'month') {
        const isSameMonth = (
          apptDate.getFullYear() === selectedDate.getFullYear() &&
          apptDate.getMonth() === selectedDate.getMonth()
        );
        if (!isSameMonth) return false;
      }

      // Therapist filter
      if (selectedTherapistIds.length > 0) {
        const therapistId = appt.therapist?._id || appt.therapist;
        if (!selectedTherapistIds.includes(therapistId)) return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const patientName = (appt.patient?.name || '').toLowerCase();
        const patientPhone = (appt.patient?.phone || '').toLowerCase();
        const therapistName = (appt.therapist?.name || '').toLowerCase();
        const serviceName = (appt.service || '').toLowerCase();
        const matches = (
          patientName.includes(q) ||
          patientPhone.includes(q) ||
          therapistName.includes(q) ||
          serviceName.includes(q)
        );
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      // Sort by time
      const timeA = a.startTime || '00:00';
      const timeB = b.startTime || '00:00';
      return timeA.localeCompare(timeB);
    });
  }, [appointments, viewMode, selectedDate, selectedTherapistIds, searchQuery]);

  // Date Navigation handlers
  const handlePrevDate = () => {
    const next = new Date(selectedDate);
    if (viewMode === 'week') {
      next.setDate(next.getDate() - 7);
    } else if (viewMode === 'month') {
      next.setMonth(next.getMonth() - 1);
    } else {
      next.setDate(next.getDate() - 1);
    }
    setSelectedDate(next);
    setCalMonth(new Date(next));
  };

  const handleNextDate = () => {
    const next = new Date(selectedDate);
    if (viewMode === 'week') {
      next.setDate(next.getDate() + 7);
    } else if (viewMode === 'month') {
      next.setMonth(next.getMonth() + 1);
    } else {
      next.setDate(next.getDate() + 1);
    }
    setSelectedDate(next);
    setCalMonth(new Date(next));
  };

  // Mini Calendar grid generation
  const calDays = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
    const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // 0 is Mon

    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const daysInCurrMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // Prev month days
    for (let i = adjustedFirstDay - 1; i >= 0; i--) {
      days.push({
        dayNumber: daysInPrevMonth - i,
        date: new Date(year, month - 1, daysInPrevMonth - i),
        isOutside: true
      });
    }

    // Current month days
    for (let i = 1; i <= daysInCurrMonth; i++) {
      days.push({
        dayNumber: i,
        date: new Date(year, month, i),
        isOutside: false
      });
    }

    // Next month days to complete 35 or 42 grid cells
    const remaining = 35 - days.length > 0 ? 35 - days.length : (42 - days.length);
    for (let i = 1; i <= remaining; i++) {
      days.push({
        dayNumber: i,
        date: new Date(year, month + 1, i),
        isOutside: true
      });
    }

    return days;
  }, [calMonth]);

  // Check if a calendar day has appointments
  const hasAppointmentsOnDate = (date) => {
    return appointments.some(a => {
      const ad = new Date(a.date);
      return (
        ad.getFullYear() === date.getFullYear() &&
        ad.getMonth() === date.getMonth() &&
        ad.getDate() === date.getDate()
      );
    });
  };

  // Check In Handler
  const handleCheckIn = async (appointmentId) => {
    try {
      await apiFetch(`/appointments/${appointmentId}/check-in?force=true`, { method: 'POST' });
      showToast('Patient checked in successfully! Therapist notified.');
      fetchReceptionistData();
    } catch (err) {
      showToast(err.message || 'Check-in failed');
    }
  };

  // Record Payment (Cash or Online)
  const handleRecordPayment = async () => {
    if (!paymentModalAppt) return;
    setIsProcessingPayment(true);
    try {
      if (payMethod === 'cash') {
        await apiFetch('/payments/cash', {
          method: 'POST',
          body: JSON.stringify({
            appointmentId: paymentModalAppt._id,
            amount: Number(cashAmount)
          })
        });
        showToast('Payment marked as PAID via Cash. Ready for check-in!');
      } else {
        // Online simulated / gateway confirmation
        await apiFetch(`/appointments/${paymentModalAppt._id}`, {
          method: 'PUT',
          body: JSON.stringify({
            paymentStatus: 'Paid',
            paymentMethod: 'online'
          })
        });
        showToast('Payment marked as PAID Online. Ready for check-in!');
      }
      setPaymentModalAppt(null);
      fetchReceptionistData();
    } catch (err) {
      showToast(err.message || 'Payment recording failed');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Reschedule Appointment
  const handleConfirmReschedule = async () => {
    if (!rescheduleModalAppt || !rescheduleDate || !rescheduleTime) {
      showToast('Please select new date and time');
      return;
    }
    try {
      await apiFetch(`/appointments/${rescheduleModalAppt._id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({
          date: rescheduleDate,
          startTime: rescheduleTime,
          duration: rescheduleModalAppt.duration || 45
        })
      });
      showToast('Appointment successfully rescheduled! Patient notified.');
      setRescheduleModalAppt(null);
      fetchReceptionistData();
    } catch (err) {
      showToast(err.message || 'Reschedule failed');
    }
  };

  // Create Book Appointment
  const handleCreateNewAppointment = async (e) => {
    e.preventDefault();
    if (!bookPatient || !bookTherapist || !bookDate || !bookTime) {
      showToast('Please complete all required fields');
      return;
    }
    setIsSubmittingBooking(true);
    try {
      const selectedTherapistObj = staff.find(s => s._id === bookTherapist);
      const fee = selectedTherapistObj?.appointmentFee || 1000;

      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient: bookPatient,
          therapist: bookTherapist,
          service: bookService,
          duration: Number(bookDuration),
          date: bookDate,
          startTime: bookTime,
          appointmentFee: fee,
          notes: bookNotes,
          status: 'CONFIRMED',
          paymentStatus: 'Unpaid'
        })
      });

      showToast('Appointment booked successfully!');
      setBookModalOpen(false);
      // Reset form
      setBookPatient('');
      setBookTherapist('');
      setBookNotes('');
      fetchReceptionistData();
    } catch (err) {
      showToast(err.message || 'Failed to book appointment');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Export Appointments to CSV
  const handleExportCSV = () => {
    if (filteredAppointments.length === 0) {
      showToast('No appointments to export');
      return;
    }
    const headers = ['Time', 'Patient Name', 'Patient Phone', 'Therapist', 'Service', 'Duration', 'Status', 'Payment Status', 'Payment Method', 'Fee'];
    const rows = filteredAppointments.map(a => [
      a.startTime || '10:00 AM',
      a.patient?.name || 'N/A',
      a.patient?.phone || 'N/A',
      a.therapist?.name || 'N/A',
      a.service || 'Consultation',
      `${a.duration || 45} min`,
      a.status || 'CONFIRMED',
      a.paymentStatus || 'Unpaid',
      a.paymentMethod || 'none',
      `₹${a.appointmentFee || 0}`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(cell => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Appointments_${selectedDate.toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Appointments exported to CSV!');
  };

  // Formatted date string for header
  const formattedDateTitle = useMemo(() => {
    return selectedDate.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }, [selectedDate]);

  const formattedNavigatorDate = useMemo(() => {
    return selectedDate.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, [selectedDate]);

  return (
    <div className="ra-container">

      {/* TOP BAR WITH SEARCH AND PROFILE */}
      <div className="ra-topbar">
        <div className="ra-search-box">
          <svg width="18" height="18" fill="none" stroke="#64748B" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            className="ra-search-input"
            placeholder="Search patient, appointment, therapist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="ra-search-shortcut">Ctrl + K</span>
        </div>

        <div className="ra-topbar-right">
          <button className="ra-bell-btn" title="Notifications">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span className="ra-badge-count">{notifications ? notifications.filter(n => n.status === 'Unread').length || 8 : 8}</span>
          </button>

          <div className="ra-profile-pill">
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120"
              alt="Receptionist Avatar"
              className="ra-profile-avatar"
            />
            <div className="ra-profile-info">
              <span className="ra-profile-name">{user?.name || 'Receptionist'}</span>
              <span className="ra-profile-clinic">{user?.clinic?.name || 'CareStack Clinic'}</span>
            </div>
            <svg width="14" height="14" fill="none" stroke="#64748B" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>
      </div>

      {/* PAGE TITLE & ACTION BUTTONS */}
      <div className="ra-header-row">
        <div className="ra-header-text">
          <h1>Appointments</h1>
          <p>View, manage and organize all appointments.</p>
        </div>

        <div className="ra-header-actions">
          <button className="ra-btn-outline" onClick={handleExportCSV}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            Export
          </button>

          <button className="ra-btn-primary" onClick={() => setBookModalOpen(true)}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Book Appointment
          </button>
        </div>
      </div>

      {/* FILTER PILLS & DATE NAVIGATOR */}
      <div className="ra-filters-bar">
        <div className="ra-time-pills">
          <button
            className={`ra-time-pill ${viewMode === 'today' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('today');
              setSelectedDate(new Date());
            }}
          >
            Today
          </button>
          <button
            className={`ra-time-pill ${viewMode === 'hour' ? 'active' : ''}`}
            onClick={() => setViewMode('hour')}
          >
            Current Hour
          </button>
          <button
            className={`ra-time-pill ${viewMode === 'day' ? 'active' : ''}`}
            onClick={() => setViewMode('day')}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
            Specific Day
          </button>
          <button
            className={`ra-time-pill ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            Week
          </button>
          <button
            className={`ra-time-pill ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            Month
          </button>
        </div>

        <div className="ra-date-navigator">
          <div className="ra-date-picker-box">
            <button className="ra-nav-arrow-btn" onClick={handlePrevDate}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <span className="ra-date-display">
              <svg width="16" height="16" fill="none" stroke="#64748B" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
              {formattedNavigatorDate}
            </span>

            <button className="ra-nav-arrow-btn" onClick={handleNextDate}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          <button className="ra-btn-outline" onClick={() => setSelectedTherapistIds([])} title="Reset filters">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            Filters
          </button>
        </div>
      </div>

      {/* TWO COLUMN GRID */}
      <div className="ra-main-grid">

        {/* LEFT COLUMN: MINI CALENDAR & THERAPIST FILTERS */}
        <div className="ra-left-col">

          {/* Mini Calendar Widget */}
          <div className="ra-card">
            <div className="ra-cal-header">
              <button
                className="ra-nav-arrow-btn"
                onClick={() => {
                  const p = new Date(calMonth);
                  p.setMonth(p.getMonth() - 1);
                  setCalMonth(p);
                }}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>

              <span className="ra-cal-title">
                {calMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>

              <button
                className="ra-nav-arrow-btn"
                onClick={() => {
                  const n = new Date(calMonth);
                  n.setMonth(n.getMonth() + 1);
                  setCalMonth(n);
                }}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            <div className="ra-cal-grid">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="ra-cal-day-name">{day}</div>
              ))}

              {calDays.map((d, index) => {
                const isSelected = (
                  d.date.getFullYear() === selectedDate.getFullYear() &&
                  d.date.getMonth() === selectedDate.getMonth() &&
                  d.date.getDate() === selectedDate.getDate()
                );
                const hasAppts = hasAppointmentsOnDate(d.date);

                return (
                  <div
                    key={index}
                    className={`ra-cal-day-cell ${d.isOutside ? 'outside' : ''} ${isSelected ? 'selected' : ''} ${hasAppts ? 'has-appts' : ''}`}
                    onClick={() => {
                      setSelectedDate(d.date);
                      setViewMode('day');
                      if (d.isOutside) {
                        setCalMonth(new Date(d.date));
                      }
                    }}
                  >
                    {d.dayNumber}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filter by Therapist Card */}
          <div className="ra-card">
            <div className="ra-therapist-filter-title">Filter by Therapist</div>

            <div className="ra-select-wrapper">
              <select
                className="ra-select-styled"
                value={selectedTherapistIds.length === 1 ? selectedTherapistIds[0] : 'ALL'}
                onChange={(e) => {
                  if (e.target.value === 'ALL') {
                    setSelectedTherapistIds([]);
                  } else {
                    setSelectedTherapistIds([e.target.value]);
                  }
                }}
              >
                <option value="ALL">All Therapists</option>
                {therapistsList.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div className="ra-therapist-list">
              <label className="ra-therapist-item">
                <input
                  type="checkbox"
                  className="ra-checkbox"
                  checked={selectedTherapistIds.length === 0}
                  onChange={() => setSelectedTherapistIds([])}
                />
                <span className="ra-therapist-name" style={{ fontWeight: selectedTherapistIds.length === 0 ? '700' : '500' }}>
                  All Therapists
                </span>
              </label>

              {therapistsList.map(t => {
                const isChecked = selectedTherapistIds.includes(t._id);
                return (
                  <label key={t._id} className="ra-therapist-item">
                    <input
                      type="checkbox"
                      className="ra-checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTherapistIds([...selectedTherapistIds, t._id]);
                        } else {
                          setSelectedTherapistIds(selectedTherapistIds.filter(id => id !== t._id));
                        }
                      }}
                    />
                    <img
                      src={t.profilePic || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=120'}
                      alt={t.name}
                      className="ra-therapist-avatar"
                    />
                    <span className="ra-therapist-name" style={{ fontWeight: isChecked ? '700' : '500' }}>
                      {t.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: APPOINTMENTS TABLE CARD */}
        <div className="ra-table-card">

          <div className="ra-table-header-row">
            <span className="ra-table-date-title">{formattedDateTitle}</span>
            <span className="ra-count-pill">{filteredAppointments.length} Appointments</span>
          </div>

          <div className="ra-table-wrap">
            <table className="ra-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Therapist</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                      No appointments scheduled for this selection.
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((appt) => {
                    const patientInitials = getInitials(appt.patient?.name);
                    const avatarStyle = getAvatarColor(appt.patient?.name);

                    // Determine status pill style
                    const statusLower = (appt.status || '').toLowerCase();
                    let statusClass = 'ra-status-confirmed';
                    let stripeClass = 'ra-stripe-confirmed';
                    let displayStatus = 'Confirmed';

                    if (statusLower.includes('check')) {
                      statusClass = 'ra-status-checkedin';
                      stripeClass = 'ra-stripe-checkedin';
                      displayStatus = 'Checked In';
                    } else if (statusLower.includes('paid')) {
                      statusClass = 'ra-status-paid';
                      stripeClass = 'ra-stripe-paid';
                      displayStatus = 'Paid';
                    } else if (statusLower.includes('session')) {
                      statusClass = 'ra-status-insession';
                      stripeClass = 'ra-stripe-checkedin';
                      displayStatus = 'In Session';
                    } else if (statusLower.includes('complete')) {
                      statusClass = 'ra-status-completed';
                      stripeClass = 'ra-stripe-paid';
                      displayStatus = 'Completed';
                    } else if (statusLower.includes('cancel')) {
                      statusClass = 'ra-status-cancelled';
                      displayStatus = 'Cancelled';
                    } else if (statusLower.includes('miss')) {
                      statusClass = 'ra-status-noshow';
                      displayStatus = 'No Show';
                    }

                    // Payment status
                    const isPaid = appt.paymentStatus === 'Paid';
                    const isCash = appt.paymentMethod === 'cash';

                    return (
                      <tr key={appt._id}>
                        <td className={`ra-time-cell ${stripeClass}`}>
                          {appt.startTime || '10:00 AM'}
                        </td>

                        <td>
                          <div className="ra-patient-cell">
                            <div
                              className="ra-initials-badge"
                              style={{ background: avatarStyle.bg, color: avatarStyle.color }}
                            >
                              {patientInitials}
                            </div>
                            <div className="ra-patient-text">
                              <span className="ra-patient-name">{appt.patient?.name || 'Walk-in Patient'}</span>
                              <span className="ra-patient-phone">{appt.patient?.phone || '+91 98765 43210'}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="ra-therapist-cell">
                            <img
                              src={appt.therapist?.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=120'}
                              alt={appt.therapist?.name || 'Therapist'}
                              className="ra-doc-avatar"
                            />
                            <span className="ra-doc-name">{appt.therapist?.name || 'Dr. Therapist'}</span>
                          </div>
                        </td>

                        <td>
                          <div className="ra-service-cell">
                            <span className="ra-service-title">{appt.service || 'General Consultation'}</span>
                            <span className="ra-service-duration">{appt.duration || 60} min</span>
                          </div>
                        </td>

                        <td>
                          <span className={`ra-status-pill ${statusClass}`}>
                            {displayStatus}
                          </span>
                        </td>

                        <td>
                          <div className="ra-payment-cell">
                            {isPaid ? (
                              <span className={`ra-pay-status ${isCash ? 'ra-pay-paidcash' : 'ra-pay-paidonline'}`}>
                                {isCash ? 'Paid Cash' : 'Paid Online'}
                              </span>
                            ) : (
                              <span className="ra-pay-status ra-pay-notpaid">Not Paid</span>
                            )}
                            <span className="ra-pay-amount">₹{(appt.appointmentFee || 1000).toLocaleString()}</span>
                          </div>
                        </td>

                        <td>
                          <div className="ra-action-cell" style={{ position: 'relative' }}>
                            {!isPaid ? (
                              <button
                                className="ra-btn-pay"
                                onClick={() => setPaymentModalAppt(appt)}
                              >
                                Pay
                              </button>
                            ) : displayStatus !== 'Checked In' && displayStatus !== 'Completed' && displayStatus !== 'In Session' ? (
                              <button
                                className="ra-btn-checkin"
                                onClick={() => handleCheckIn(appt._id)}
                              >
                                Check In
                              </button>
                            ) : (
                              <button
                                className="ra-btn-view"
                                onClick={() => setDetailsModalAppt(appt)}
                              >
                                View
                              </button>
                            )}

                            <button
                              className="ra-btn-dots"
                              onClick={() => setActiveMenuId(activeMenuId === appt._id ? null : appt._id)}
                            >
                              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
                              </svg>
                            </button>

                            {activeMenuId === appt._id && (
                              <div className="ra-dropdown-menu">
                                <button
                                  className="ra-dropdown-item"
                                  onClick={() => {
                                    setDetailsModalAppt(appt);
                                    setActiveMenuId(null);
                                  }}
                                >
                                  👁 View Details
                                </button>
                                <button
                                  className="ra-dropdown-item"
                                  onClick={() => {
                                    setRescheduleModalAppt(appt);
                                    setRescheduleDate(new Date(appt.date).toISOString().split('T')[0]);
                                    setRescheduleTime(appt.startTime || '10:00');
                                    setActiveMenuId(null);
                                  }}
                                >
                                  📅 Reschedule
                                </button>
                                {!isPaid && (
                                  <button
                                    className="ra-dropdown-item"
                                    onClick={() => {
                                      setPaymentModalAppt(appt);
                                      setActiveMenuId(null);
                                    }}
                                  >
                                    💵 Record Payment
                                  </button>
                                )}
                                <button
                                  className="ra-dropdown-item danger"
                                  onClick={async () => {
                                    if (confirm('Cancel this appointment?')) {
                                      await apiFetch(`/appointments/${appt._id}`, { method: 'DELETE' });
                                      showToast('Appointment cancelled');
                                      fetchReceptionistData();
                                    }
                                    setActiveMenuId(null);
                                  }}
                                >
                                  ❌ Cancel Booking
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* BOTTOM BAR: LEGEND & PAGINATION */}
          <div className="ra-bottom-bar">
            <div className="ra-legend">
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-confirmed"></span>
                Confirmed
              </div>
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-paid"></span>
                Paid
              </div>
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-checkedin"></span>
                Checked In
              </div>
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-completed"></span>
                Completed
              </div>
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-cancelled"></span>
                Cancelled
              </div>
              <div className="ra-legend-item">
                <span className="ra-dot ra-dot-noshow"></span>
                No Show
              </div>
            </div>

            <div className="ra-pagination">
              <span className="ra-pagination-text">
                Showing 1 to {filteredAppointments.length} of {filteredAppointments.length} appointments
              </span>
              <div className="ra-pagination-controls">
                <button className="ra-page-btn" disabled>
                  &lt;
                </button>
                <button className="ra-page-btn active">
                  1
                </button>
                <button className="ra-page-btn" disabled>
                  &gt;
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* PAYMENT MODAL (CASH / ONLINE) */}
      {paymentModalAppt && (
        <div className="ra-modal-overlay" onClick={() => setPaymentModalAppt(null)}>
          <div className="ra-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ra-modal-header">
              <h3>Collect Payment</h3>
              <button className="ra-modal-close-btn" onClick={() => setPaymentModalAppt(null)}>✕</button>
            </div>

            <div className="ra-modal-body">
              <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem' }}>Patient:</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{paymentModalAppt.patient?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem' }}>Therapist:</span>
                  <span style={{ fontWeight: '600', color: '#0F172A' }}>{paymentModalAppt.therapist?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem' }}>Service:</span>
                  <span style={{ fontWeight: '600', color: '#0F172A' }}>{paymentModalAppt.service || 'Consultation'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem' }}>Fee Due:</span>
                  <span style={{ fontWeight: '800', color: '#0F766E', fontSize: '1.05rem' }}>
                    ₹{(paymentModalAppt.appointmentFee || 1000).toLocaleString()}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '8px', color: '#334155' }}>
                  Payment Method
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    className={`btn ${payMethod === 'cash' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setPayMethod('cash')}
                    style={{ justifyContent: 'center' }}
                  >
                    💵 Cash Payment
                  </button>
                  <button
                    type="button"
                    className={`btn ${payMethod === 'online' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setPayMethod('online')}
                    style={{ justifyContent: 'center' }}
                  >
                    📱 Online Payment
                  </button>
                </div>
              </div>

              {payMethod === 'cash' ? (
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px', color: '#334155' }}>
                    Amount Collected (₹)
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    style={{ width: '100%', fontSize: '1.1rem', fontWeight: '700' }}
                    required
                  />
                  <span style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '6px', display: 'block' }}>
                    Recording this payment generates an official clinic receipt and enables Check-in.
                  </span>
                </div>
              ) : (
                <div style={{ padding: '14px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', fontSize: '0.88rem', color: '#166534' }}>
                  ✓ Patient has paid via Mobile App / UPI gateway. Click confirm to mark status as Paid Online.
                </div>
              )}
            </div>

            <div className="ra-modal-footer">
              <button className="ra-btn-outline" onClick={() => setPaymentModalAppt(null)}>Cancel</button>
              <button
                className="ra-btn-primary"
                onClick={handleRecordPayment}
                disabled={isProcessingPayment}
              >
                {isProcessingPayment ? 'Recording...' : payMethod === 'cash' ? '✓ Record Cash Payment' : '✓ Confirm Online Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOK APPOINTMENT MODAL */}
      {bookModalOpen && (
        <div className="ra-modal-overlay" onClick={() => setBookModalOpen(false)}>
          <div className="ra-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ra-modal-header">
              <h3>Book New Appointment</h3>
              <button className="ra-modal-close-btn" onClick={() => setBookModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateNewAppointment}>
              <div className="ra-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Patient *</label>
                  <select
                    className="form-select"
                    value={bookPatient}
                    onChange={(e) => setBookPatient(e.target.value)}
                    required
                  >
                    <option value="">-- Select Patient --</option>
                    {patients.map(p => (
                      <option key={p._id} value={p._id}>{p.name} ({p.phone || p.email})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Therapist *</label>
                  <select
                    className="form-select"
                    value={bookTherapist}
                    onChange={(e) => setBookTherapist(e.target.value)}
                    required
                  >
                    <option value="">-- Select Doctor / Therapist --</option>
                    {therapistsList.map(t => (
                      <option key={t._id} value={t._id}>{t.name} (Fee: ₹{t.appointmentFee || 1000})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Service</label>
                    <select
                      className="form-select"
                      value={bookService}
                      onChange={(e) => setBookService(e.target.value)}
                    >
                      <option value="New Consultation">New Consultation</option>
                      <option value="Follow-up Session">Follow-up Session</option>
                      <option value="Therapy Session">Therapy Session</option>
                      <option value="Rehabilitation Session">Rehabilitation Session</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Duration</label>
                    <select
                      className="form-select"
                      value={bookDuration}
                      onChange={(e) => setBookDuration(e.target.value)}
                    >
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={bookDate}
                      onChange={(e) => setBookDate(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Time Slot *</label>
                    <select
                      className="form-select"
                      value={bookTime}
                      onChange={(e) => setBookTime(e.target.value)}
                      required
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Notes</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Chief complaint or booking notes"
                    value={bookNotes}
                    onChange={(e) => setBookNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="ra-modal-footer">
                <button type="button" className="ra-btn-outline" onClick={() => setBookModalOpen(false)}>Cancel</button>
                <button type="submit" className="ra-btn-primary" disabled={isSubmittingBooking}>
                  {isSubmittingBooking ? 'Scheduling...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {rescheduleModalAppt && (
        <div className="ra-modal-overlay" onClick={() => setRescheduleModalAppt(null)}>
          <div className="ra-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ra-modal-header">
              <h3>Reschedule Appointment</h3>
              <button className="ra-modal-close-btn" onClick={() => setRescheduleModalAppt(null)}>✕</button>
            </div>

            <div className="ra-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div><strong>Patient:</strong> {rescheduleModalAppt.patient?.name}</div>
                <div><strong>Therapist:</strong> {rescheduleModalAppt.therapist?.name}</div>
                <div><strong>Current Slot:</strong> {rescheduleModalAppt.startTime} on {new Date(rescheduleModalAppt.date).toLocaleDateString()}</div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Select New Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.85rem' }}>Select Time Slot</label>
                <select
                  className="form-select"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  required
                >
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">01:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="17:00">05:00 PM</option>
                </select>
              </div>
            </div>

            <div className="ra-modal-footer">
              <button className="ra-btn-outline" onClick={() => setRescheduleModalAppt(null)}>Cancel</button>
              <button className="ra-btn-primary" onClick={handleConfirmReschedule}>
                Save Rescheduled Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* APPOINTMENT DETAILS MODAL */}
      {detailsModalAppt && (
        <div className="ra-modal-overlay" onClick={() => setDetailsModalAppt(null)}>
          <div className="ra-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ra-modal-header">
              <h3>Appointment Details</h3>
              <button className="ra-modal-close-btn" onClick={() => setDetailsModalAppt(null)}>✕</button>
            </div>

            <div className="ra-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingBottom: '12px', borderBottom: '1px solid #E2E8F0' }}>
                <div
                  className="ra-initials-badge"
                  style={{
                    ...getAvatarColor(detailsModalAppt.patient?.name),
                    width: '48px',
                    height: '48px',
                    fontSize: '1.1rem'
                  }}
                >
                  {getInitials(detailsModalAppt.patient?.name)}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#0F172A' }}>{detailsModalAppt.patient?.name}</h4>
                  <span style={{ color: '#64748B', fontSize: '0.85rem' }}>{detailsModalAppt.patient?.phone} | {detailsModalAppt.patient?.email}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.88rem' }}>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Therapist</strong>
                  <span>{detailsModalAppt.therapist?.name}</span>
                </div>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Service</strong>
                  <span>{detailsModalAppt.service || 'General Consultation'} ({detailsModalAppt.duration || 45} min)</span>
                </div>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Scheduled Time</strong>
                  <span>{detailsModalAppt.startTime} on {new Date(detailsModalAppt.date).toLocaleDateString()}</span>
                </div>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</strong>
                  <span style={{ fontWeight: '700', color: '#0D9488' }}>{detailsModalAppt.status}</span>
                </div>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Payment</strong>
                  <span>{detailsModalAppt.paymentStatus} ({detailsModalAppt.paymentMethod || 'none'}) - ₹{detailsModalAppt.appointmentFee || 0}</span>
                </div>
                <div>
                  <strong style={{ color: '#64748B', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Branch</strong>
                  <span>{detailsModalAppt.branch?.name || 'Main Clinic'}</span>
                </div>
              </div>

              {detailsModalAppt.notes && (
                <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem' }}>
                  <strong>Notes:</strong> {detailsModalAppt.notes}
                </div>
              )}
            </div>

            <div className="ra-modal-footer">
              <button className="ra-btn-outline" onClick={() => setDetailsModalAppt(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
