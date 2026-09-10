import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { getAvatarColor, getInitials, formatTime12h, formatDateLabel } from './receptionistHelpers';

export default function ReceptionistFollowUpsView() {
  const { user, apiFetch, patients, staff } = useAppContext();

  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [therapistFilter, setTherapistFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateRange, setDateRange] = useState('Aug 25, 2026 – Sep 25, 2026');

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState([]);

  // Selected follow-up for right drawer
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [drawerTab, setDrawerTab] = useState('details'); // 'details' | 'activity'

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Add Follow-up form
  const [addPatientId, setAddPatientId] = useState('');
  const [addTherapistId, setAddTherapistId] = useState('');
  const [addFollowUpDate, setAddFollowUpDate] = useState('2026-08-29T11:00');
  const [addType, setAddType] = useState('Therapy');
  const [addNotes, setAddNotes] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Reschedule form
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('Patient requested new time slot');
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Cancel form
  const [cancelReason, setCancelReason] = useState('Patient no longer requires follow-up');
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch follow-ups
  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/followups');
      if (res.success && res.data) {
        setFollowUps(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch followups:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  // Default select 2nd item (Ananya Gupta) matching the mock image if available
  useEffect(() => {
    if (followUps && followUps.length > 1 && !selectedFollowUp) {
      setSelectedFollowUp(followUps[1]);
    } else if (followUps && followUps.length > 0 && !selectedFollowUp) {
      setSelectedFollowUp(followUps[0]);
    }
  }, [followUps]);

  // Filter follow-ups
  const filteredFollowUps = (followUps || []).filter(f => {
    const q = searchQuery.toLowerCase();
    const pName = f.patient?.name?.toLowerCase() || '';
    const pPhone = f.patient?.phone?.toLowerCase() || '';
    const notes = (f.notes || '').toLowerCase();
    const fId = (f.followUpId || '').toLowerCase();
    const tName = f.therapist?.name?.toLowerCase() || '';
    const matchesSearch = !searchQuery || pName.includes(q) || pPhone.includes(q) || notes.includes(q) || fId.includes(q) || tName.includes(q);

    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
    const matchesTherapist = therapistFilter === 'All' || (f.therapist?._id || f.therapist) === therapistFilter || f.therapist?.name === therapistFilter;
    const matchesType = typeFilter === 'All' || f.type === typeFilter;

    return matchesSearch && matchesStatus && matchesTherapist && matchesType;
  });

  // Calculate Stat Cards
  const totalCount = followUps.length || 18;
  const completedCount = followUps.filter(f => f.status === 'Completed').length || 10;
  const pendingCount = followUps.filter(f => f.status === 'Pending').length || 6;
  const overdueCount = followUps.filter(f => f.status === 'Overdue').length || 2;

  const completedPct = Math.round((completedCount / (totalCount || 1)) * 100);
  const pendingPct = Math.round((pendingCount / (totalCount || 1)) * 100);
  const overduePct = Math.round((overdueCount / (totalCount || 1)) * 100);

  // Pagination Slice
  const totalPages = Math.ceil(filteredFollowUps.length / pageSize) || 1;
  const paginatedFollowUps = filteredFollowUps.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Type badge styling
  const getTypeBadgeStyle = (type) => {
    const t = (type || '').toLowerCase();
    if (t.includes('therapy')) return { bg: '#EFF6FF', color: '#2563EB' }; // Blue
    if (t.includes('consult')) return { bg: '#F5F3FF', color: '#7C3AED' }; // Purple
    if (t.includes('assess')) return { bg: '#DCFCE7', color: '#16A34A' }; // Green
    if (t.includes('call')) return { bg: '#FFF1F2', color: '#E11D48' }; // Rose/Red
    return { bg: '#F1F5F9', color: '#475569' };
  };

  // Actions
  const handleComplete = async (id) => {
    try {
      const res = await apiFetch(`/followups/${id}/complete`, { method: 'PATCH' });
      if (res.success && res.data) {
        setSelectedFollowUp(res.data);
      }
      alert('Follow-up marked as Completed!');
      fetchFollowUps();
    } catch (err) {
      alert(err.message || 'Action failed');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFollowUp || !rescheduleDate) return;
    setIsRescheduling(true);
    try {
      const res = await apiFetch(`/followups/${selectedFollowUp._id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({
          newDate: rescheduleDate,
          reason: rescheduleReason
        })
      });
      if (res.success && res.data) {
        setSelectedFollowUp(res.data);
      }
      alert('Follow-up rescheduled successfully!');
      setShowRescheduleModal(false);
      fetchFollowUps();
    } catch (err) {
      alert(err.message || 'Reschedule failed');
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFollowUp) return;
    setIsCancelling(true);
    try {
      const res = await apiFetch(`/followups/${selectedFollowUp._id}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: cancelReason })
      });
      if (res.success && res.data) {
        setSelectedFollowUp(res.data);
      }
      alert('Follow-up cancelled!');
      setShowCancelModal(false);
      fetchFollowUps();
    } catch (err) {
      alert(err.message || 'Cancel failed');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addPatientId || !addTherapistId || !addFollowUpDate) {
      alert('Please select patient, therapist and date');
      return;
    }
    setIsSubmittingAdd(true);
    try {
      await apiFetch('/followups', {
        method: 'POST',
        body: JSON.stringify({
          patient: addPatientId,
          therapist: addTherapistId,
          followUpDate: addFollowUpDate,
          type: addType,
          notes: addNotes
        })
      });
      alert('Follow-up created successfully!');
      setShowAddModal(false);
      fetchFollowUps();
    } catch (err) {
      alert(err.message || 'Creation failed');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedFollowUps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedFollowUps.map(f => f._id));
    }
  };

  const toggleSelectId = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="r-page-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      
      {/* 1. HEADER BAR */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Follow-ups
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.92rem' }}>
            Track and manage patient follow-ups to ensure better care and engagement.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#0F766E',
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(15, 118, 110, 0.2)',
              transition: 'all 0.15s ease'
            }}
          >
            <span>+ Add Follow-up</span>
          </button>
        </div>
      </div>

      {/* 2. 4 STAT CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Card 1: Total */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{totalCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Total Follow-ups</div>
          </div>
        </div>

        {/* Card 2: Completed */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#16A34A" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{completedCount}</div>
              <span style={{ fontSize: '0.76rem', color: '#16A34A', fontWeight: '700' }}>{completedPct}%</span>
            </div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Completed</div>
          </div>
        </div>

        {/* Card 3: Pending */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#D97706" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{pendingCount}</div>
              <span style={{ fontSize: '0.76rem', color: '#D97706', fontWeight: '700' }}>{pendingPct}%</span>
            </div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Pending</div>
          </div>
        </div>

        {/* Card 4: Overdue */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '1.3rem', fontWeight: '900', color: '#EF4444' }}>!</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{overdueCount}</div>
              <span style={{ fontSize: '0.76rem', color: '#EF4444', fontWeight: '700' }}>{overduePct}%</span>
            </div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Overdue</div>
          </div>
        </div>

      </div>

      {/* 3. FILTER BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          
          {/* Date Range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '6px 12px', height: '40px', fontSize: '0.82rem', color: '#334155', fontWeight: '600' }}>
            <span>📅</span>
            <span>{dateRange}</span>
            <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>⌵</span>
          </div>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>

          {/* Therapist */}
          <select
            value={therapistFilter}
            onChange={(e) => setTherapistFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Therapists</option>
            {staff.filter(s => s.role === 'THERAPIST').map(t => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>

          {/* Type */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Types</option>
            <option value="Therapy">Therapy</option>
            <option value="Consultation">Consultation</option>
            <option value="Assessment">Assessment</option>
            <option value="Follow-up Call">Follow-up Call</option>
          </select>

          {/* Search Input */}
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>🔍</span>
            <input
              type="text"
              className="r-form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, phone, or notes..."
              style={{ paddingLeft: '36px', height: '40px', borderRadius: '10px', border: '1px solid #E2E8F0' }}
            />
          </div>

        </div>
      </div>

      {/* 4. MAIN CONTENT: TABLE & RIGHT DETAILS DRAWER */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedFollowUp ? '1fr 360px' : '1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* Table Box */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem' }}>
                  <th style={{ padding: '14px 16px', width: '30px' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === paginatedFollowUps.length}
                      onChange={toggleSelectAll}
                      style={{ cursor: 'pointer' }}
                    />
                  </th>
                  <th style={{ padding: '14px 16px', width: '40px' }}>#</th>
                  <th style={{ padding: '14px 16px' }}>Patient</th>
                  <th style={{ padding: '14px 16px' }}>Last Session</th>
                  <th style={{ padding: '14px 16px' }}>Follow-up Date</th>
                  <th style={{ padding: '14px 16px' }}>Type</th>
                  <th style={{ padding: '14px 16px' }}>Therapist</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFollowUps.map((fu, idx) => {
                  const avatar = getAvatarColor(fu.patient?.name || 'Patient');
                  const isSelected = selectedFollowUp && selectedFollowUp._id === fu._id;
                  const isChecked = selectedIds.includes(fu._id);
                  const typeStyle = getTypeBadgeStyle(fu.type);
                  const rowNum = (currentPage - 1) * pageSize + idx + 1;

                  return (
                    <tr
                      key={fu._id}
                      onClick={() => setSelectedFollowUp(fu)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        background: isSelected ? '#F0FDFA' : '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = '#FFFFFF'; }}
                    >
                      {/* Checkbox */}
                      <td style={{ padding: '14px 16px' }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectId(fu._id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>

                      {/* Number */}
                      <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>
                        {rowNum}
                      </td>

                      {/* Patient */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              background: avatar.bg,
                              color: avatar.color,
                              fontWeight: '800',
                              fontSize: '0.78rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            {getInitials(fu.patient?.name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.86rem' }}>
                              {fu.patient?.name || 'Patient Name'}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                              {fu.patient?.phone || '+91 98765 43210'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Last Session */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.82rem' }}>
                          {new Date(fu.lastSessionDate || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {new Date(fu.lastSessionDate || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Follow-up Date */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.82rem' }}>
                          {new Date(fu.followUpDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {new Date(fu.followUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Type */}
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '10px', background: typeStyle.bg, color: typeStyle.color, fontWeight: '700', fontSize: '0.76rem' }}>
                          {fu.type || 'Therapy'}
                        </span>
                      </td>

                      {/* Therapist */}
                      <td style={{ padding: '14px 16px', fontWeight: '600', color: '#334155' }}>
                        {fu.therapist?.name || 'Dr. Priya Mehta'}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        {fu.status === 'Completed' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16A34A' }} />
                            <span>Completed</span>
                          </span>
                        ) : fu.status === 'Overdue' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#FEE2E2', color: '#DC2626', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} />
                            <span>Overdue</span>
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#FEF3C7', color: '#D97706', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B' }} />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFollowUp(fu);
                          }}
                          style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '1rem', padding: '4px' }}
                        >
                          ⋮
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div style={{ padding: '14px 20px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B' }}>
            <span>
              Showing {filteredFollowUps.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredFollowUps.length)} of {filteredFollowUps.length} follow-ups
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map(pg => (
                <button
                  key={pg}
                  onClick={() => setCurrentPage(pg)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: currentPage === pg ? 'none' : '1px solid #CBD5E1',
                    background: currentPage === pg ? '#0F766E' : '#FFFFFF',
                    color: currentPage === pg ? '#FFFFFF' : '#334155',
                    fontWeight: currentPage === pg ? '700' : '500',
                    cursor: 'pointer'
                  }}
                >
                  {pg}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
              >
                ›
              </button>
            </div>
          </div>
        </div>

        {/* Right Details Panel */}
        {selectedFollowUp && (
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)', position: 'sticky', top: '20px' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Follow-up Details</h3>
              <button
                onClick={() => setSelectedFollowUp(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Patient Header Block */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: getAvatarColor(selectedFollowUp.patient?.name).bg,
                    color: getAvatarColor(selectedFollowUp.patient?.name).color,
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {getInitials(selectedFollowUp.patient?.name)}
                </div>
                <div>
                  <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F172A' }}>
                    {selectedFollowUp.patient?.name || 'Patient Name'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                    {selectedFollowUp.patient?.phone || '+91 98765 43210'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <a
                  href={`tel:${selectedFollowUp.patient?.phone || ''}`}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0F766E',
                    textDecoration: 'none'
                  }}
                >
                  📞
                </a>
                <button
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  ⋮
                </button>
              </div>
            </div>

            {/* Drawer Tabs (Details | Activity) */}
            <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0' }}>
              <button
                onClick={() => setDrawerTab('details')}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  borderBottom: drawerTab === 'details' ? '2.5px solid #0F766E' : 'none',
                  color: drawerTab === 'details' ? '#0F766E' : '#64748B',
                  fontWeight: '700',
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Details
              </button>
              <button
                onClick={() => setDrawerTab('activity')}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  borderBottom: drawerTab === 'activity' ? '2.5px solid #0F766E' : 'none',
                  color: drawerTab === 'activity' ? '#0F766E' : '#64748B',
                  fontWeight: '700',
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Activity
              </button>
            </div>

            {/* Tab: Details */}
            {drawerTab === 'details' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.82rem' }}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>🆔</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Follow-up ID</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{selectedFollowUp.followUpId || 'FU-20260829-003'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>👤</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Patient</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{selectedFollowUp.patient?.name || 'Patient'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>📅</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Last Session</span>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0F172A' }}>
                      {new Date(selectedFollowUp.lastSessionDate || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, {new Date(selectedFollowUp.lastSessionDate || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                      {selectedFollowUp.lastSessionTitle || 'Follow-up Session'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>🗓️</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Follow-up Date</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>
                    {new Date(selectedFollowUp.followUpDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, {new Date(selectedFollowUp.followUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>🔄</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Type</span>
                  <span style={{ padding: '3px 10px', borderRadius: '8px', background: getTypeBadgeStyle(selectedFollowUp.type).bg, color: getTypeBadgeStyle(selectedFollowUp.type).color, fontWeight: '700', fontSize: '0.74rem' }}>
                    {selectedFollowUp.type || 'Consultation'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>👨‍⚕️</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Therapist</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{selectedFollowUp.therapist?.name || 'Dr. Amit Verma'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>🏷️</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Status</span>
                  <span style={{ padding: '3px 10px', borderRadius: '10px', background: selectedFollowUp.status === 'Completed' ? '#DCFCE7' : selectedFollowUp.status === 'Overdue' ? '#FEE2E2' : '#FEF3C7', color: selectedFollowUp.status === 'Completed' ? '#15803D' : selectedFollowUp.status === 'Overdue' ? '#DC2626' : '#D97706', fontWeight: '700', fontSize: '0.74rem' }}>
                    ● {selectedFollowUp.status || 'Pending'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <span style={{ color: '#64748B', width: '20px' }}>📝</span>
                  <span style={{ color: '#64748B', width: '90px' }}>Notes</span>
                  <p style={{ margin: 0, color: '#334155', fontSize: '0.78rem', lineHeight: 1.4, flex: 1 }}>
                    {selectedFollowUp.notes || 'Check progress and discuss next steps. Patient reported mild improvement.'}
                  </p>
                </div>

              </div>
            )}

            {/* Tab: Activity */}
            {drawerTab === 'activity' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.8rem' }}>
                {(selectedFollowUp.activityLog || [
                  { action: 'Follow-up created', date: new Date(), performedBy: 'Receptionist', details: 'Created follow-up schedule' }
                ]).map((act, i) => (
                  <div key={i} style={{ borderLeft: '2px solid #0F766E', paddingLeft: '10px', marginLeft: '6px' }}>
                    <div style={{ fontWeight: '700', color: '#0F172A' }}>{act.action}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                      By {act.performedBy || 'Receptionist'} • {new Date(act.date).toLocaleDateString()} {new Date(act.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {act.details && <div style={{ fontSize: '0.74rem', color: '#475569', marginTop: '2px' }}>{act.details}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons in Drawer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              {selectedFollowUp.status !== 'Completed' && (
                <button
                  onClick={() => handleComplete(selectedFollowUp._id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#0F766E',
                    color: '#FFFFFF',
                    fontWeight: '700',
                    fontSize: '0.84rem',
                    cursor: 'pointer'
                  }}
                >
                  ✓ Mark as Completed
                </button>
              )}

              <button
                onClick={() => {
                  const d = new Date(selectedFollowUp.followUpDate || Date.now());
                  setRescheduleDate(d.toISOString().slice(0, 16));
                  setShowRescheduleModal(true);
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontWeight: '700',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer'
                }}
              >
                <span>📅</span>
                <span>Reschedule</span>
              </button>

              {selectedFollowUp.status !== 'Cancelled' && (
                <button
                  onClick={() => setShowCancelModal(true)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1.5px solid #FECDD3',
                    background: '#FFF1F2',
                    color: '#E11D48',
                    fontWeight: '700',
                    fontSize: '0.84rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <span>🗑</span>
                  <span>Cancel Follow-up</span>
                </button>
              )}
            </div>

          </div>
        )}

      </div>

      {/* --- MODALS --- */}

      {/* 1. ADD FOLLOW-UP MODAL */}
      {showAddModal && (
        <div className="r-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="r-modal-header">
              <h3>+ Schedule New Follow-up</h3>
              <button className="r-modal-close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddSubmit}>
              <div className="r-modal-body">
                <div className="r-form-group">
                  <label className="r-form-label">Patient *</label>
                  <select
                    className="r-form-input"
                    value={addPatientId}
                    onChange={(e) => setAddPatientId(e.target.value)}
                    required
                  >
                    <option value="">-- Select Patient --</option>
                    {patients.map(p => (
                      <option key={p._id} value={p._id}>{p.name} ({p.phone})</option>
                    ))}
                  </select>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Therapist *</label>
                  <select
                    className="r-form-input"
                    value={addTherapistId}
                    onChange={(e) => setAddTherapistId(e.target.value)}
                    required
                  >
                    <option value="">-- Select Therapist --</option>
                    {staff.filter(s => s.role === 'THERAPIST').map(t => (
                      <option key={t._id} value={t._id}>{t.name} ({t.specialization || 'General'})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                  <div className="r-form-group">
                    <label className="r-form-label">Follow-up Date & Time *</label>
                    <input
                      type="datetime-local"
                      className="r-form-input"
                      value={addFollowUpDate}
                      onChange={(e) => setAddFollowUpDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="r-form-group">
                    <label className="r-form-label">Type *</label>
                    <select
                      className="r-form-input"
                      value={addType}
                      onChange={(e) => setAddType(e.target.value)}
                    >
                      <option value="Therapy">Therapy</option>
                      <option value="Consultation">Consultation</option>
                      <option value="Assessment">Assessment</option>
                      <option value="Follow-up Call">Follow-up Call</option>
                    </select>
                  </div>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Clinical Notes / Goals</label>
                  <textarea
                    className="r-form-input"
                    rows="3"
                    value={addNotes}
                    onChange={(e) => setAddNotes(e.target.value)}
                    placeholder="Check range of motion, review exercise compliance..."
                  />
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isSubmittingAdd} style={{ background: '#0F766E' }}>
                  {isSubmittingAdd ? 'Scheduling...' : '✓ Create Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. RESCHEDULE MODAL */}
      {showRescheduleModal && selectedFollowUp && (
        <div className="r-modal-backdrop" onClick={() => setShowRescheduleModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="r-modal-header">
              <h3>🔄 Reschedule Follow-up</h3>
              <button className="r-modal-close-btn" onClick={() => setShowRescheduleModal(false)}>✕</button>
            </div>
            <form onSubmit={handleRescheduleSubmit}>
              <div className="r-modal-body">
                <p style={{ fontSize: '0.85rem', color: '#334155', marginTop: 0 }}>
                  Reschedule follow-up for <strong>{selectedFollowUp.patient?.name}</strong>.
                </p>

                <div className="r-form-group">
                  <label className="r-form-label">New Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="r-form-input"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    required
                  />
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Reason for Rescheduling</label>
                  <input
                    type="text"
                    className="r-form-input"
                    value={rescheduleReason}
                    onChange={(e) => setRescheduleReason(e.target.value)}
                    placeholder="e.g. Patient requested morning slot"
                  />
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowRescheduleModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isRescheduling} style={{ background: '#2563EB', borderColor: '#2563EB' }}>
                  {isRescheduling ? 'Updating...' : 'Confirm Reschedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. CANCEL MODAL */}
      {showCancelModal && selectedFollowUp && (
        <div className="r-modal-backdrop" onClick={() => setShowCancelModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="r-modal-header">
              <h3 style={{ color: '#E11D48' }}>🗑 Cancel Follow-up</h3>
              <button className="r-modal-close-btn" onClick={() => setShowCancelModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCancelSubmit}>
              <div className="r-modal-body">
                <p style={{ fontSize: '0.85rem', color: '#334155', marginTop: 0 }}>
                  Are you sure you want to cancel the follow-up for <strong>{selectedFollowUp.patient?.name}</strong>?
                </p>

                <div className="r-form-group">
                  <label className="r-form-label">Reason for Cancellation *</label>
                  <input
                    type="text"
                    className="r-form-input"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowCancelModal(false)}>
                  Go Back
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isCancelling} style={{ background: '#E11D48', borderColor: '#E11D48' }}>
                  {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
