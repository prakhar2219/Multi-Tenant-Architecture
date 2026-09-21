import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { API_URL } from '../../../services/api';
import '../receptionist/ReceptionistPages.css';

// Direct API fetch helper using API_URL and auth token
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_URL}${cleanEndpoint}`;
  const res = await fetch(url, { ...options, headers });
  return await res.json();
};

export default function BranchAdminLeavesView({ initialSubView = 'list' }) {
  const {
    user,
    branches = [],
    showToast
  } = useAppContext();

  // Sub-views: 'list' | 'details' | 'apply' | 'calendar' | 'balance' | 'settings'
  const [subView, setSubView] = useState(initialSubView);

  // Leave Requests Data
  const [leaves, setLeaves] = useState([]);
  const [kpis, setKpis] = useState({
    total: 12,
    pending: 6,
    pendingPercent: 50,
    approved: 5,
    approvedPercent: 42,
    rejected: 1,
    rejectedPercent: 8
  });
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [dateRangePreset, setDateRangePreset] = useState('All Dates');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected Request & Modals
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionMenuLeaveId, setActionMenuLeaveId] = useState(null);

  // Reject Modal State
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTargetLeave, setRejectTargetLeave] = useState(null);
  const [rejectReason, setRejectReason] = useState('Critical Staffing Shortage');
  const [rejectNotes, setRejectNotes] = useState('');

  // Conflict Modal State
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictTargetLeave, setConflictTargetLeave] = useState(null);
  const [conflictAppointments, setConflictAppointments] = useState([]);

  // Staff & Dropdowns
  const [branchStaff, setBranchStaff] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [policySettings, setPolicySettings] = useState(null);

  // Balance sub-tab ('All Staff' | 'Therapists' | 'Receptionists')
  const [balanceRoleTab, setBalanceRoleTab] = useState('All Staff');
  const [balanceSearch, setBalanceSearch] = useState('');

  // Settings sub-tab ('types' | 'workflow' | 'holidays' | 'policy')
  const [settingsTab, setSettingsTab] = useState('types');
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [showAddHolidayModal, setShowAddHolidayModal] = useState(false);

  // New Leave Type Form State
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeCode, setNewTypeCode] = useState('');
  const [newTypeDays, setNewTypeDays] = useState(12);
  const [newTypePaid, setNewTypePaid] = useState(true);
  const [newTypeCarryForward, setNewTypeCarryForward] = useState(false);
  const [newTypeAppliesTo, setNewTypeAppliesTo] = useState('All Staff');
  const [newTypeColor, setNewTypeColor] = useState('#3B82F6');
  const [newTypeDesc, setNewTypeDesc] = useState('');

  // New Holiday Form State
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayType, setNewHolidayType] = useState('National Holiday');
  const [newHolidayDesc, setNewHolidayDesc] = useState('');

  // Apply Leave Form State
  const [applyForSelf, setApplyForSelf] = useState(false);
  const [applyStaffId, setApplyStaffId] = useState('');
  const [applyLeaveType, setApplyLeaveType] = useState('Casual Leave');
  const [applyStartDate, setApplyStartDate] = useState('');
  const [applyEndDate, setApplyEndDate] = useState('');
  const [applyIsHalfDay, setApplyIsHalfDay] = useState(false);
  const [applyHalfDayPeriod, setApplyHalfDayPeriod] = useState('First Half');
  const [applyReason, setApplyReason] = useState('');
  const [applyNotes, setApplyNotes] = useState('');
  const [applyPreApprove, setApplyPreApprove] = useState(false);

  // Calendar State
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth()); // 0-indexed
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarViewMode, setCalendarViewMode] = useState('Month'); // 'Month' | 'Week' | 'Day'
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());

  // Sync initial sub-view
  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);

  // Load Leaves, Staff, Balances, Settings
  const fetchLeavesData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Leaves list
      try {
        const res = await apiFetch('/leaves');
        if (res && res.success && Array.isArray(res.data)) {
          setLeaves(res.data);
          if (res.stats) {
            setKpis(res.stats);
          }
        }
      } catch (e) {
        console.error('Leaves list fetch error:', e);
      }

      // 2. Fetch Staff List
      try {
        const staffRes = await apiFetch('/users/staff');
        if (staffRes && staffRes.success && Array.isArray(staffRes.data)) {
          setBranchStaff(staffRes.data);
        }
      } catch (e) {
        console.error('Staff fetch error:', e);
      }

      // 3. Fetch Balances
      try {
        const balRes = await apiFetch('/leaves/balances');
        if (balRes && balRes.success && Array.isArray(balRes.data)) {
          setLeaveBalances(balRes.data);
        }
      } catch (e) {
        console.error('Balances fetch error:', e);
      }

      // 4. Fetch Settings
      try {
        const setRes = await apiFetch('/leaves/settings');
        if (setRes && setRes.success && setRes.data) {
          setLeaveTypes(setRes.data.leaveTypes || []);
          setHolidays(setRes.data.holidays || []);
          setPolicySettings(setRes.data.policy || null);
        }
      } catch (e) {
        console.error('Settings fetch error:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeavesData();
  }, [subView]);

  // Compute calculated days for apply form
  const computedApplyDays = useMemo(() => {
    if (applyIsHalfDay) return 0.5;
    if (!applyStartDate || !applyEndDate) return 1;
    const start = new Date(applyStartDate);
    const end = new Date(applyEndDate);
    if (end < start) return 0;
    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  }, [applyStartDate, applyEndDate, applyIsHalfDay]);

  // Filtered Leave Requests
  const filteredLeaves = useMemo(() => {
    return leaves.filter(l => {
      const staffName = l.staffSnapshot?.name || l.staff?.name || '';
      const staffEmail = l.staffSnapshot?.email || l.staff?.email || '';
      const reason = l.reason || '';

      const matchesSearch =
        staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staffEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reason.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchesType = typeFilter === 'All' || l.leaveType === typeFilter;
      const role = l.staffSnapshot?.role || l.staff?.role || '';
      const matchesRole = roleFilter === 'All' || role.toLowerCase().includes(roleFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesType && matchesRole;
    });
  }, [leaves, searchQuery, statusFilter, typeFilter, roleFilter]);

  // Paginated leaves
  const totalPages = Math.ceil(filteredLeaves.length / itemsPerPage) || 1;
  const paginatedLeaves = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLeaves.slice(start, start + itemsPerPage);
  }, [filteredLeaves, currentPage]);

  // Handlers
  const handleApprove = async (leaveId, notes = '') => {
    try {
      const res = await apiFetch(`/leaves/${leaveId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalNotes: notes || 'Approved by Branch Admin' })
      });
      if (res && res.success) {
        showToast ? showToast('Leave request approved successfully!', 'success') : alert('Leave approved!');
        fetchLeavesData();
        if (selectedLeave && selectedLeave._id === leaveId) {
          setSelectedLeave({ ...selectedLeave, status: 'Approved', approvalNotes: notes });
        }
      } else {
        showToast ? showToast(res?.message || 'Failed to approve leave', 'error') : alert(res?.message || 'Error');
      }
    } catch (err) {
      console.error('Approve error:', err);
      showToast ? showToast(err.message, 'error') : alert(err.message);
    }
  };

  const handleOpenRejectModal = (leave) => {
    setRejectTargetLeave(leave);
    setRejectReason('Critical Staffing Shortage');
    setRejectNotes('');
    setShowRejectModal(true);
  };

  const handleConfirmReject = async () => {
    if (!rejectTargetLeave) return;
    try {
      const res = await apiFetch(`/leaves/${rejectTargetLeave._id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rejectionReason: rejectReason,
          rejectionNotes: rejectNotes
        })
      });
      if (res && res.success) {
        showToast ? showToast('Leave request rejected', 'info') : alert('Leave rejected');
        setShowRejectModal(false);
        setRejectTargetLeave(null);
        fetchLeavesData();
        if (selectedLeave && selectedLeave._id === rejectTargetLeave._id) {
          setSelectedLeave({
            ...selectedLeave,
            status: 'Rejected',
            rejectionReason: rejectReason,
            rejectionNotes: rejectNotes
          });
        }
      } else {
        showToast ? showToast(res?.message || 'Failed to reject', 'error') : alert(res?.message || 'Error');
      }
    } catch (err) {
      console.error('Reject error:', err);
      showToast ? showToast(err.message, 'error') : alert(err.message);
    }
  };

  const handleViewDetails = async (leave) => {
    setSelectedLeave(leave);
    setSubView('details');
    try {
      const res = await apiFetch(`/leaves/${leave._id}`);
      if (res && res.success && res.data) {
        setSelectedLeave(res.data);
      }
    } catch (e) {
      console.error('Error fetching details:', e);
    }
  };

  const handleSubmitApply = async (e) => {
    e.preventDefault();
    const targetStaffId = applyForSelf ? user?._id : applyStaffId;
    if (!targetStaffId) {
      showToast ? showToast('Please select a staff member', 'error') : alert('Please select a staff member');
      return;
    }
    if (!applyStartDate || !applyEndDate) {
      showToast ? showToast('Please select start and end dates', 'error') : alert('Please select dates');
      return;
    }

    try {
      const res = await apiFetch('/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: targetStaffId,
          leaveType: applyLeaveType,
          fromDate: applyStartDate,
          toDate: applyEndDate,
          isHalfDay: applyIsHalfDay,
          halfDayPeriod: applyHalfDayPeriod,
          reason: applyReason,
          notes: applyNotes,
          status: applyPreApprove ? 'Approved' : 'Pending'
        })
      });

      if (res && res.success) {
        showToast ? showToast('Leave request submitted successfully!', 'success') : alert('Leave submitted!');
        fetchLeavesData();
        setSubView('list');
        // Reset form
        setApplyReason('');
        setApplyNotes('');
        setApplyStartDate('');
        setApplyEndDate('');
        setApplyIsHalfDay(false);
      } else {
        showToast ? showToast(res?.message || 'Submission failed', 'error') : alert(res?.message || 'Failed');
      }
    } catch (err) {
      console.error('Submit apply error:', err);
      showToast ? showToast(err.message, 'error') : alert(err.message);
    }
  };

  const handleCreateLeaveType = async (e) => {
    e.preventDefault();
    if (!newTypeName) return;
    try {
      const res = await apiFetch('/leaves/types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTypeName,
          code: newTypeCode,
          daysPerYear: Number(newTypeDays) || 12,
          paid: newTypePaid,
          carryForward: newTypeCarryForward,
          appliesTo: newTypeAppliesTo,
          color: newTypeColor,
          description: newTypeDesc
        })
      });
      if (res && res.success) {
        showToast ? showToast('Leave type created!', 'success') : alert('Leave type created');
        setShowAddTypeModal(false);
        setNewTypeName('');
        fetchLeavesData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateHoliday = async (e) => {
    e.preventDefault();
    if (!newHolidayName || !newHolidayDate) return;
    try {
      const res = await apiFetch('/leaves/holidays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newHolidayName,
          date: newHolidayDate,
          type: newHolidayType,
          description: newHolidayDesc
        })
      });
      if (res && res.success) {
        showToast ? showToast('Holiday added!', 'success') : alert('Holiday added');
        setShowAddHolidayModal(false);
        setNewHolidayName('');
        setNewHolidayDate('');
        fetchLeavesData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteHoliday = async (id) => {
    if (!window.confirm('Delete this holiday from the branch schedule?')) return;
    try {
      const res = await apiFetch(`/leaves/holidays/${id}`, { method: 'DELETE' });
      if (res && res.success) {
        showToast ? showToast('Holiday removed', 'info') : alert('Holiday deleted');
        fetchLeavesData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Helper for badge colors
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', background: 'rgba(16, 185, 129, 0.15)', color: '#10B981', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>● Approved</span>;
      case 'Rejected':
        return <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>● Rejected</span>;
      case 'Pending':
      default:
        return <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>● Pending Review</span>;
    }
  };

  const getLeaveTypeBadge = (type) => {
    let bg = '#E0F2FE';
    let color = '#0369A1';
    if (type === 'Sick Leave') {
      bg = '#FEE2E2';
      color = '#B91C1C';
    } else if (type === 'Annual Leave') {
      bg = '#D1FAE5';
      color = '#047857';
    } else if (type === 'Comp Off') {
      bg = '#FEF3C7';
      color = '#B45309';
    } else if (type === 'Maternity Leave' || type === 'Paternity Leave') {
      bg = '#F3E8FF';
      color = '#7E22CE';
    }
    return (
      <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', background: bg, color: color }}>
        {type}
      </span>
    );
  };

  const formatDateRange = (from, to) => {
    if (!from) return 'N/A';
    const f = new Date(from);
    const t = to ? new Date(to) : f;
    const fStr = f.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const tStr = t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (fStr === tStr) return fStr;
    return `${f.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${tStr}`;
  };

  // Calendar Helpers
  const daysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="receptionist-page-container" style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* MODULE HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <span>Branch Admin</span>
            <span>/</span>
            <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Leave Management</span>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
            Staff Leave & Availability Management
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
            Review leave requests, track staff balances, configure branch holidays, and manage therapist coverage.
          </p>
        </div>

        {/* TOP SUB-NAVIGATION TABS */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
          {[
            { key: 'list', label: 'All Requests', icon: '📋' },
            { key: 'calendar', label: 'Leave Calendar', icon: '📅' },
            { key: 'balance', label: 'Staff Balances', icon: '📊' },
            { key: 'settings', label: 'Leave Settings', icon: '⚙️' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setSubView(tab.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: subView === tab.key ? 'var(--primary)' : 'transparent',
                color: subView === tab.key ? '#fff' : 'var(--text-secondary)',
                fontWeight: subView === tab.key ? '700' : '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
          <button
            onClick={() => setSubView('apply')}
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span>+</span>
            <span>Apply Leave</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUBVIEW 1: ALL REQUESTS (MAIN LIST) */}
      {/* ========================================================================= */}
      {subView === 'list' && (
        <>
          {/* 4 SUMMARY KPI CARDS MATCHING MOCKUP */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-secondary)' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>TOTAL REQUESTS</span>
                <span style={{ fontSize: '1.2rem' }}>📑</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '10px', color: 'var(--text-primary)' }}>
                {kpis.total}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                All staff submissions this year
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.3)', background: 'rgba(245, 158, 11, 0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#F59E0B' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>PENDING REVIEW</span>
                <span style={{ fontSize: '1.2rem' }}>⏳</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '10px', color: '#F59E0B' }}>
                {kpis.pending}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#F59E0B', marginTop: '4px', fontWeight: '600' }}>
                {kpis.pendingPercent}% of total requests
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)', background: 'rgba(16, 185, 129, 0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#10B981' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>APPROVED</span>
                <span style={{ fontSize: '1.2rem' }}>✅</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '10px', color: '#10B981' }}>
                {kpis.approved}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#10B981', marginTop: '4px', fontWeight: '600' }}>
                {kpis.approvedPercent}% of total requests
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#EF4444' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>REJECTED</span>
                <span style={{ fontSize: '1.2rem' }}>❌</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800', marginTop: '10px', color: '#EF4444' }}>
                {kpis.rejected}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#EF4444', marginTop: '4px', fontWeight: '600' }}>
                {kpis.rejectedPercent}% of total requests
              </div>
            </div>
          </div>

          {/* FILTER TOOLBAR */}
          <div className="glass-panel" style={{ padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '12px', flex: 1, flexWrap: 'wrap', minWidth: '300px' }}>
              {/* Search */}
              <div style={{ position: 'relative', flex: '1 1 240px' }}>
                <input
                  type="text"
                  placeholder="Search staff name, email, reason..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border-light)',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem'
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>🔍</span>
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              {/* Leave Type Filter */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="All">All Leave Types</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Comp Off">Comp Off</option>
                <option value="Maternity Leave">Maternity Leave</option>
                <option value="Paternity Leave">Paternity Leave</option>
                <option value="Unpaid Leave">Unpaid Leave</option>
              </select>

              {/* Role Filter */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="All">All Roles</option>
                <option value="Therapist">Therapists Only</option>
                <option value="Receptionist">Receptionists Only</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                  setTypeFilter('All');
                  setRoleFilter('All');
                }}
                className="btn btn-outline"
                style={{ padding: '8px 12px', fontSize: '0.85rem', borderRadius: '8px' }}
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* LEAVE REQUESTS DATA TABLE */}
          <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px' }}>Staff Member</th>
                  <th style={{ padding: '14px 16px' }}>Role</th>
                  <th style={{ padding: '14px 16px' }}>Leave Type</th>
                  <th style={{ padding: '14px 16px' }}>Duration & Dates</th>
                  <th style={{ padding: '14px 16px' }}>Days</th>
                  <th style={{ padding: '14px 16px' }}>Reason</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Loading leave requests...
                    </td>
                  </tr>
                ) : paginatedLeaves.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No leave requests matching criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedLeaves.map((l) => {
                    const staffName = l.staffSnapshot?.name || l.staff?.name || 'Staff Member';
                    const staffRole = l.staffSnapshot?.role || l.staff?.role || 'Staff';
                    const staffAvatar = l.staffSnapshot?.avatar || l.staff?.avatar;
                    const specialty = l.staffSnapshot?.specialty || l.staff?.specialty || '';

                    return (
                      <tr
                        key={l._id}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s ease' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        {/* Staff */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem', overflow: 'hidden' }}>
                              {staffAvatar ? (
                                <img src={staffAvatar} alt={staffName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              ) : (
                                staffName.charAt(0)
                              )}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{staffName}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{specialty || l.staffSnapshot?.email || 'Varanasi Branch'}</div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.8rem', padding: '3px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                            {staffRole}
                          </span>
                        </td>

                        {/* Leave Type */}
                        <td style={{ padding: '14px 16px' }}>
                          {getLeaveTypeBadge(l.leaveType)}
                        </td>

                        {/* Duration & Dates */}
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                          {formatDateRange(l.fromDate, l.toDate)}
                        </td>

                        {/* Days */}
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem' }}>
                          <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{l.totalDays}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                            {l.totalDays === 1 ? 'day' : 'days'}{l.isHalfDay ? ` (${l.halfDayPeriod})` : ''}
                          </span>
                        </td>

                        {/* Reason */}
                        <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '220px' }}>
                          <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {l.reason}
                          </div>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 16px' }}>
                          {getStatusBadge(l.status)}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                            {l.status === 'Pending' && (
                              <>
                                <button
                                  onClick={() => handleApprove(l._id)}
                                  title="Quick Approve"
                                  style={{
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid rgba(16,185,129,0.3)',
                                    background: 'rgba(16,185,129,0.1)',
                                    color: '#10B981',
                                    fontSize: '0.8rem',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                  }}
                                >
                                  ✓ Approve
                                </button>
                                <button
                                  onClick={() => handleOpenRejectModal(l)}
                                  title="Reject Leave"
                                  style={{
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid rgba(239,68,68,0.3)',
                                    background: 'rgba(239,68,68,0.1)',
                                    color: '#EF4444',
                                    fontSize: '0.8rem',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                  }}
                                >
                                  ✕ Reject
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleViewDetails(l)}
                              className="btn btn-outline"
                              style={{ padding: '6px 10px', fontSize: '0.8rem', borderRadius: '6px' }}
                            >
                              View Details →
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* PAGINATION FOOTER */}
            <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <div>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredLeaves.length)} of {filteredLeaves.length} leave requests
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px', opacity: currentPage === 1 ? 0.5 : 1 }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-light)',
                      background: currentPage === p ? 'var(--primary)' : 'transparent',
                      color: currentPage === p ? '#fff' : 'var(--text-secondary)',
                      fontWeight: currentPage === p ? '700' : '600',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px', opacity: currentPage === totalPages ? 0.5 : 1 }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* SUBVIEW 2: LEAVE REQUEST DETAILS SUBPAGE MATCHING MOCKUP */}
      {/* ========================================================================= */}
      {subView === 'details' && selectedLeave && (
        <div>
          {/* Top Bar with Back Button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button
              onClick={() => setSubView('list')}
              className="btn btn-outline"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontSize: '0.85rem' }}
            >
              ← Back to All Requests
            </button>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Request ID: #{selectedLeave._id?.slice(-6).toUpperCase()}</span>
              {getStatusBadge(selectedLeave.status)}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
            {/* LEFT COLUMN: STAFF HERO & LEAVE DETAILS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Staff Hero Card */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '800' }}>
                    {selectedLeave.staffSnapshot?.avatar ? (
                      <img src={selectedLeave.staffSnapshot.avatar} alt="Staff" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      (selectedLeave.staffSnapshot?.name || 'S').charAt(0)
                    )}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                      {selectedLeave.staffSnapshot?.name || selectedLeave.staff?.name}
                    </h2>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                      <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(99,102,241,0.15)', color: 'var(--primary)', fontWeight: '700' }}>
                        {selectedLeave.staffSnapshot?.role || selectedLeave.staff?.role}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {selectedLeave.staffSnapshot?.specialty || 'Varanasi Health Centre'}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email Address</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>
                      {selectedLeave.staffSnapshot?.email || selectedLeave.staff?.email || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contact Phone</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>
                      {selectedLeave.staffSnapshot?.phone || selectedLeave.staff?.phone || '+91 98765 43210'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Branch Location</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>
                      Varanasi Branch
                    </div>
                  </div>
                </div>
              </div>

              {/* Leave Details Card */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Leave Request Details
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>LEAVE TYPE</div>
                    <div style={{ marginTop: '4px' }}>{getLeaveTypeBadge(selectedLeave.leaveType)}</div>
                  </div>
                  <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DATE DURATION</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
                      {formatDateRange(selectedLeave.fromDate, selectedLeave.toDate)}
                    </div>
                  </div>
                  <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL DAYS</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary)', marginTop: '4px' }}>
                      {selectedLeave.totalDays} Day(s) {selectedLeave.isHalfDay ? `(${selectedLeave.halfDayPeriod})` : '(Full Day)'}
                    </div>
                  </div>
                </div>

                {/* Reason Section */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Reason for Leave
                  </div>
                  <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                    {selectedLeave.reason || 'No specific reason provided.'}
                  </div>
                </div>

                {/* Additional Notes */}
                {selectedLeave.notes && (
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Additional Notes / Handover Plan
                    </div>
                    <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      {selectedLeave.notes}
                    </div>
                  </div>
                )}

                {/* Rejection Details if Rejected */}
                {selectedLeave.status === 'Rejected' && (
                  <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.3)', marginTop: '16px' }}>
                    <div style={{ color: '#EF4444', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>⚠️</span>
                      <span>Rejection Reason: {selectedLeave.rejectionReason}</span>
                    </div>
                    {selectedLeave.rejectionNotes && (
                      <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {selectedLeave.rejectionNotes}
                      </p>
                    )}
                  </div>
                )}

                {/* Conflict Alert Banner if any */}
                {selectedLeave.conflictingAppointments && selectedLeave.conflictingAppointments.length > 0 && (
                  <div style={{ padding: '16px', borderRadius: '8px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', marginTop: '20px' }}>
                    <div style={{ color: '#F59E0B', fontWeight: '800', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <span>⚠️</span>
                      <span>{selectedLeave.conflictingAppointments.length} Patient Appointment(s) Booked During This Period</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 10px 0' }}>
                      Approving this leave will mark the therapist unavailable. Please review or reassign the following sessions:
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedLeave.conflictingAppointments.map((appt, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', fontSize: '0.8rem' }}>
                          <span><strong>{appt.patient?.name || 'Patient'}</strong> ({appt.service?.name || 'Therapy Session'})</span>
                          <span style={{ color: '#F59E0B' }}>{new Date(appt.date).toLocaleDateString()} at {appt.startTime || '10:00 AM'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: APPROVAL WORKFLOW STEPPER & STAFF LEAVE BALANCE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Staff Leave Balance Overview */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Staff Annual Leave Balance
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Casual Leave */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Casual Leave (CL)</span>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                        {selectedLeave.balance?.casualLeave?.used || 6} / {selectedLeave.balance?.casualLeave?.total || 12} Used
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, ((selectedLeave.balance?.casualLeave?.used || 6) / 12) * 100)}%`, height: '100%', background: '#3B82F6', borderRadius: '3px' }} />
                    </div>
                  </div>

                  {/* Sick Leave */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Sick Leave (SL)</span>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                        {selectedLeave.balance?.sickLeave?.used || 2} / {selectedLeave.balance?.sickLeave?.total || 8} Used
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, ((selectedLeave.balance?.sickLeave?.used || 2) / 8) * 100)}%`, height: '100%', background: '#EF4444', borderRadius: '3px' }} />
                    </div>
                  </div>

                  {/* Annual Leave */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Annual / Privilege (AL)</span>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                        {selectedLeave.balance?.annualLeave?.used || 0} / {selectedLeave.balance?.annualLeave?.total || 15} Used
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, ((selectedLeave.balance?.annualLeave?.used || 0) / 15) * 100)}%`, height: '100%', background: '#10B981', borderRadius: '3px' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3-Step Approval Workflow Stepper */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Approval Workflow Tracking
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
                  {/* Step 1 */}
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#10B981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.85rem', flexShrink: 0 }}>
                      ✓
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Request Submitted</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        By {selectedLeave.staffSnapshot?.name || 'Staff'} on {new Date(selectedLeave.createdAt || Date.now()).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: selectedLeave.status === 'Pending' ? '#F59E0B' : selectedLeave.status === 'Approved' ? '#10B981' : '#EF4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.85rem', flexShrink: 0 }}>
                      {selectedLeave.status === 'Pending' ? '2' : selectedLeave.status === 'Approved' ? '✓' : '✕'}
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        Branch Admin Review & Decision
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {selectedLeave.status === 'Approved'
                          ? `Approved by ${selectedLeave.approvedBy?.name || 'Branch Admin'} on ${new Date(selectedLeave.approvedAt || Date.now()).toLocaleDateString()}`
                          : selectedLeave.status === 'Rejected'
                          ? `Rejected by ${selectedLeave.rejectedBy?.name || 'Branch Admin'}`
                          : 'Awaiting your administrative approval'}
                      </div>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: selectedLeave.status === 'Approved' ? '#10B981' : 'rgba(255,255,255,0.1)', color: selectedLeave.status === 'Approved' ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.85rem', flexShrink: 0 }}>
                      3
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: selectedLeave.status === 'Approved' ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        Schedule Update & Calendar Sync
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {selectedLeave.status === 'Approved'
                          ? 'Therapist availability updated. Calendar slot blocked.'
                          : 'Slots will automatically block upon approval.'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons if Pending */}
                {selectedLeave.status === 'Pending' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border-light)' }}>
                    <button
                      onClick={() => handleApprove(selectedLeave._id)}
                      className="btn btn-primary"
                      style={{ padding: '10px', fontWeight: '700', fontSize: '0.85rem', borderRadius: '8px' }}
                    >
                      ✓ Approve Leave
                    </button>
                    <button
                      onClick={() => handleOpenRejectModal(selectedLeave)}
                      style={{ padding: '10px', fontWeight: '700', fontSize: '0.85rem', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', cursor: 'pointer' }}
                    >
                      ✕ Reject Leave
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBVIEW 3: APPLY / RECORD LEAVE SUBPAGE MATCHING MOCKUP */}
      {/* ========================================================================= */}
      {subView === 'apply' && (
        <div className="glass-panel" style={{ padding: '30px', maxWidth: '800px', margin: '0 auto', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                Apply / Record Staff Leave
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 0 0' }}>
                Submit a formal leave request on behalf of a branch therapist, receptionist, or yourself.
              </p>
            </div>
            <button
              onClick={() => setSubView('list')}
              className="btn btn-outline"
              style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmitApply}>
            {/* Toggle: For Myself / For Another Staff */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <button
                type="button"
                onClick={() => setApplyForSelf(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: !applyForSelf ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                  background: !applyForSelf ? 'rgba(99,102,241,0.1)' : 'transparent',
                  color: !applyForSelf ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                👥 For Another Staff Member
              </button>
              <button
                type="button"
                onClick={() => setApplyForSelf(true)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: applyForSelf ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                  background: applyForSelf ? 'rgba(99,102,241,0.1)' : 'transparent',
                  color: applyForSelf ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                👤 For Myself (Branch Admin)
              </button>
            </div>

            {/* Staff Selector (if not for self) */}
            {!applyForSelf && (
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Select Staff Member *
                </label>
                <select
                  required
                  value={applyStaffId}
                  onChange={(e) => setApplyStaffId(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                >
                  <option value="">-- Choose Therapist or Receptionist --</option>
                  {branchStaff.map(s => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.role} - {s.specialty || s.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Leave Type */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Leave Type *
                </label>
                <select
                  value={applyLeaveType}
                  onChange={(e) => setApplyLeaveType(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                >
                  <option value="Casual Leave">Casual Leave (CL)</option>
                  <option value="Sick Leave">Sick Leave (SL)</option>
                  <option value="Annual Leave">Annual Leave (AL)</option>
                  <option value="Comp Off">Comp Off (CO)</option>
                  <option value="Maternity Leave">Maternity Leave (ML)</option>
                  <option value="Paternity Leave">Paternity Leave (PL)</option>
                  <option value="Unpaid Leave">Unpaid Leave / LWP</option>
                </select>
              </div>

              {/* Half Day Option */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Duration Type
                </label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', height: '42px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={applyIsHalfDay}
                      onChange={(e) => setApplyIsHalfDay(e.target.checked)}
                    />
                    Half Day Leave
                  </label>
                  {applyIsHalfDay && (
                    <select
                      value={applyHalfDayPeriod}
                      onChange={(e) => setApplyHalfDayPeriod(e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.8rem' }}
                    >
                      <option value="First Half">First Half (Morning)</option>
                      <option value="Second Half">Second Half (Afternoon)</option>
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* Dates: From & To */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  From Date *
                </label>
                <input
                  type="date"
                  required
                  value={applyStartDate}
                  onChange={(e) => {
                    setApplyStartDate(e.target.value);
                    if (!applyEndDate || e.target.value > applyEndDate) {
                      setApplyEndDate(e.target.value);
                    }
                  }}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  To Date *
                </label>
                <input
                  type="date"
                  required
                  value={applyEndDate}
                  onChange={(e) => setApplyEndDate(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            {/* Calculated Days Banner */}
            <div style={{ padding: '12px 16px', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Calculated Total Leave Duration:</span>
              <span style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--primary)' }}>
                ⚡ {computedApplyDays} {computedApplyDays === 1 ? 'Day' : 'Days'}
              </span>
            </div>

            {/* Reason */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Reason for Leave *
              </label>
              <textarea
                required
                rows={3}
                placeholder="State the reason (medical, personal, exam, travel, etc.)..."
                value={applyReason}
                onChange={(e) => setApplyReason(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              />
            </div>

            {/* Coverage & Notes */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Shift Handover / Additional Notes (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Specify covering staff or special instructions..."
                value={applyNotes}
                onChange={(e) => setApplyNotes(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              />
            </div>

            {/* Pre-approve Checkbox */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={applyPreApprove}
                  onChange={(e) => setApplyPreApprove(e.target.checked)}
                />
                <span style={{ fontWeight: '700' }}>Pre-approve Immediately</span> (Applies status 'Approved' & updates staff schedule instantly)
              </label>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setSubView('list')}
                className="btn btn-outline"
                style={{ padding: '10px 20px', fontSize: '0.9rem', borderRadius: '8px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '10px 24px', fontSize: '0.9rem', fontWeight: '700', borderRadius: '8px' }}
              >
                Submit Leave Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBVIEW 4: LEAVE CALENDAR SUBPAGE MATCHING MOCKUP */}
      {/* ========================================================================= */}
      {subView === 'calendar' && (
        <div>
          {/* Calendar Header Toolbar */}
          <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => {
                    if (calendarMonth === 0) {
                      setCalendarMonth(11);
                      setCalendarYear(prev => prev - 1);
                    } else {
                      setCalendarMonth(prev => prev - 1);
                    }
                  }}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', borderRadius: '6px' }}
                >
                  ‹ Prev
                </button>
                <button
                  onClick={() => {
                    setCalendarMonth(new Date().getMonth());
                    setCalendarYear(new Date().getFullYear());
                  }}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', borderRadius: '6px' }}
                >
                  Today
                </button>
                <button
                  onClick={() => {
                    if (calendarMonth === 11) {
                      setCalendarMonth(0);
                      setCalendarYear(prev => prev + 1);
                    } else {
                      setCalendarMonth(prev => prev + 1);
                    }
                  }}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', borderRadius: '6px' }}
                >
                  Next ›
                </button>
              </div>

              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                {monthNames[calendarMonth]} {calendarYear}
              </h2>
            </div>

            {/* Legend & View Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#3B82F6' }} />
                <span style={{ color: 'var(--text-muted)' }}>Casual Leave</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#EF4444' }} />
                <span style={{ color: 'var(--text-muted)' }}>Sick Leave</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#10B981' }} />
                <span style={{ color: 'var(--text-muted)' }}>Annual Leave</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#F59E0B' }} />
                <span style={{ color: 'var(--text-muted)' }}>Holiday / Comp</span>
              </div>
            </div>
          </div>

          {/* Calendar Grid & Sidebar Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px' }}>
            {/* 7-COLUMN MONTH CALENDAR GRID */}
            <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden', padding: '16px' }}>
              {/* Weekday headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                <div>SUN</div>
                <div>MON</div>
                <div>TUE</div>
                <div>WED</div>
                <div>THU</div>
                <div>FRI</div>
                <div>SAT</div>
              </div>

              {/* Date Cells */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                {Array.from({ length: firstDayOfMonth(calendarMonth, calendarYear) }).map((_, i) => (
                  <div key={`empty-${i}`} style={{ minHeight: '90px', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }} />
                ))}

                {Array.from({ length: daysInMonth(calendarMonth, calendarYear) }, (_, i) => i + 1).map(day => {
                  const cellDate = new Date(calendarYear, calendarMonth, day);
                  const isToday = cellDate.toDateString() === new Date().toDateString();

                  // Find holidays on this date
                  const cellHoliday = holidays.find(h => {
                    const hDate = new Date(h.date);
                    return hDate.getDate() === day && hDate.getMonth() === calendarMonth && hDate.getFullYear() === calendarYear;
                  });

                  // Find leaves active on this date
                  const activeLeaves = leaves.filter(l => {
                    if (l.status === 'Rejected' || l.status === 'Cancelled') return false;
                    const from = new Date(l.fromDate);
                    const to = new Date(l.toDate);
                    from.setHours(0, 0, 0, 0);
                    to.setHours(23, 59, 59, 999);
                    return cellDate >= from && cellDate <= to;
                  });

                  return (
                    <div
                      key={`day-${day}`}
                      onClick={() => setSelectedCalendarDate(cellDate)}
                      style={{
                        minHeight: '90px',
                        padding: '6px',
                        borderRadius: '6px',
                        background: isToday ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
                        border: isToday ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.04)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: isToday ? '800' : '600', color: isToday ? 'var(--primary)' : 'var(--text-primary)' }}>
                          {day}
                        </span>
                        {cellHoliday && (
                          <span title={cellHoliday.name} style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '3px', background: 'rgba(245,158,11,0.2)', color: '#F59E0B', fontWeight: '700' }}>
                            Holiday
                          </span>
                        )}
                      </div>

                      {/* Active Leave Pills in Cell */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                        {activeLeaves.slice(0, 2).map((l, idx) => {
                          let bg = '#3B82F6';
                          if (l.leaveType === 'Sick Leave') bg = '#EF4444';
                          else if (l.leaveType === 'Annual Leave') bg = '#10B981';
                          else if (l.leaveType === 'Comp Off') bg = '#F59E0B';

                          const staffName = l.staffSnapshot?.name || l.staff?.name || 'Staff';
                          return (
                            <div
                              key={idx}
                              title={`${staffName} - ${l.leaveType} (${l.status})`}
                              style={{
                                fontSize: '0.7rem',
                                padding: '2px 4px',
                                borderRadius: '3px',
                                background: `${bg}22`,
                                color: bg,
                                borderLeft: `2px solid ${bg}`,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                fontWeight: '600'
                              }}
                            >
                              {staffName.split(' ')[0]} ({l.leaveType.split(' ')[0]})
                            </div>
                          );
                        })}
                        {activeLeaves.length > 2 && (
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                            +{activeLeaves.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT SIDEBAR: SELECTED DATE DETAILS & UPCOMING HOLIDAYS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Selected Date Summary */}
              <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '800', marginBottom: '12px', color: 'var(--text-primary)' }}>
                  📅 {selectedCalendarDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </h3>

                {(() => {
                  const dayLeaves = leaves.filter(l => {
                    if (l.status === 'Rejected' || l.status === 'Cancelled') return false;
                    const from = new Date(l.fromDate);
                    const to = new Date(l.toDate);
                    from.setHours(0, 0, 0, 0);
                    to.setHours(23, 59, 59, 999);
                    return selectedCalendarDate >= from && selectedCalendarDate <= to;
                  });

                  if (dayLeaves.length === 0) {
                    return (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                        All staff are available on this date. No leaves logged.
                      </p>
                    );
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {dayLeaves.map((l, i) => (
                        <div key={i} style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                              {l.staffSnapshot?.name || l.staff?.name}
                            </span>
                            {getLeaveTypeBadge(l.leaveType)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {l.reason}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Upcoming Holidays */}
              <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                    🇮🇳 Branch Holidays
                  </h3>
                  <button
                    onClick={() => {
                      setSubView('settings');
                      setSettingsTab('holidays');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                  >
                    View All →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {holidays.slice(0, 4).map((h, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.8rem' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{h.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{h.day}, {new Date(h.date).toLocaleDateString()}</div>
                      </div>
                      <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.7rem', fontWeight: '700' }}>
                        {h.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBVIEW 5: STAFF LEAVE BALANCE SUBPAGE MATCHING MOCKUP */}
      {/* ========================================================================= */}
      {subView === 'balance' && (
        <div>
          {/* Subtab Filters & Search */}
          <div className="glass-panel" style={{ padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['All Staff', 'Therapists', 'Receptionists'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setBalanceRoleTab(tab)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    background: balanceRoleTab === tab ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                    color: balanceRoleTab === tab ? '#fff' : 'var(--text-secondary)',
                    fontWeight: balanceRoleTab === tab ? '700' : '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="Search staff balance..."
                value={balanceSearch}
                onChange={(e) => setBalanceSearch(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  width: '240px'
                }}
              />
              <button
                onClick={() => {
                  alert('Exporting staff leave balances to CSV...');
                }}
                className="btn btn-outline"
                style={{ padding: '8px 14px', fontSize: '0.85rem', borderRadius: '8px' }}
              >
                📥 Export CSV
              </button>
            </div>
          </div>

          {/* Balance Table */}
          <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px' }}>Staff Member</th>
                  <th style={{ padding: '14px 16px' }}>Role</th>
                  <th style={{ padding: '14px 16px' }}>Casual Leave (12)</th>
                  <th style={{ padding: '14px 16px' }}>Sick Leave (8)</th>
                  <th style={{ padding: '14px 16px' }}>Annual Leave (15)</th>
                  <th style={{ padding: '14px 16px' }}>Comp Off</th>
                  <th style={{ padding: '14px 16px' }}>Total Taken</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveBalances
                  .filter(b => {
                    const role = b.staff?.role || '';
                    if (balanceRoleTab === 'Therapists' && !role.toLowerCase().includes('therapist') && !role.toLowerCase().includes('doctor')) return false;
                    if (balanceRoleTab === 'Receptionists' && !role.toLowerCase().includes('receptionist')) return false;
                    if (balanceSearch && !b.staff?.name?.toLowerCase().includes(balanceSearch.toLowerCase())) return false;
                    return true;
                  })
                  .map((b, idx) => {
                    const clUsed = b.balance?.casualLeave?.used || 0;
                    const slUsed = b.balance?.sickLeave?.used || 0;
                    const alUsed = b.balance?.annualLeave?.used || 0;
                    const coUsed = b.balance?.compOff?.used || 0;
                    const totalTaken = clUsed + slUsed + alUsed + coUsed;

                    return (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem' }}>
                              {(b.staff?.name || 'S').charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{b.staff?.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.staff?.email}</div>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.8rem', padding: '3px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                            {b.staff?.role}
                          </span>
                        </td>

                        {/* CL */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                            {clUsed} / 12
                          </div>
                          <div style={{ width: '80px', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', marginTop: '4px' }}>
                            <div style={{ width: `${Math.min(100, (clUsed / 12) * 100)}%`, height: '100%', background: '#3B82F6', borderRadius: '2px' }} />
                          </div>
                        </td>

                        {/* SL */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                            {slUsed} / 8
                          </div>
                          <div style={{ width: '80px', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', marginTop: '4px' }}>
                            <div style={{ width: `${Math.min(100, (slUsed / 8) * 100)}%`, height: '100%', background: '#EF4444', borderRadius: '2px' }} />
                          </div>
                        </td>

                        {/* AL */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                            {alUsed} / 15
                          </div>
                          <div style={{ width: '80px', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', marginTop: '4px' }}>
                            <div style={{ width: `${Math.min(100, (alUsed / 15) * 100)}%`, height: '100%', background: '#10B981', borderRadius: '2px' }} />
                          </div>
                        </td>

                        {/* Comp Off */}
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', fontWeight: '600' }}>
                          {coUsed} / {b.balance?.compOff?.total || 2}
                        </td>

                        {/* Total Taken */}
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--primary)' }}>
                            {totalTaken} Days
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => {
                              setApplyStaffId(b.staff?._id);
                              setApplyForSelf(false);
                              setSubView('apply');
                            }}
                            className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                          >
                            + Apply Leave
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

      {/* ========================================================================= */}
      {/* SUBVIEW 6: LEAVE SETTINGS SUBPAGE MATCHING MOCKUP */}
      {/* ========================================================================= */}
      {subView === 'settings' && (
        <div>
          {/* Settings Sub-navigation */}
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '24px' }}>
            {[
              { key: 'types', label: 'Leave Types Catalog' },
              { key: 'workflow', label: 'Approval Hierarchy & Policy' },
              { key: 'holidays', label: 'Branch Holiday Calendar' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setSettingsTab(tab.key)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: settingsTab === tab.key ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: settingsTab === tab.key ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: settingsTab === tab.key ? '700' : '600',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: LEAVE TYPES */}
          {settingsTab === 'types' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                    Configured Leave Types
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                    Define annual quotas, paid rules, and carry forward eligibility.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddTypeModal(true)}
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px' }}
                >
                  + Add Leave Type
                </button>
              </div>

              <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '14px 16px' }}>Type Name</th>
                      <th style={{ padding: '14px 16px' }}>Code</th>
                      <th style={{ padding: '14px 16px' }}>Annual Quota</th>
                      <th style={{ padding: '14px 16px' }}>Payment</th>
                      <th style={{ padding: '14px 16px' }}>Carry Forward</th>
                      <th style={{ padding: '14px 16px' }}>Applies To</th>
                      <th style={{ padding: '14px 16px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveTypes.map((lt, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '14px 16px', fontWeight: '700', color: 'var(--text-primary)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: lt.color || '#3B82F6' }} />
                            <span>{lt.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {lt.code || 'N/A'}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', fontWeight: '700' }}>
                          {lt.daysPerYear} Days/Year
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem' }}>
                          <span style={{ color: lt.paid ? '#10B981' : '#EF4444', fontWeight: '700' }}>
                            {lt.paid ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {lt.carryForward ? `Yes (Max ${lt.maxCarryForwardDays || 5})` : 'No'}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {lt.appliesTo || 'All Staff'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: '700' }}>
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: APPROVAL HIERARCHY & POLICY */}
          {settingsTab === 'workflow' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Branch Approval Routing
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                      1
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Level 1: Branch Admin Approval</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Direct approval authority for all requests ≤ 5 days. Verifies clinic coverage and appointment conflicts.
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                      2
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Level 2: Clinic Director Escalation</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Required for prolonged leaves greater than 5 consecutive days or statutory Maternity / Paternity leaves.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Branch Leave Rules & Policy
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Advance Notice Period:</span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>3 Working Days</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Sandwich Rule (Weekends between leaves):</span>
                    <span style={{ fontWeight: '700', color: '#10B981' }}>Enabled</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Comp Off Claim Validity:</span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>60 Days from Earned Date</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Auto-cancel unreviewed pending requests:</span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>48 Hours prior</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HOLIDAYS */}
          {settingsTab === 'holidays' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                    Varanasi Branch Holiday Calendar
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                    Official clinic holidays automatically block booking engine slots for all practitioners.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddHolidayModal(true)}
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px' }}
                >
                  + Add Branch Holiday
                </button>
              </div>

              <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '14px 16px' }}>Holiday Name</th>
                      <th style={{ padding: '14px 16px' }}>Date</th>
                      <th style={{ padding: '14px 16px' }}>Day of Week</th>
                      <th style={{ padding: '14px 16px' }}>Holiday Type</th>
                      <th style={{ padding: '14px 16px' }}>Status</th>
                      <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holidays.map((h, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '14px 16px', fontWeight: '700', color: 'var(--text-primary)' }}>
                          {h.name}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                          {new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {h.day}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '4px', background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontWeight: '700' }}>
                            {h.type}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '4px', background: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: '700' }}>
                            Upcoming
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => handleDeleteHoliday(h._id)}
                            style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: '0.85rem', cursor: 'pointer', fontWeight: '700' }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: REJECT LEAVE MODAL */}
      {/* ========================================================================= */}
      {showRejectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '24px', borderRadius: '12px', background: '#1E293B' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 8px 0', color: '#EF4444' }}>
              Reject Leave Request
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Please specify the administrative reason for rejecting this leave request for {rejectTargetLeave?.staffSnapshot?.name || 'the staff member'}.
            </p>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Primary Reason *
              </label>
              <select
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
              >
                <option value="Critical Staffing Shortage">Critical Staffing Shortage during peak clinic hours</option>
                <option value="High Patient Appointment Load">High Patient Appointment Load (Appointments already scheduled)</option>
                <option value="Insufficient Notice Period">Insufficient Notice Period (Less than 3 days)</option>
                <option value="Quota Exceeded">Annual Leave Quota Exceeded</option>
                <option value="Other Administrative Decision">Other Administrative Decision</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Additional Explanation / Feedback
              </label>
              <textarea
                rows={3}
                placeholder="Add helpful instructions or alternative dates for the staff member..."
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setShowRejectModal(false)}
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '8px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ADD LEAVE TYPE MODAL */}
      {/* ========================================================================= */}
      {showAddTypeModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '24px', borderRadius: '12px', background: '#1E293B' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 16px 0', color: 'var(--text-primary)' }}>
              Configure New Leave Type
            </h3>
            <form onSubmit={handleCreateLeaveType}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Type Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bereavement Leave"
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Code</label>
                  <input
                    type="text"
                    placeholder="e.g. BL"
                    value={newTypeCode}
                    onChange={(e) => setNewTypeCode(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Yearly Quota (Days) *</label>
                  <input
                    type="number"
                    required
                    value={newTypeDays}
                    onChange={(e) => setNewTypeDays(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Applies To</label>
                  <select
                    value={newTypeAppliesTo}
                    onChange={(e) => setNewTypeAppliesTo(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  >
                    <option value="All Staff">All Staff</option>
                    <option value="Therapists">Therapists Only</option>
                    <option value="Receptionists">Receptionists Only</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '14px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newTypePaid}
                    onChange={(e) => setNewTypePaid(e.target.checked)}
                  />
                  Paid Leave
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newTypeCarryForward}
                    onChange={(e) => setNewTypeCarryForward(e.target.checked)}
                  />
                  Allow Carry Forward
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddTypeModal(false)}
                  className="btn btn-outline"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '8px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px' }}
                >
                  Create Leave Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ADD HOLIDAY MODAL */}
      {/* ========================================================================= */}
      {showAddHolidayModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '24px', borderRadius: '12px', background: '#1E293B' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 16px 0', color: 'var(--text-primary)' }}>
              Add Branch Holiday
            </h3>
            <form onSubmit={handleCreateHoliday}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Holiday Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maha Shivratri"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Date *</label>
                  <input
                    type="date"
                    required
                    value={newHolidayDate}
                    onChange={(e) => setNewHolidayDate(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '4px' }}>Holiday Type</label>
                  <select
                    value={newHolidayType}
                    onChange={(e) => setNewHolidayType(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                  >
                    <option value="National Holiday">National Holiday</option>
                    <option value="Regional Holiday">Regional Holiday</option>
                    <option value="Clinic Holiday">Clinic Holiday</option>
                    <option value="Optional Holiday">Optional Holiday</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddHolidayModal(false)}
                  className="btn btn-outline"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '8px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: '700', borderRadius: '8px' }}
                >
                  Save Holiday
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
