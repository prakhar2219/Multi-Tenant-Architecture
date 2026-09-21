import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';

export default function ReceptionistSubpagesView({
  receptionistId,
  initialTab = 'overview',
  onBack,
  onEditReceptionist,
  onRefreshList
}) {
  const { apiFetch, user } = useAppContext();

  const [activeTab, setActiveTab] = useState(initialTab || 'overview');
  const [receptionist, setReceptionist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // More actions dropdown
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // Reset password modal
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('receptionist123');
  const [passwordResetSuccess, setPasswordResetSuccess] = useState(false);

  // Schedule Tab Editing State
  const [editingSchedule, setEditingSchedule] = useState([]);
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [scheduleSuccessMsg, setScheduleSuccessMsg] = useState('');

  // Activity Log State & Filters
  const [activityActionFilter, setActivityActionFilter] = useState('All');
  const [activityDateFilter, setActivityDateFilter] = useState('All');

  // Load single receptionist profile
  const fetchReceptionist = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch(`/receptionists/${receptionistId}`);
      if (res.success && res.data) {
        setReceptionist(res.data);
        if (res.data.weeklySchedule) {
          setEditingSchedule(JSON.parse(JSON.stringify(res.data.weeklySchedule)));
        }
      } else {
        setError(res.message || 'Receptionist not found');
      }
    } catch (err) {
      console.error('Error loading receptionist:', err);
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (receptionistId) {
      fetchReceptionist();
    }
  }, [receptionistId]);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  // Handle status update (Active, On Leave, Inactive)
  const handleStatusChange = async (newStatus) => {
    try {
      setMoreMenuOpen(false);
      const res = await apiFetch(`/receptionists/${receptionistId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (res.success) {
        fetchReceptionist();
        if (onRefreshList) onRefreshList();
      }
    } catch (err) {
      console.error('Status change error:', err);
    }
  };

  // Handle Reset Password Submit
  const handlePasswordResetSubmit = async () => {
    try {
      const res = await apiFetch(`/receptionists/${receptionistId}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword: newPasswordInput })
      });
      if (res.success) {
        setPasswordResetSuccess(true);
        setTimeout(() => {
          setShowPasswordResetModal(false);
          setPasswordResetSuccess(false);
          fetchReceptionist();
        }, 1200);
      }
    } catch (err) {
      console.error('Password reset error:', err);
    }
  };

  // Schedule: Toggle Working Day
  const handleToggleScheduleDay = (index) => {
    const updated = [...editingSchedule];
    updated[index].isWorking = !updated[index].isWorking;
    setEditingSchedule(updated);
  };

  // Schedule: Change Day Times
  const handleScheduleTimeChange = (index, field, value) => {
    const updated = [...editingSchedule];
    updated[index][field] = value;
    setEditingSchedule(updated);
  };

  // Schedule: Add Break
  const handleAddBreak = (index) => {
    const updated = [...editingSchedule];
    if (!updated[index].breaks) updated[index].breaks = [];
    updated[index].breaks.push({ startTime: '01:00 PM', endTime: '02:00 PM' });
    setEditingSchedule(updated);
  };

  // Schedule: Remove Break
  const handleRemoveBreak = (dayIndex, breakIndex) => {
    const updated = [...editingSchedule];
    if (updated[dayIndex].breaks) {
      updated[dayIndex].breaks.splice(breakIndex, 1);
    }
    updated[dayIndex].breakStart = '';
    updated[dayIndex].breakEnd = '';
    updated[dayIndex].breakTime = '-';
    setEditingSchedule(updated);
  };

  // Schedule: Save Changes
  const handleSaveSchedule = async () => {
    try {
      setScheduleSaving(true);
      setScheduleSuccessMsg('');

      // Formatted schedule
      const formatted = editingSchedule.map(s => {
        const breakStart = s.breaks && s.breaks[0] ? s.breaks[0].startTime : (s.breakStart || '');
        const breakEnd = s.breaks && s.breaks[0] ? s.breaks[0].endTime : (s.breakEnd || '');
        const breakTime = s.isWorking && breakStart && breakEnd ? `${breakStart} – ${breakEnd}` : '-';

        return {
          day: s.day,
          isWorking: s.isWorking,
          startTime: s.isWorking ? s.startTime : '-',
          endTime: s.isWorking ? s.endTime : '-',
          breakStart: s.isWorking ? breakStart : '',
          breakEnd: s.isWorking ? breakEnd : '',
          breakTime,
          breaks: s.isWorking && breakStart && breakEnd ? [{ startTime: breakStart, endTime: breakEnd }] : []
        };
      });

      const res = await apiFetch(`/receptionists/${receptionistId}/schedule`, {
        method: 'PUT',
        body: JSON.stringify({ weeklySchedule: formatted })
      });

      if (res.success) {
        setScheduleSuccessMsg('Weekly schedule updated successfully!');
        fetchReceptionist();
        if (onRefreshList) onRefreshList();
        setTimeout(() => setScheduleSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Failed to update schedule:', err);
    } finally {
      setScheduleSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>⏳</div>
        <div>Loading receptionist profile...</div>
      </div>
    );
  }

  if (error || !receptionist) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ color: '#DC2626', fontWeight: '600', marginBottom: '12px' }}>{error || 'Receptionist not found'}</div>
        <button
          onClick={onBack}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            background: '#0D9488',
            color: '#FFFFFF',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          ← Back to Receptionists
        </button>
      </div>
    );
  }

  // Filter activity logs
  let filteredLogs = receptionist.activityLogs || [];
  if (activityActionFilter !== 'All' && activityActionFilter !== 'All Activities') {
    filteredLogs = filteredLogs.filter(l => l.action.toLowerCase() === activityActionFilter.toLowerCase());
  }

  return (
    <div style={{ animation: 'fadeIn 0.2s ease-in' }}>
      {/* Top Bar: Back Button */}
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={onBack}
          id="back-to-receptionists-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid #CBD5E1',
            background: '#FFFFFF',
            color: '#475569',
            fontSize: '0.86rem',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
        >
          <span>←</span>
          <span>Back to Receptionists</span>
        </button>
      </div>

      {/* Screen 4: Hero Header Profile Card */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        padding: '24px 28px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        {/* Left Side: Avatar + Details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: '#E6F4F2',
            color: '#0D9488',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.6rem',
            fontWeight: '700',
            border: '2px solid #99F6E4'
          }}>
            {receptionist.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'RC'}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: '700', color: '#0F172A' }}>
                {receptionist.name}
              </h1>
              <span style={{
                padding: '3px 10px',
                borderRadius: '14px',
                fontSize: '0.75rem',
                fontWeight: '700',
                background: receptionist.status === 'Active' ? '#DCFCE7' : receptionist.status === 'On Leave' ? '#FEF3C7' : '#F1F5F9',
                color: receptionist.status === 'Active' ? '#166534' : receptionist.status === 'On Leave' ? '#92400E' : '#475569'
              }}>
                {receptionist.status}
              </span>
              <span style={{
                padding: '3px 10px',
                borderRadius: '14px',
                fontSize: '0.75rem',
                fontWeight: '600',
                background: '#F1F5F9',
                color: '#475569'
              }}>
                Front Desk Receptionist
              </span>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '0.85rem',
              color: '#64748B',
              marginTop: '8px',
              flexWrap: 'wrap'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span>✉</span>
                <span>{receptionist.email}</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span>📞</span>
                <span>{receptionist.phone}</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span>🆔</span>
                <span>{receptionist.employeeId || 'EMP-002'}</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span>📅</span>
                <span>Joined {new Date(receptionist.joiningDate || receptionist.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => onEditReceptionist(receptionist)}
            id="subpage-edit-receptionist-btn"
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid #0D9488',
              background: '#0D9488',
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>✏️</span>
            <span>Edit Details</span>
          </button>

          {/* More Actions Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              id="subpage-more-actions-btn"
              style={{
                padding: '9px 14px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: '600',
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>More Actions</span>
              <span>▾</span>
            </button>

            {moreMenuOpen && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '6px',
                width: '190px',
                background: '#FFFFFF',
                borderRadius: '10px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                border: '1px solid #E2E8F0',
                zIndex: 100,
                overflow: 'hidden'
              }}>
                {receptionist.status !== 'Active' && (
                  <button
                    onClick={() => handleStatusChange('Active')}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.85rem',
                      color: '#166534',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>✓</span>
                    <span>Set Active</span>
                  </button>
                )}

                {receptionist.status !== 'On Leave' && (
                  <button
                    onClick={() => handleStatusChange('On Leave')}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.85rem',
                      color: '#D97706',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>⏸</span>
                    <span>Mark On Leave</span>
                  </button>
                )}

                {receptionist.status !== 'Inactive' && (
                  <button
                    onClick={() => handleStatusChange('Inactive')}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.85rem',
                      color: '#DC2626',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>🚫</span>
                    <span>Deactivate Account</span>
                  </button>
                )}

                <div style={{ height: '1px', background: '#F1F5F9' }} />

                <button
                  onClick={() => { setMoreMenuOpen(false); setShowPasswordResetModal(true); }}
                  id="more-reset-pwd-btn"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    fontSize: '0.85rem',
                    color: '#475569',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <span>🔑</span>
                  <span>Reset Password</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        borderBottom: '1px solid #E2E8F0',
        marginBottom: '24px'
      }}>
        {[
          { id: 'overview', label: 'Overview', icon: '📋' },
          { id: 'schedule', label: 'Schedule', icon: '📅' },
          { id: 'activity', label: 'Activity Log', icon: '🕒' }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`rec-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 20px',
                border: 'none',
                borderBottom: isActive ? '3px solid #0D9488' : '3px solid transparent',
                background: 'transparent',
                color: isActive ? '#0D9488' : '#64748B',
                fontWeight: isActive ? '700' : '600',
                fontSize: '0.92rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s'
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: OVERVIEW (Screen 4) */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
          {/* Card 1: Personal Information */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', color: '#0F172A', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>👤</span>
              <span>Personal Information</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Full Name</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Email Address</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Phone Number</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.phone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Employee ID</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.employeeId || 'EMP-002'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Joining Date</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>
                  {new Date(receptionist.joiningDate || receptionist.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Branch</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F766E' }}>
                  {receptionist.branch?.name || 'Varanasi Branch'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Working Hours */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', color: '#0F172A', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🕒</span>
              <span>Working Hours</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Working Days</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.workingDays || 'Mon – Sat'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Shift Timing</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>{receptionist.workingHours || '9:00 AM – 5:00 PM'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Lunch Break</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>1:00 PM – 2:00 PM</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Weekly Off</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#DC2626' }}>Sunday</span>
              </div>

              <div style={{ marginTop: '10px', paddingTop: '6px' }}>
                <button
                  onClick={() => setActiveTab('schedule')}
                  id="view-full-schedule-link"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#0D9488',
                    fontSize: '0.86rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>View Full Schedule</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Account Access */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', color: '#0F172A', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔐</span>
              <span>Account Access</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>System Role</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>Receptionist</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Account Status</span>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '0.74rem',
                  fontWeight: '700',
                  background: receptionist.status === 'Active' ? '#DCFCE7' : '#FEF3C7',
                  color: receptionist.status === 'Active' ? '#166534' : '#92400E'
                }}>
                  {receptionist.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Portal Access</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: receptionist.status === 'Inactive' ? '#DC2626' : '#166534' }}>
                  {receptionist.status === 'Inactive' ? 'Disabled' : 'Enabled'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Last Login</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>
                  Today at 09:15 AM
                </span>
              </div>

              <div style={{ marginTop: '10px', paddingTop: '6px' }}>
                <button
                  onClick={() => setShowPasswordResetModal(true)}
                  id="overview-reset-password-btn"
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    color: '#475569',
                    fontSize: '0.82rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Reset Login Password
                </button>
              </div>
            </div>
          </div>

          {/* Card 4: Notes & Responsibilities */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', color: '#0F172A', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📝</span>
              <span>Notes & Responsibilities</span>
            </h3>

            <p style={{
              fontSize: '0.88rem',
              color: '#334155',
              lineHeight: 1.6,
              background: '#F8FAFC',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              margin: '0 0 16px 0'
            }}>
              {receptionist.notes || 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.'}
            </p>

            <button
              onClick={() => onEditReceptionist(receptionist)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#0D9488',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer',
                padding: 0
              }}
            >
              Edit Notes & Profile →
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: SCHEDULE (Screen 5) */}
      {/* ======================================================== */}
      {activeTab === 'schedule' && (
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '24px 28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0F172A' }}>
                Weekly Working Schedule
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B' }}>
                Configure working days, shifts, and breaks for {receptionist.name}.
              </p>
            </div>

            {scheduleSuccessMsg && (
              <div style={{
                padding: '8px 16px',
                borderRadius: '8px',
                background: '#DCFCE7',
                color: '#166534',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}>
                ✓ {scheduleSuccessMsg}
              </div>
            )}
          </div>

          {/* Schedule Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {editingSchedule.map((dayItem, idx) => {
              const breakList = (dayItem.breaks && dayItem.breaks.length > 0)
                ? dayItem.breaks
                : (dayItem.breakStart && dayItem.breakEnd ? [{ startTime: dayItem.breakStart, endTime: dayItem.breakEnd }] : []);

              return (
                <div
                  key={dayItem.day}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '140px 90px 220px 1fr 110px',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '14px 18px',
                    borderRadius: '10px',
                    background: dayItem.isWorking ? '#FFFFFF' : '#F8FAFC',
                    border: '1px solid #E2E8F0'
                  }}
                >
                  {/* Day Label */}
                  <span style={{ fontWeight: '700', fontSize: '0.92rem', color: dayItem.isWorking ? '#0F172A' : '#94A3B8' }}>
                    {dayItem.day}
                  </span>

                  {/* Toggle Switch */}
                  <div>
                    <button
                      type="button"
                      onClick={() => handleToggleScheduleDay(idx)}
                      id={`toggle-schedule-${dayItem.day.toLowerCase()}`}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        border: 'none',
                        background: dayItem.isWorking ? '#10B981' : '#CBD5E1',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <span>{dayItem.isWorking ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>

                  {/* Shift Hours */}
                  {dayItem.isWorking ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <select
                        value={dayItem.startTime}
                        onChange={e => handleScheduleTimeChange(idx, 'startTime', e.target.value)}
                        style={{
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.84rem',
                          background: '#FFFFFF'
                        }}
                      >
                        {['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <span style={{ color: '#94A3B8' }}>–</span>
                      <select
                        value={dayItem.endTime}
                        onChange={e => handleScheduleTimeChange(idx, 'endTime', e.target.value)}
                        style={{
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.84rem',
                          background: '#FFFFFF'
                        }}
                      >
                        {['04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '08:00 PM'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.86rem', color: '#94A3B8', fontStyle: 'italic' }}>
                      Day Off
                    </span>
                  )}

                  {/* Breaks Section */}
                  {dayItem.isWorking ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {breakList.length > 0 ? (
                        breakList.map((b, bIdx) => (
                          <div
                            key={bIdx}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              background: '#F1F5F9',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              color: '#334155'
                            }}
                          >
                            <span>☕ {b.startTime} – {b.endTime}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveBreak(idx, bIdx)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#EF4444',
                                cursor: 'pointer',
                                padding: 0,
                                fontSize: '0.85rem'
                              }}
                              title="Remove break"
                            >
                              🗑
                            </button>
                          </div>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>No breaks set</span>
                      )}
                    </div>
                  ) : (
                    <div />
                  )}

                  {/* Add Break Button */}
                  {dayItem.isWorking ? (
                    <button
                      type="button"
                      onClick={() => handleAddBreak(idx)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px dashed #0D9488',
                        background: 'transparent',
                        color: '#0D9488',
                        fontSize: '0.78rem',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      + Add Break
                    </button>
                  ) : (
                    <div />
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Action Buttons */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #E2E8F0'
          }}>
            <button
              type="button"
              onClick={() => {
                if (receptionist.weeklySchedule) {
                  setEditingSchedule(JSON.parse(JSON.stringify(receptionist.weeklySchedule)));
                }
              }}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontSize: '0.86rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              id="save-receptionist-schedule-btn"
              disabled={scheduleSaving}
              onClick={handleSaveSchedule}
              style={{
                padding: '9px 24px',
                borderRadius: '8px',
                border: 'none',
                background: '#0D9488',
                color: '#FFFFFF',
                fontSize: '0.86rem',
                fontWeight: '600',
                cursor: scheduleSaving ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
              }}
            >
              {scheduleSaving ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: ACTIVITY LOG (Screen 6) */}
      {/* ======================================================== */}
      {activeTab === 'activity' && (
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '24px 28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          {/* Header & Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0F172A' }}>
                Activity Audit Trail
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B' }}>
                History of administrative actions and updates for this receptionist account.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Action Filter */}
              <select
                id="activity-action-filter"
                value={activityActionFilter}
                onChange={e => setActivityActionFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.85rem',
                  color: '#334155',
                  outline: 'none',
                  background: '#FFFFFF'
                }}
              >
                <option value="All">All Activities</option>
                <option value="Schedule updated">Schedule updated</option>
                <option value="Password reset">Password reset</option>
                <option value="Updated profile">Updated profile</option>
                <option value="Marked on leave">Marked on leave</option>
                <option value="Account activated">Account activated</option>
                <option value="Receptionist created">Receptionist created</option>
              </select>
            </div>
          </div>

          {/* Activity Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{
                  background: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  color: '#475569',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  <th style={{ padding: '12px 16px', width: '50px' }}>#</th>
                  <th style={{ padding: '12px 16px', width: '190px' }}>Date & Time</th>
                  <th style={{ padding: '12px 16px', width: '180px' }}>Action</th>
                  <th style={{ padding: '12px 16px', width: '160px' }}>Performed By</th>
                  <th style={{ padding: '12px 16px' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log, index) => {
                    const actionBadgeStyles = {
                      'schedule updated': { bg: '#E0F2FE', text: '#0369A1' },
                      'password reset': { bg: '#F3E8FF', text: '#7E22CE' },
                      'updated profile': { bg: '#FEF3C7', text: '#92400E' },
                      'marked on leave': { bg: '#FEE2E2', text: '#B91C1C' },
                      'account activated': { bg: '#DCFCE7', text: '#15803D' },
                      'receptionist created': { bg: '#CCFBF1', text: '#0F766E' }
                    };

                    const styleKey = (log.action || '').toLowerCase();
                    const badge = actionBadgeStyles[styleKey] || { bg: '#F1F5F9', text: '#475569' };

                    return (
                      <tr
                        key={log._id || index}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          transition: 'background 0.15s'
                        }}
                      >
                        <td style={{ padding: '14px 16px', fontSize: '0.84rem', color: '#94A3B8', fontWeight: '600' }}>
                          #{filteredLogs.length - index}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.86rem', color: '#334155' }}>
                          {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}, {new Date(log.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            background: badge.bg,
                            color: badge.text
                          }}>
                            {log.action}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.86rem', color: '#334155', fontWeight: '500' }}>
                          {log.performedBy || 'Branch Admin'}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.86rem', color: '#64748B' }}>
                          {log.details || '—'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                      No activity logs match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid #F1F5F9',
            fontSize: '0.84rem',
            color: '#64748B'
          }}>
            <span>Showing 1 to {filteredLogs.length} of {filteredLogs.length} entries</span>
            <span>All activity is logged automatically for clinic compliance.</span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESET PASSWORD MODAL */}
      {/* ======================================================== */}
      {showPasswordResetModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '14px',
            width: '100%',
            maxWidth: '440px',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#0F172A', fontWeight: '700' }}>
              Reset Receptionist Password
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#64748B' }}>
              Set a temporary password for <strong>{receptionist.name}</strong> ({receptionist.email}).
            </p>

            {passwordResetSuccess ? (
              <div style={{ padding: '16px', borderRadius: '8px', background: '#DCFCE7', color: '#166534', fontWeight: '600', textAlign: 'center', fontSize: '0.9rem' }}>
                ✓ Password successfully reset & logged in audit history!
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    New Temporary Password
                  </label>
                  <input
                    type="text"
                    id="new-temp-password-input"
                    value={newPasswordInput}
                    onChange={e => setNewPasswordInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setShowPasswordResetModal(false)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#475569',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    id="confirm-reset-pwd-btn"
                    onClick={handlePasswordResetSubmit}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#0D9488',
                      color: '#FFFFFF',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Save New Password
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
