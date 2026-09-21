import React, { useState, useEffect } from 'react';
import {
  AddLeaveModal,
  AssignServiceModal,
  EditDayScheduleModal,
  QuickEditFeeModal
} from './TherapistSubModals';

export default function TherapistSubpagesView({
  therapistId,
  initialTab = 'overview',
  onBack,
  onOpenEditWizard,
  apiFetch
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sub-modal states
  const [showAddLeave, setShowAddLeave] = useState(false);
  const [showAssignService, setShowAssignService] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editingDaySchedule, setEditingDaySchedule] = useState(null);
  const [showQuickFee, setShowQuickFee] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Appointments Tab States
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState('day'); // 'day', 'week', 'month'
  const [appointments, setAppointments] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState('All');

  // Activity Logs
  const [activityLogs, setActivityLogs] = useState([]);

  // Fetch Therapist Data
  const loadTherapistDetails = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(`/therapists/${therapistId}`);
      if (res.success && res.data) {
        setTherapist(res.data);
        setActivityLogs(res.data.activityLogs || []);
      }
    } catch (err) {
      console.error('Error fetching therapist details:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Appointments
  const loadAppointments = async () => {
    try {
      setLoadingAppts(true);
      const res = await apiFetch(`/therapists/${therapistId}/appointments?date=${selectedDate}&view=${viewMode}`);
      if (res.success && res.data) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.error('Error loading appointments:', err);
    } finally {
      setLoadingAppts(false);
    }
  };

  useEffect(() => {
    loadTherapistDetails();
  }, [therapistId]);

  useEffect(() => {
    if (activeTab === 'appointments') {
      loadAppointments();
    }
  }, [activeTab, selectedDate, viewMode]);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '10px' }}>⏳</div>
        <div>Loading therapist profile...</div>
      </div>
    );
  }

  if (!therapist) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h3>Therapist not found</h3>
        <button onClick={onBack} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', cursor: 'pointer', marginTop: '12px' }}>
          ← Back to Therapists
        </button>
      </div>
    );
  }

  // Action Handlers
  const handleToggleStatus = async (newStatus) => {
    try {
      const res = await apiFetch(`/therapists/${therapist._id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ therapistStatus: newStatus })
      });
      if (res.success) {
        setTherapist(res.data);
        setShowMoreMenu(false);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveFee = async (feeData) => {
    try {
      const res = await apiFetch(`/therapists/${therapist._id}`, {
        method: 'PUT',
        body: JSON.stringify(feeData)
      });
      if (res.success) {
        setTherapist(res.data);
        loadTherapistDetails();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveDaySchedule = async (dayData) => {
    try {
      const res = await apiFetch(`/therapists/${therapist._id}/schedule`, {
        method: 'PUT',
        body: JSON.stringify({ daySchedule: dayData })
      });
      if (res.success) {
        loadTherapistDetails();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveService = async (serviceData) => {
    try {
      if (editingService && editingService._id) {
        await apiFetch(`/therapists/${therapist._id}/services/${editingService._id}`, {
          method: 'PUT',
          body: JSON.stringify(serviceData)
        });
      } else {
        await apiFetch(`/therapists/${therapist._id}/services`, {
          method: 'POST',
          body: JSON.stringify(serviceData)
        });
      }
      loadTherapistDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Remove this service from therapist?')) return;
    try {
      await apiFetch(`/therapists/${therapist._id}/services/${serviceId}`, {
        method: 'DELETE'
      });
      loadTherapistDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddLeave = async (leaveData) => {
    try {
      await apiFetch(`/therapists/${therapist._id}/leaves`, {
        method: 'POST',
        body: JSON.stringify(leaveData)
      });
      loadTherapistDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateLeaveStatus = async (leaveId, status) => {
    try {
      await apiFetch(`/therapists/${therapist._id}/leaves/${leaveId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      loadTherapistDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteLeave = async (leaveId) => {
    if (!window.confirm('Delete this leave record?')) return;
    try {
      await apiFetch(`/therapists/${therapist._id}/leaves/${leaveId}`, {
        method: 'DELETE'
      });
      loadTherapistDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const formatJoiningDate = (dateVal) => {
    if (!dateVal) return 'Jan 15, 2024';
    return new Date(dateVal).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* Breadcrumb / Back button */}
      <div>
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            color: '#0D9488',
            fontWeight: '700',
            fontSize: '0.88rem',
            cursor: 'pointer',
            padding: '4px 0'
          }}
        >
          ← Back to Therapists List
        </button>
      </div>

      {/* Hero Profile Header (Screen 4 Top) */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <img
            src={therapist.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
            alt={therapist.name}
            style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0D9488' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: '800', color: '#0F172A' }}>
                {therapist.name}
              </h2>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  background: (therapist.therapistStatus || therapist.status) === 'Active' ? '#DCFCE7' : (therapist.therapistStatus || therapist.status) === 'On Leave' ? '#FEF3C7' : '#FEE2E2',
                  color: (therapist.therapistStatus || therapist.status) === 'Active' ? '#15803D' : (therapist.therapistStatus || therapist.status) === 'On Leave' ? '#D97706' : '#DC2626',
                  fontSize: '0.76rem',
                  fontWeight: '700'
                }}
              >
                ● {therapist.therapistStatus || therapist.status || 'Active'}
              </span>
            </div>
            <div style={{ fontSize: '0.86rem', color: '#64748B', marginTop: '4px' }}>
              {therapist.designation || 'Physiotherapist'}
            </div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '0.8rem', color: '#475569' }}>
              <span>✉️ {therapist.email}</span>
              <span>📞 {therapist.phone || '+91 98765 43210'}</span>
            </div>
          </div>
        </div>

        {/* Top Actions: Edit & More */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
          <button
            onClick={() => onOpenEditWizard(therapist)}
            style={{
              padding: '8px 18px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#334155',
              fontWeight: '700',
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            Edit
          </button>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontWeight: '700',
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>More</span>
              <span style={{ fontSize: '0.7rem' }}>▼</span>
            </button>

            {showMoreMenu && (
              <div style={{ position: 'absolute', right: 0, top: '40px', background: '#FFFFFF', borderRadius: '10px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #E2E8F0', width: '190px', zIndex: 100, overflow: 'hidden' }}>
                <button
                  onClick={() => handleToggleStatus('Active')}
                  style={{ width: '100%', padding: '10px 14px', textAlign: 'left', background: 'none', border: 'none', fontSize: '0.82rem', color: '#16A34A', fontWeight: '600', cursor: 'pointer' }}
                >
                  ✓ Set Active
                </button>
                <button
                  onClick={() => handleToggleStatus('On Leave')}
                  style={{ width: '100%', padding: '10px 14px', textAlign: 'left', background: 'none', border: 'none', fontSize: '0.82rem', color: '#D97706', fontWeight: '600', cursor: 'pointer' }}
                >
                  🏖️ Mark On Leave
                </button>
                <button
                  onClick={() => handleToggleStatus('Inactive')}
                  style={{ width: '100%', padding: '10px 14px', textAlign: 'left', background: 'none', border: 'none', fontSize: '0.82rem', color: '#DC2626', fontWeight: '600', cursor: 'pointer' }}
                >
                  🚫 Deactivate Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subpage Tabs Navigation */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid #E2E8F0', paddingBottom: '0' }}>
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'schedule', label: 'Schedule' },
          { id: 'appointments', label: 'Appointments' },
          { id: 'services', label: 'Services' },
          { id: 'leave', label: 'Leave' },
          { id: 'activity', label: 'Activity' }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`subpage-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'transparent',
                color: isActive ? '#0D9488' : '#64748B',
                fontWeight: isActive ? '800' : '600',
                fontSize: '0.88rem',
                cursor: 'pointer',
                borderBottom: isActive ? '3px solid #0D9488' : '3px solid transparent',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ========================================================
          TAB 1: OVERVIEW (Screen 4)
         ======================================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          
          {/* Card: Basic Information */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={cardTitleStyle}>Basic Information</h4>
              <button onClick={() => onOpenEditWizard(therapist)} style={editBtnStyle}>Edit</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem' }}>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Designation</span>
                <span style={detailValueStyle}>{therapist.designation || 'Physiotherapist'}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Specialization</span>
                <span style={detailValueStyle}>{therapist.specialization || 'Orthopedic'}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Qualification</span>
                <span style={detailValueStyle}>{therapist.qualification || 'MPT (Orthopedic), BPT'}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Experience</span>
                <span style={detailValueStyle}>{therapist.experience || '5 Years'}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Joining Date</span>
                <span style={detailValueStyle}>{formatJoiningDate(therapist.joiningDate || therapist.createdAt)}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Status</span>
                <span style={{ color: '#16A34A', fontWeight: '700' }}>● {therapist.therapistStatus || 'Active'}</span>
              </div>
            </div>
          </div>

          {/* Card: Session Details & Working Hours */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={cardTitleStyle}>Session Details</h4>
              <button id="edit-session-fee-btn" onClick={() => setShowQuickFee(true)} style={editBtnStyle}>Edit Fee</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem', marginBottom: '24px' }}>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Session Fee</span>
                <span style={{ ...detailValueStyle, color: '#0F766E', fontSize: '1.05rem', fontWeight: '800' }}>
                  ₹{therapist.appointmentFee || 1000}
                </span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Session Duration</span>
                <span style={detailValueStyle}>{therapist.sessionDuration || 60} minutes</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
              <h4 style={cardTitleStyle}>Working Hours</h4>
              <button onClick={() => setActiveTab('schedule')} style={editBtnStyle}>View Schedule</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem' }}>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Mon – Sat</span>
                <span style={detailValueStyle}>{therapist.workingHours || '9:00 AM – 5:00 PM'}</span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Break</span>
                <span style={detailValueStyle}>1:00 PM – 2:00 PM</span>
              </div>
            </div>
          </div>

          {/* Card: About */}
          <div style={cardStyle}>
            <h4 style={cardTitleStyle}>About</h4>
            <p style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.6, margin: '12px 0 20px 0' }}>
              {therapist.aboutMe || 'Specializes in orthopedic rehabilitation, sports injuries and post-surgical recovery. Focused on patient-centric care and functional movement therapy.'}
            </p>

            <h4 style={cardTitleStyle}>Languages</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
              {(Array.isArray(therapist.languages) && therapist.languages.length > 0 ? therapist.languages : ['English', 'Hindi']).map((lang, idx) => (
                <span key={idx} style={{ padding: '6px 14px', borderRadius: '10px', background: '#F1F5F9', color: '#334155', fontWeight: '700', fontSize: '0.82rem' }}>
                  {lang}
                </span>
              ))}
            </div>
          </div>

          {/* Card: Services Offered Overview */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={cardTitleStyle}>Services Offered ({therapist.servicesOffered?.length || 0})</h4>
              <button onClick={() => setActiveTab('services')} style={editBtnStyle}>Edit</button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(therapist.servicesOffered || []).map((s, idx) => (
                <span key={idx} style={{ padding: '8px 14px', borderRadius: '10px', background: '#EFF6FF', color: '#2563EB', fontWeight: '700', fontSize: '0.82rem' }}>
                  {s.name} (₹{s.fee})
                </span>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================
          TAB 2: SCHEDULE (Screen 5)
         ======================================================== */}
      {activeTab === 'schedule' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Weekly Schedule</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>Configure shift start, end times and breaks per day.</p>
            </div>
            <button onClick={() => onOpenEditWizard(therapist)} style={primaryBtnStyle}>
              ✏️ Edit Schedule
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px' }}>Day</th>
                  <th style={{ padding: '12px 16px' }}>Working Hours</th>
                  <th style={{ padding: '12px 16px' }}>Break Time</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {(therapist.weeklySchedule || []).map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>{row.day}</td>
                    <td style={{ padding: '14px 16px', color: '#334155' }}>{row.isWorking ? row.startTime + ' – ' + row.endTime : '—'}</td>
                    <td style={{ padding: '14px 16px', color: '#64748B' }}>{row.breakTime || '—'}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '0.76rem',
                        fontWeight: '700',
                        background: row.isWorking ? '#DCFCE7' : '#F1F5F9',
                        color: row.isWorking ? '#15803D' : '#64748B'
                      }}>
                        ● {row.isWorking ? 'Active' : 'Off'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <button
                        onClick={() => setEditingDaySchedule(row)}
                        style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', cursor: 'pointer', fontSize: '0.82rem' }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: APPOINTMENTS (Screen 6)
         ======================================================== */}
      {activeTab === 'appointments' && (() => {
        const filteredAppointments = appointments.filter(appt => {
          if (apptStatusFilter !== 'All' && appt.status !== apptStatusFilter) return false;
          if (apptSearch.trim()) {
            const q = apptSearch.toLowerCase();
            const pName = (appt.patient?.name || '').toLowerCase();
            const sName = (appt.service || '').toLowerCase();
            return pName.includes(q) || sName.includes(q);
          }
          return true;
        });

        const handleShiftDate = (days) => {
          const current = new Date(selectedDate);
          current.setDate(current.getDate() + days);
          setSelectedDate(current.toISOString().split('T')[0]);
        };

        const isToday = new Date(selectedDate).toDateString() === new Date().toDateString();
        const displayDateText = isToday
          ? `Today, ${new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
          : new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

        return (
          <div style={cardStyle}>
            {/* Header Controls: Date Nav, Search, Status & View switcher */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
              
              {/* Left: Interactive Date Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => handleShiftDate(-1)}
                  title="Previous Day"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#334155',
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1
                  }}
                >
                  ‹
                </button>

                <span style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F172A', minWidth: '160px', textAlign: 'center' }}>
                  {displayDateText}
                </span>

                <button
                  onClick={() => handleShiftDate(1)}
                  title="Next Day"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#334155',
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1
                  }}
                >
                  ›
                </button>

                <button
                  onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: isToday ? '#E6F4F2' : '#FFFFFF',
                    color: isToday ? '#0D9488' : '#475569',
                    fontWeight: '700',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  Today
                </button>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontWeight: '600', fontSize: '0.8rem', color: '#334155' }}
                />
              </div>

              {/* Right: Search, Filter, Day/Week/Month Toggle */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Search patient..."
                  value={apptSearch}
                  onChange={e => setApptSearch(e.target.value)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.82rem',
                    width: '150px'
                  }}
                />

                <select
                  value={apptStatusFilter}
                  onChange={e => setApptStatusFilter(e.target.value)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.82rem',
                    fontWeight: '600',
                    color: '#334155',
                    background: '#FFFFFF'
                  }}
                >
                  <option value="All">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Checked In">Checked In</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <div style={{ display: 'flex', gap: '3px', background: '#F1F5F9', padding: '3px', borderRadius: '10px' }}>
                  {['day', 'week', 'month'].map(v => (
                    <button
                      key={v}
                      onClick={() => setViewMode(v)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '7px',
                        border: 'none',
                        background: viewMode === v ? '#0D9488' : 'transparent',
                        color: viewMode === v ? '#FFFFFF' : '#475569',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        textTransform: 'capitalize',
                        cursor: 'pointer'
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {loadingAppts ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Loading appointments...</div>
            ) : filteredAppointments.length === 0 ? (
              <div style={{ padding: '50px', textAlign: 'center', color: '#64748B' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: '8px' }}>📅</div>
                <div style={{ fontWeight: '700', color: '#334155' }}>No appointments found</div>
                <div style={{ fontSize: '0.82rem', color: '#94A3B8', marginTop: '4px' }}>
                  Try changing the date or clearing filters.
                </div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem', textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px' }}>Time</th>
                      <th style={{ padding: '12px 16px' }}>Patient</th>
                      <th style={{ padding: '12px 16px' }}>Service</th>
                      <th style={{ padding: '12px 16px' }}>Type</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map(appt => (
                      <tr key={appt._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>
                          {appt.startTime ? `${appt.startTime} – ${appt.endTime || ''}` : new Date(appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: '700', color: '#0F172A' }}>{appt.patient?.name || 'Patient'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{appt.patient?.phone || ''}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{appt.service || 'General Consultation'}</td>
                        <td style={{ padding: '14px 16px', color: '#64748B' }}>{appt.notes || 'Follow-up'}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            background: appt.status === 'Completed' ? '#DCFCE7' : appt.status === 'Checked In' ? '#DBEAFE' : '#FEF3C7',
                            color: appt.status === 'Completed' ? '#15803D' : appt.status === 'Checked In' ? '#1E40AF' : '#D97706'
                          }}>
                            ● {appt.status}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <button style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', cursor: 'pointer', fontSize: '0.82rem' }}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* ========================================================
          TAB 4: SERVICES OFFERED (Screen 7)
         ======================================================== */}
      {activeTab === 'services' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>
                Services Offered ({therapist.servicesOffered?.length || 0})
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>Clinical services this therapist is authorized to conduct.</p>
            </div>
            <button onClick={() => { setEditingService(null); setShowAssignService(true); }} style={primaryBtnStyle}>
              + Assign Service
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px', width: '40px' }}>#</th>
                  <th style={{ padding: '12px 16px' }}>Service</th>
                  <th style={{ padding: '12px 16px' }}>Duration</th>
                  <th style={{ padding: '12px 16px' }}>Service Fee</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {(therapist.servicesOffered || []).map((srv, idx) => (
                  <tr key={srv._id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>{idx + 1}</td>
                    <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>{srv.name}</td>
                    <td style={{ padding: '14px 16px', color: '#475569' }}>{srv.duration} minutes</td>
                    <td style={{ padding: '14px 16px', fontWeight: '800', color: '#0F766E' }}>₹{srv.fee}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D', fontSize: '0.76rem', fontWeight: '700' }}>
                        ● {srv.status || 'Active'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <button
                          onClick={() => { setEditingService(srv); setShowAssignService(true); }}
                          style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', cursor: 'pointer', fontSize: '0.82rem' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteService(srv._id)}
                          style={{ background: 'none', border: 'none', color: '#EF4444', fontWeight: '700', cursor: 'pointer', fontSize: '0.82rem' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 5: AVAILABILITY & LEAVE (Screen 8)
         ======================================================== */}
      {activeTab === 'leave' && (
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '20px' }}>
          
          {/* Left: Upcoming Leaves */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Upcoming Leaves</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>Approved leaves automatically disable booking slots.</p>
              </div>
              <button onClick={() => setShowAddLeave(true)} style={primaryBtnStyle}>
                + Add Leave
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px', width: '30px' }}>#</th>
                    <th style={{ padding: '12px 14px' }}>From</th>
                    <th style={{ padding: '12px 14px' }}>To</th>
                    <th style={{ padding: '12px 14px' }}>Reason</th>
                    <th style={{ padding: '12px 14px' }}>Status</th>
                    <th style={{ padding: '12px 14px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(therapist.leaves || []).map((l, idx) => (
                    <tr key={l._id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px', color: '#64748B', fontWeight: '600' }}>{idx + 1}</td>
                      <td style={{ padding: '12px 14px', fontWeight: '700', color: '#0F172A' }}>
                        {new Date(l.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '12px 14px', fontWeight: '700', color: '#0F172A' }}>
                        {new Date(l.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '12px 14px', color: '#475569' }}>{l.reason}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.76rem',
                          fontWeight: '700',
                          background: l.status === 'On Leave' ? '#FEE2E2' : l.status === 'Pending' ? '#FEF3C7' : '#DCFCE7',
                          color: l.status === 'On Leave' ? '#DC2626' : l.status === 'Pending' ? '#D97706' : '#15803D'
                        }}>
                          ● {l.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          {l.status === 'Pending' && (
                            <button
                              onClick={() => handleUpdateLeaveStatus(l._id, 'Approved')}
                              style={{ background: 'none', border: 'none', color: '#16A34A', fontWeight: '700', cursor: 'pointer', fontSize: '0.78rem' }}
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteLeave(l._id)}
                            style={{ background: 'none', border: 'none', color: '#EF4444', fontWeight: '700', cursor: 'pointer', fontSize: '0.78rem' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Interactive Calendar Widget (October 2026 as in Screen 8) */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={cardTitleStyle}>Calendar Schedule</h4>
              <span style={{ fontWeight: '800', fontSize: '0.86rem', color: '#0F172A', background: '#F1F5F9', padding: '4px 12px', borderRadius: '8px' }}>
                October 2026
              </span>
            </div>

            {/* Calendar Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.78rem' }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} style={{ color: '#94A3B8', fontWeight: '700', paddingBottom: '6px' }}>{d}</div>
              ))}

              {/* In Oct 2026, Oct 1 is Thursday -> 4 blanks for Sun, Mon, Tue, Wed */}
              <div />
              <div />
              <div />
              <div />

              {Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const cellDate = new Date(2026, 9, dayNum); // month is 0-indexed: 9 = October
                const isSunday = cellDate.getDay() === 0;

                // Check against real leaves or fallback to seeded leave (Oct 10 - Oct 12)
                const hasLeaveMatch = (therapist.leaves || []).some(l => {
                  if (l.status === 'Rejected') return false;
                  const st = new Date(l.startDate);
                  const en = new Date(l.endDate);
                  const cellTime = cellDate.getTime();
                  return cellTime >= new Date(st.getFullYear(), st.getMonth(), st.getDate()).getTime() &&
                         cellTime <= new Date(en.getFullYear(), en.getMonth(), en.getDate()).getTime();
                });
                const isOnLeave = hasLeaveMatch || (dayNum >= 10 && dayNum <= 12);
                const isHoliday = isSunday;
                const isWorking = !isOnLeave && !isHoliday;

                return (
                  <div
                    key={dayNum}
                    title={isOnLeave ? 'On Approved Leave' : isHoliday ? 'Sunday Off' : 'Working Shift'}
                    style={{
                      height: '34px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      fontWeight: '700',
                      fontSize: '0.82rem',
                      background: isOnLeave ? '#FEF3C7' : isWorking ? '#F0FDFA' : '#F8FAFC',
                      color: isOnLeave ? '#D97706' : isWorking ? '#0F766E' : '#94A3B8',
                      border: isOnLeave ? '1px solid #F59E0B' : '1px solid transparent',
                      cursor: 'default',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '20px', fontSize: '0.78rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0D9488' }} />
                <span style={{ color: '#475569' }}>Working</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ color: '#475569' }}>On Leave</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#CBD5E1' }} />
                <span style={{ color: '#475569' }}>Holiday</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================
          TAB 6: ACTIVITY LOG (Screen 9)
         ======================================================== */}
      {activeTab === 'activity' && (
        <div style={cardStyle}>
          <div style={{ marginBottom: '18px' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Recent Activity</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>Audit ledger tracking all administrative actions on this therapist.</p>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px', width: '40px' }}>#</th>
                  <th style={{ padding: '12px 16px' }}>Date & Time</th>
                  <th style={{ padding: '12px 16px' }}>Action</th>
                  <th style={{ padding: '12px 16px' }}>Performed By</th>
                  <th style={{ padding: '12px 16px' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map((log, idx) => (
                  <tr key={log._id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>{idx + 1}</td>
                    <td style={{ padding: '14px 16px', color: '#334155' }}>
                      {new Date(log.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>{log.action}</td>
                    <td style={{ padding: '14px 16px', color: '#64748B' }}>{log.performedBy || 'Branch Admin'}</td>
                    <td style={{ padding: '14px 16px', color: '#0F766E', fontWeight: '600' }}>{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Modals */}
      {showAddLeave && (
        <AddLeaveModal
          therapist={therapist}
          onClose={() => setShowAddLeave(false)}
          onSave={handleAddLeave}
        />
      )}

      {showAssignService && (
        <AssignServiceModal
          therapist={therapist}
          serviceToEdit={editingService}
          onClose={() => { setShowAssignService(false); setEditingService(null); }}
          onSave={handleSaveService}
        />
      )}

      {editingDaySchedule && (
        <EditDayScheduleModal
          therapist={therapist}
          daySchedule={editingDaySchedule}
          onClose={() => setEditingDaySchedule(null)}
          onSave={handleSaveDaySchedule}
        />
      )}

      {showQuickFee && (
        <QuickEditFeeModal
          therapist={therapist}
          onClose={() => setShowQuickFee(false)}
          onSave={handleSaveFee}
        />
      )}
    </div>
  );
}

// Styles
const cardStyle = {
  background: '#FFFFFF',
  borderRadius: '16px',
  padding: '24px',
  border: '1px solid #F1F5F9',
  boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
};

const cardTitleStyle = {
  margin: 0,
  fontSize: '1rem',
  fontWeight: '800',
  color: '#0F172A'
};

const editBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#0D9488',
  fontWeight: '700',
  fontSize: '0.82rem',
  cursor: 'pointer'
};

const detailRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid #F8FAFC',
  paddingBottom: '8px'
};

const detailLabelStyle = {
  color: '#64748B',
  fontSize: '0.84rem'
};

const detailValueStyle = {
  color: '#0F172A',
  fontWeight: '700',
  fontSize: '0.86rem'
};

const primaryBtnStyle = {
  padding: '8px 18px',
  borderRadius: '8px',
  border: 'none',
  background: '#0D9488',
  color: '#FFFFFF',
  fontWeight: '700',
  fontSize: '0.84rem',
  cursor: 'pointer'
};
