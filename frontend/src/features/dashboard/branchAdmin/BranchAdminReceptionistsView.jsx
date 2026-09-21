import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import ReceptionistWizardModal from './ReceptionistWizardModal';
import ReceptionistSubpagesView from './ReceptionistSubpagesView';

export default function BranchAdminReceptionistsView({ initialSubView = 'all' }) {
  const { apiFetch, user } = useAppContext();

  const [activeSubView, setActiveSubView] = useState(initialSubView || 'all');
  const [receptionists, setReceptionists] = useState([]);
  const [stats, setStats] = useState({ total: 4, active: 3, onLeave: 1, inactive: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [workingDayFilter, setWorkingDayFilter] = useState('All');

  // Subpages view state (when viewing profile, schedule, activity log)
  const [selectedReceptionistId, setSelectedReceptionistId] = useState(null);
  const [selectedSubTab, setSelectedSubTab] = useState('overview');

  // Stepper Wizard state (Add / Edit)
  const [showWizard, setShowWizard] = useState(false);
  const [receptionistToEdit, setReceptionistToEdit] = useState(null);

  // Three-dot action menu
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Quick reset password modal from table
  const [quickPasswordModalRec, setQuickPasswordModalRec] = useState(null);
  const [quickNewPassword, setQuickNewPassword] = useState('receptionist123');
  const [quickPasswordSuccess, setQuickPasswordSuccess] = useState(false);

  // Sync subview prop if updated by navigation
  useEffect(() => {
    if (initialSubView) {
      setActiveSubView(initialSubView);
      if (initialSubView === 'all') {
        setSelectedReceptionistId(null);
      }
    }
  }, [initialSubView]);

  // Fetch Receptionists
  const fetchReceptionists = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.append('search', searchQuery.trim());
      if (statusFilter !== 'All') queryParams.append('status', statusFilter);
      if (workingDayFilter !== 'All' && workingDayFilter !== 'All Working Days') {
        queryParams.append('workingDay', workingDayFilter);
      }

      const res = await apiFetch(`/receptionists?${queryParams.toString()}`);
      if (res && res.success && res.data) {
        setReceptionists(res.data);
        if (res.stats) {
          setStats(res.stats);
        }
      }
    } catch (err) {
      console.error('Error fetching receptionists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceptionists();
  }, [searchQuery, statusFilter, workingDayFilter]);

  // Handle outside click to dismiss dropdown menus
  useEffect(() => {
    const handleDocumentClick = () => setActiveMenuId(null);
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  // Quick Status Toggle
  const handleQuickStatusChange = async (recId, newStatus) => {
    try {
      setActiveMenuId(null);
      const res = await apiFetch(`/receptionists/${recId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (res && res.success) {
        fetchReceptionists();
      }
    } catch (err) {
      console.error('Failed to change status:', err);
    }
  };

  // Quick Password Reset Submit
  const handleQuickPasswordSubmit = async () => {
    if (!quickPasswordModalRec) return;
    try {
      const res = await apiFetch(`/receptionists/${quickPasswordModalRec._id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword: quickNewPassword })
      });
      if (res && res.success) {
        setQuickPasswordSuccess(true);
        setTimeout(() => {
          setQuickPasswordModalRec(null);
          setQuickPasswordSuccess(false);
          fetchReceptionists();
        }, 1200);
      }
    } catch (err) {
      console.error('Quick password reset failed:', err);
    }
  };

  // If a receptionist is selected for subpages (Overview, Schedule, Activity Log)
  if (selectedReceptionistId) {
    return (
      <ReceptionistSubpagesView
        receptionistId={selectedReceptionistId}
        initialTab={selectedSubTab}
        onBack={() => {
          setSelectedReceptionistId(null);
          fetchReceptionists();
        }}
        onEditReceptionist={(rec) => {
          setReceptionistToEdit(rec);
          setShowWizard(true);
        }}
        onRefreshList={fetchReceptionists}
      />
    );
  }

  // Calculate filtered count
  const totalCount = receptionists.length;

  return (
    <div style={{ animation: 'fadeIn 0.2s ease-in' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', margin: '0 0 6px 0' }}>
            Receptionists
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#64748B', margin: 0 }}>
            Manage receptionists and front desk staff across your clinic.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Add Receptionist Button */}
          <button
            onClick={() => {
              setReceptionistToEdit(null);
              setShowWizard(true);
            }}
            id="add-receptionist-main-btn"
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: '#0D9488',
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)',
              transition: 'background 0.15s'
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>+</span>
            <span>Add Receptionist</span>
          </button>
        </div>
      </div>

      {/* Screen 1: 4 KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {/* Card 1: Total */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '10px',
            background: '#EFF6FF',
            color: '#2563EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem'
          }}>
            👥
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>
              {stats.total}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
              Total Receptionists
            </div>
            <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '2px' }}>
              Registered front desk
            </div>
          </div>
        </div>

        {/* Card 2: Active */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '10px',
            background: '#ECFDF5',
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem'
          }}>
            ✓
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>
              {stats.active}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
              Active
            </div>
            <div style={{ fontSize: '0.74rem', color: '#059669', marginTop: '2px', fontWeight: '500' }}>
              Currently on duty
            </div>
          </div>
        </div>

        {/* Card 3: On Leave */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '10px',
            background: '#FFFBEB',
            color: '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem'
          }}>
            ⏸
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>
              {stats.onLeave}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
              On Leave
            </div>
            <div style={{ fontSize: '0.74rem', color: '#D97706', marginTop: '2px', fontWeight: '500' }}>
              Temporarily paused
            </div>
          </div>
        </div>

        {/* Card 4: Inactive */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '10px',
            background: '#FEF2F2',
            color: '#DC2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem'
          }}>
            ✕
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>
              {stats.inactive}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
              Inactive
            </div>
            <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '2px' }}>
              Deactivated accounts
            </div>
          </div>
        </div>
      </div>

      {/* Subview Filter Tabs: All Receptionists vs Staff Schedule */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '16px'
      }}>
        <button
          onClick={() => setActiveSubView('all')}
          id="subview-all-receptionists-btn"
          style={{
            padding: '7px 16px',
            borderRadius: '8px',
            border: 'none',
            background: activeSubView === 'all' ? '#0D9488' : '#F1F5F9',
            color: activeSubView === 'all' ? '#FFFFFF' : '#475569',
            fontWeight: '600',
            fontSize: '0.85rem',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
        >
          All Receptionists ({stats.total})
        </button>

        <button
          onClick={() => setActiveSubView('schedule')}
          id="subview-staff-schedule-btn"
          style={{
            padding: '7px 16px',
            borderRadius: '8px',
            border: 'none',
            background: activeSubView === 'schedule' ? '#0D9488' : '#F1F5F9',
            color: activeSubView === 'schedule' ? '#FFFFFF' : '#475569',
            fontWeight: '600',
            fontSize: '0.85rem',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
        >
          Staff Schedule
        </button>
      </div>

      {/* VIEW 1: All Receptionists Table View */}
      {activeSubView === 'all' && (
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          overflow: 'hidden'
        }}>
          {/* Filter & Search Bar */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            background: '#FFFFFF'
          }}>
            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '420px' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.9rem' }}>
                🔍
              </span>
              <input
                type="text"
                id="receptionist-search-input"
                placeholder="Search by name, email, or employee ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.88rem',
                  outline: 'none',
                  background: '#F8FAFC'
                }}
              />
            </div>

            {/* Dropdown Filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Status Filter */}
              <select
                id="receptionist-status-filter"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.86rem',
                  color: '#334155',
                  background: '#FFFFFF',
                  outline: 'none'
                }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>

              {/* Working Days Filter */}
              <select
                id="receptionist-workingdays-filter"
                value={workingDayFilter}
                onChange={e => setWorkingDayFilter(e.target.value)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.86rem',
                  color: '#334155',
                  background: '#FFFFFF',
                  outline: 'none'
                }}
              >
                <option value="All">All Working Days</option>
                <option value="Mon – Sat">Mon – Sat</option>
                <option value="Mon – Fri">Mon – Fri</option>
                <option value="Monday">Monday</option>
                <option value="Saturday">Saturday</option>
              </select>

              {(searchQuery || statusFilter !== 'All' || workingDayFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                    setWorkingDayFilter('All');
                  }}
                  id="reset-rec-filters-btn"
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    color: '#475569',
                    fontSize: '0.84rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Table */}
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
                  <th style={{ padding: '14px 20px' }}>RECEPTIONIST</th>
                  <th style={{ padding: '14px 20px' }}>EMAIL</th>
                  <th style={{ padding: '14px 20px' }}>PHONE</th>
                  <th style={{ padding: '14px 20px' }}>WORKING HOURS</th>
                  <th style={{ padding: '14px 20px' }}>STATUS</th>
                  <th style={{ padding: '14px 20px', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
                      Loading receptionists...
                    </td>
                  </tr>
                ) : receptionists.length > 0 ? (
                  receptionists.map(rec => {
                    const initials = rec.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                    const isMenuActive = activeMenuId === rec._id;

                    return (
                      <tr
                        key={rec._id}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          transition: 'background 0.15s'
                        }}
                      >
                        {/* Receptionist column */}
                        <td style={{ padding: '14px 20px' }}>
                          <div
                            onClick={() => {
                              setSelectedReceptionistId(rec._id);
                              setSelectedSubTab('overview');
                            }}
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                          >
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: '#E6F4F2',
                              color: '#0D9488',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.9rem',
                              fontWeight: '700'
                            }}>
                              {initials}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '0.92rem', color: '#0F172A' }}>
                                {rec.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '1px' }}>
                                {rec.employeeId || 'EMP-001'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td style={{ padding: '14px 20px', fontSize: '0.88rem', color: '#334155' }}>
                          {rec.email}
                        </td>

                        {/* Phone */}
                        <td style={{ padding: '14px 20px', fontSize: '0.88rem', color: '#334155' }}>
                          {rec.phone || '—'}
                        </td>

                        {/* Working Hours */}
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0F172A' }}>
                            {rec.workingHours || '9:00 AM – 6:00 PM'}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '2px' }}>
                            {rec.workingDays || 'Mon – Sat'}
                          </div>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 20px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            background: rec.status === 'Active' ? '#DCFCE7' : rec.status === 'On Leave' ? '#FEF3C7' : '#F1F5F9',
                            color: rec.status === 'Active' ? '#166534' : rec.status === 'On Leave' ? '#92400E' : '#475569'
                          }}>
                            {rec.status}
                          </span>
                        </td>

                        {/* Actions (3-dots) */}
                        <td style={{ padding: '14px 20px', textAlign: 'right', position: 'relative' }}>
                          <button
                            type="button"
                            id={`rec-actions-btn-${rec._id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(isMenuActive ? null : rec._id);
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              fontSize: '1.25rem',
                              color: '#64748B',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: '6px'
                            }}
                          >
                            ⋮
                          </button>

                          {/* Dropdown Menu */}
                          {isMenuActive && (
                            <div
                              onClick={e => e.stopPropagation()}
                              style={{
                                position: 'absolute',
                                right: '20px',
                                top: '48px',
                                width: '180px',
                                background: '#FFFFFF',
                                borderRadius: '10px',
                                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                                border: '1px solid #E2E8F0',
                                zIndex: 50,
                                overflow: 'hidden',
                                textAlign: 'left'
                              }}
                            >
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setSelectedReceptionistId(rec._id);
                                  setSelectedSubTab('overview');
                                }}
                                id={`action-view-profile-${rec._id}`}
                                style={{
                                  width: '100%',
                                  padding: '9px 14px',
                                  border: 'none',
                                  background: 'transparent',
                                  fontSize: '0.84rem',
                                  color: '#334155',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px'
                                }}
                              >
                                <span>👤</span>
                                <span>View Profile</span>
                              </button>

                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setReceptionistToEdit(rec);
                                  setShowWizard(true);
                                }}
                                id={`action-edit-rec-${rec._id}`}
                                style={{
                                  width: '100%',
                                  padding: '9px 14px',
                                  border: 'none',
                                  background: 'transparent',
                                  fontSize: '0.84rem',
                                  color: '#334155',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px'
                                }}
                              >
                                <span>✏️</span>
                                <span>Edit Details</span>
                              </button>

                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setSelectedReceptionistId(rec._id);
                                  setSelectedSubTab('schedule');
                                }}
                                id={`action-edit-schedule-${rec._id}`}
                                style={{
                                  width: '100%',
                                  padding: '9px 14px',
                                  border: 'none',
                                  background: 'transparent',
                                  fontSize: '0.84rem',
                                  color: '#334155',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px'
                                }}
                              >
                                <span>📅</span>
                                <span>Edit Schedule</span>
                              </button>

                              <div style={{ height: '1px', background: '#F1F5F9' }} />

                              {rec.status === 'Active' ? (
                                <button
                                  onClick={() => handleQuickStatusChange(rec._id, 'On Leave')}
                                  style={{
                                    width: '100%',
                                    padding: '9px 14px',
                                    border: 'none',
                                    background: 'transparent',
                                    fontSize: '0.84rem',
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
                              ) : (
                                <button
                                  onClick={() => handleQuickStatusChange(rec._id, 'Active')}
                                  style={{
                                    width: '100%',
                                    padding: '9px 14px',
                                    border: 'none',
                                    background: 'transparent',
                                    fontSize: '0.84rem',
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

                              {rec.status !== 'Inactive' && (
                                <button
                                  onClick={() => handleQuickStatusChange(rec._id, 'Inactive')}
                                  style={{
                                    width: '100%',
                                    padding: '9px 14px',
                                    border: 'none',
                                    background: 'transparent',
                                    fontSize: '0.84rem',
                                    color: '#DC2626',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                  }}
                                >
                                  <span>🚫</span>
                                  <span>Deactivate</span>
                                </button>
                              )}

                              <div style={{ height: '1px', background: '#F1F5F9' }} />

                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setQuickPasswordModalRec(rec);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '9px 14px',
                                  border: 'none',
                                  background: 'transparent',
                                  fontSize: '0.84rem',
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
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                      No receptionists found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination / Summary Footer */}
          <div style={{
            padding: '14px 20px',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.84rem',
            color: '#64748B',
            background: '#FFFFFF'
          }}>
            <div>
              Showing 1 to {totalCount} of {totalCount} receptionists
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                disabled
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#94A3B8',
                  fontSize: '0.8rem',
                  cursor: 'not-allowed'
                }}
              >
                Previous
              </button>
              <button
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #0D9488',
                  background: '#0D9488',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: '700'
                }}
              >
                1
              </button>
              <button
                disabled
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#94A3B8',
                  fontSize: '0.8rem',
                  cursor: 'not-allowed'
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Staff Schedule Grid View */}
      {activeSubView === 'schedule' && (
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0F172A' }}>
                Branch Receptionist Shift Roster
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B' }}>
                Weekly coverage schedule for front-desk reception staff.
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 16px' }}>Staff Member</th>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                    <th key={d} style={{ padding: '12px 16px', textAlign: 'center' }}>{d}</th>
                  ))}
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {receptionists.map(rec => {
                  const scheduleMap = {};
                  if (rec.weeklySchedule) {
                    rec.weeklySchedule.forEach(ws => {
                      const shortDay = ws.day.slice(0, 3);
                      scheduleMap[shortDay] = ws;
                    });
                  }

                  return (
                    <tr key={rec._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0F172A' }}>
                          {rec.name}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                          {rec.employeeId}
                        </div>
                      </td>

                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => {
                        const dayData = scheduleMap[d];
                        const isWorking = dayData ? dayData.isWorking : true;

                        return (
                          <td key={d} style={{ padding: '12px', textAlign: 'center' }}>
                            {isWorking ? (
                              <div style={{
                                padding: '4px 8px',
                                borderRadius: '6px',
                                background: '#E6F4F2',
                                color: '#0F766E',
                                fontSize: '0.75rem',
                                fontWeight: '600'
                              }}>
                                {dayData?.startTime || '9:00 AM'} - {dayData?.endTime || '5:00 PM'}
                              </div>
                            ) : (
                              <div style={{
                                padding: '4px 8px',
                                borderRadius: '6px',
                                background: '#F1F5F9',
                                color: '#94A3B8',
                                fontSize: '0.75rem'
                              }}>
                                Off
                              </div>
                            )}
                          </td>
                        );
                      })}

                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setSelectedReceptionistId(rec._id);
                            setSelectedSubTab('schedule');
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: '1px solid #0D9488',
                            background: '#FFFFFF',
                            color: '#0D9488',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          Configure
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stepper Wizard Modal (Add / Edit) */}
      <ReceptionistWizardModal
        isOpen={showWizard}
        onClose={() => {
          setShowWizard(false);
          setReceptionistToEdit(null);
        }}
        receptionist={receptionistToEdit}
        onSuccess={() => {
          fetchReceptionists();
        }}
      />

      {/* Quick Password Reset Modal */}
      {quickPasswordModalRec && (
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
            maxWidth: '420px',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#0F172A', fontWeight: '700' }}>
              Reset Receptionist Password
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#64748B' }}>
              Set a temporary password for <strong>{quickPasswordModalRec.name}</strong>.
            </p>

            {quickPasswordSuccess ? (
              <div style={{ padding: '14px', borderRadius: '8px', background: '#DCFCE7', color: '#166534', fontWeight: '600', textAlign: 'center', fontSize: '0.88rem' }}>
                ✓ Password successfully reset & logged in activity history!
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    New Temporary Password
                  </label>
                  <input
                    type="text"
                    id="quick-pwd-input"
                    value={quickNewPassword}
                    onChange={e => setQuickNewPassword(e.target.value)}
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
                    onClick={() => setQuickPasswordModalRec(null)}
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
                    id="quick-save-pwd-btn"
                    onClick={handleQuickPasswordSubmit}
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
