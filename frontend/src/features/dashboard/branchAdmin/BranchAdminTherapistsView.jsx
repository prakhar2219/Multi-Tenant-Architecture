import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import TherapistWizardModal from './TherapistWizardModal';
import TherapistSubpagesView from './TherapistSubpagesView';
import { QuickEditFeeModal, AddLeaveModal, EditDayScheduleModal } from './TherapistSubModals';

export default function BranchAdminTherapistsView({ initialSubView = 'all' }) {
  const { apiFetch, user, branches } = useAppContext();

  const [activeSubView, setActiveSubView] = useState(initialSubView || 'all');
  const [therapists, setTherapists] = useState([]);
  const [stats, setStats] = useState({ total: 12, active: 10, onLeave: 1, inactive: 1 });
  const [loading, setLoading] = useState(true);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Name (A-Z)');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected for slide-out drawer
  const [drawerTherapist, setDrawerTherapist] = useState(null);
  const [drawerTab, setDrawerTab] = useState('overview');
  const [drawerAppointments, setDrawerAppointments] = useState([]);
  const [loadingDrawerAppts, setLoadingDrawerAppts] = useState(false);

  // Selected for full subpages view
  const [fullViewTherapistId, setFullViewTherapistId] = useState(null);
  const [fullViewInitialTab, setFullViewInitialTab] = useState('overview');

  // Wizard modal state (Add / Edit)
  const [showWizard, setShowWizard] = useState(false);
  const [therapistToEdit, setTherapistToEdit] = useState(null);

  // Quick Fee modal state
  const [feeModalTherapist, setFeeModalTherapist] = useState(null);

  // Schedule modal state for direct schedule edit
  const [editingDaySchedule, setEditingDaySchedule] = useState(null);
  const [scheduleModalTherapist, setScheduleModalTherapist] = useState(null);

  // Add leave modal state for branch leave view
  const [leaveModalTherapist, setLeaveModalTherapist] = useState(null);

  // Three-dot action dropdown state
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Sync initialSubView when changed by sidebar
  useEffect(() => {
    if (initialSubView) {
      setActiveSubView(initialSubView);
    }
  }, [initialSubView]);

  // Load appointments for drawer when tab selected
  useEffect(() => {
    if (drawerTherapist && drawerTab === 'appointments') {
      setLoadingDrawerAppts(true);
      apiFetch(`/therapists/${drawerTherapist._id}/appointments`)
        .then(res => {
          if (res.success && res.data) setDrawerAppointments(res.data);
        })
        .catch(console.error)
        .finally(() => setLoadingDrawerAppts(false));
    }
  }, [drawerTherapist, drawerTab]);

  // Fetch Therapists
  const fetchTherapists = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.append('search', searchQuery);
      if (specialtyFilter !== 'All') queryParams.append('specialization', specialtyFilter);
      if (statusFilter !== 'All') queryParams.append('status', statusFilter);
      if (sortBy) queryParams.append('sort', sortBy);

      const res = await apiFetch(`/therapists?${queryParams.toString()}`);
      if (res.success && res.data) {
        setTherapists(res.data);
        if (res.stats) {
          setStats(res.stats);
        }
      }
    } catch (err) {
      console.error('Error fetching therapists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTherapists();
  }, [searchQuery, specialtyFilter, statusFilter, sortBy]);

  // Handle outside click for menus
  useEffect(() => {
    const handleDocumentClick = () => setActiveMenuId(null);
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  // Save / Update Therapist via Wizard
  const handleSaveTherapist = async (payload, idToUpdate) => {
    if (idToUpdate) {
      await apiFetch(`/therapists/${idToUpdate}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      await apiFetch('/therapists', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    fetchTherapists();
  };

  // Toggle Therapist Status
  const handleToggleStatus = async (therapistId, newStatus) => {
    try {
      await apiFetch(`/therapists/${therapistId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ therapistStatus: newStatus })
      });
      fetchTherapists();
      if (drawerTherapist && drawerTherapist._id === therapistId) {
        setDrawerTherapist(prev => ({ ...prev, therapistStatus: newStatus }));
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Specialty pill style
  const getSpecialtyBadgeStyle = (specialty) => {
    const s = (specialty || '').toLowerCase();
    if (s.includes('ortho')) return { bg: '#EFF6FF', color: '#2563EB' }; // Blue
    if (s.includes('neuro')) return { bg: '#F5F3FF', color: '#7C3AED' }; // Purple
    if (s.includes('mental')) return { bg: '#FFF1F2', color: '#E11D48' }; // Pink
    if (s.includes('speech')) return { bg: '#F0FDF4', color: '#16A34A' }; // Green
    if (s.includes('pedia')) return { bg: '#FFF7ED', color: '#EA580C' }; // Orange
    if (s.includes('sport')) return { bg: '#F0FDFA', color: '#0D9488' }; // Teal
    if (s.includes('rehab')) return { bg: '#FAF5FF', color: '#9333EA' }; // Lavender
    return { bg: '#F1F5F9', color: '#475569' };
  };

  // Pagination calculation
  const totalPages = Math.ceil(therapists.length / itemsPerPage) || 1;
  const paginatedTherapists = therapists.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // If Full Subpages View is active (Screens 4 to 9)
  if (fullViewTherapistId) {
    return (
      <>
        <TherapistSubpagesView
          therapistId={fullViewTherapistId}
          initialTab={fullViewInitialTab}
          onBack={() => {
            setFullViewTherapistId(null);
            fetchTherapists();
          }}
          onOpenEditWizard={(th) => {
            setTherapistToEdit(th);
            setShowWizard(true);
          }}
          apiFetch={apiFetch}
        />
        {showWizard && (
          <TherapistWizardModal
            isOpen={showWizard}
            onClose={() => setShowWizard(false)}
            therapistToEdit={therapistToEdit}
            onSave={async (payload, idToUpdate) => {
              await handleSaveTherapist(payload, idToUpdate);
              setShowWizard(false);
            }}
          />
        )}
      </>
    );
  }

  const activePercent = stats.total ? Math.round((stats.active / stats.total) * 100) : 83;
  const leavePercent = stats.total ? Math.round((stats.onLeave / stats.total) * 100) : 8;
  const inactivePercent = stats.total ? Math.round((stats.inactive / stats.total) * 100) : 8;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', width: '100%', color: '#0F172A' }}>
      
      {/* 1. HEADER BAR */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Therapists
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.92rem' }}>
            Manage therapists at your branch. Add, edit and view their schedules, fees and availability.
          </p>
        </div>

        <button
          onClick={() => {
            setTherapistToEdit(null);
            setShowWizard(true);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#0D9488',
            color: '#FFFFFF',
            padding: '10px 22px',
            borderRadius: '10px',
            border: 'none',
            fontWeight: '700',
            fontSize: '0.88rem',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)',
            transition: 'all 0.15s ease'
          }}
        >
          <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>+</span>
          <span>Add Therapist</span>
        </button>
      </div>

      {/* 2. SUBVIEW NAVIGATION TABS */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '0' }}>
        {[
          { id: 'all', label: 'All Therapists', count: stats.total },
          { id: 'availability', label: 'Availability', count: stats.active },
          { id: 'leave', label: 'Leave Requests', count: stats.onLeave }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubView(tab.id)}
            style={{
              padding: '10px 18px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeSubView === tab.id ? '3px solid #0D9488' : '3px solid transparent',
              color: activeSubView === tab.id ? '#0D9488' : '#64748B',
              fontWeight: activeSubView === tab.id ? '800' : '600',
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.15s ease'
            }}
          >
            <span>{tab.label}</span>
            <span style={{
              background: activeSubView === tab.id ? '#E6F4F2' : '#F1F5F9',
              color: activeSubView === tab.id ? '#0F766E' : '#64748B',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '0.74rem',
              fontWeight: '700'
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* 3. VIEW: ALL THERAPISTS TABLE (Screen 1) */}
      {activeSubView === 'all' && (
        <>
          {/* 4 STAT CARDS WITH PERCENTAGES */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Total Therapists */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB', fontSize: '1.4rem' }}>
            👥
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{stats.total}</div>
            <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#64748B', marginTop: '4px' }}>Total Therapists</div>
          </div>
        </div>

        {/* Active */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#16A34A' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{stats.active}</div>
              <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#64748B', marginTop: '4px' }}>Active</div>
            </div>
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#16A34A', background: '#F0FDF4', padding: '4px 8px', borderRadius: '8px' }}>
            {activePercent}%
          </span>
        </div>

        {/* On Leave */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706', fontSize: '1.3rem' }}>
              🕒
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{stats.onLeave}</div>
              <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#64748B', marginTop: '4px' }}>On Leave</div>
            </div>
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#D97706', background: '#FFFBEB', padding: '4px 8px', borderRadius: '8px' }}>
            {leavePercent}%
          </span>
        </div>

        {/* Inactive */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626', fontSize: '1.2rem' }}>
              🚫
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{stats.inactive}</div>
              <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#64748B', marginTop: '4px' }}>Inactive</div>
            </div>
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#DC2626', background: '#FEF2F2', padding: '4px 8px', borderRadius: '8px' }}>
            {inactivePercent}%
          </span>
        </div>

      </div>

      {/* 3. SEARCH & FILTER CONTROLS BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '320px' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, phone or specialty..."
              style={{
                width: '100%',
                paddingLeft: '40px',
                paddingRight: '14px',
                height: '42px',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                fontSize: '0.88rem',
                color: '#0F172A',
                background: '#FFFFFF',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Specialties Dropdown */}
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            style={{ padding: '0 14px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '42px', cursor: 'pointer' }}
          >
            <option value="All">All Specialties</option>
            <option value="Orthopedic">Orthopedic</option>
            <option value="Neurological">Neurological</option>
            <option value="Mental Health">Mental Health</option>
            <option value="Speech Therapy">Speech Therapy</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Sports Therapy">Sports Therapy</option>
            <option value="Rehabilitation">Rehabilitation</option>
          </select>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '0 14px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '42px', cursor: 'pointer' }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Filter Reset */}
          <button
            onClick={() => {
              setSearchQuery('');
              setSpecialtyFilter('All');
              setStatusFilter('All');
              setSortBy('Name (A-Z)');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0 16px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#475569',
              fontWeight: '600',
              fontSize: '0.85rem',
              height: '42px',
              cursor: 'pointer'
            }}
          >
            <span>☡ Filters</span>
          </button>
        </div>

        {/* Sort by Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: '600' }}>Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '0 14px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '42px', cursor: 'pointer' }}
          >
            <option value="Name (A-Z)">Name (A-Z)</option>
            <option value="Name (Z-A)">Name (Z-A)</option>
            <option value="Fee (Low to High)">Fee (Low to High)</option>
            <option value="Fee (High to Low)">Fee (High to Low)</option>
          </select>
        </div>
      </div>

      {/* 4. MAIN THERAPISTS TABLE */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem' }}>
                <th style={{ padding: '14px 16px', width: '40px' }}>#</th>
                <th style={{ padding: '14px 16px' }}>Therapist</th>
                <th style={{ padding: '14px 16px' }}>Specialty</th>
                <th style={{ padding: '14px 16px' }}>Session Fee</th>
                <th style={{ padding: '14px 16px' }}>Working Hours</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTherapists.map((t, idx) => {
                const specStyle = getSpecialtyBadgeStyle(t.specialization);
                const st = t.therapistStatus || t.status || 'Active';
                const rowNum = (currentPage - 1) * itemsPerPage + idx + 1;

                return (
                  <tr
                    key={t._id}
                    onClick={() => setDrawerTherapist(t)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
                  >
                    {/* Index */}
                    <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>
                      {rowNum}
                    </td>

                    {/* Therapist Profile */}
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={t.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                          alt={t.name}
                          style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.88rem' }}>{t.name}</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{t.designation || 'Physiotherapist'}</div>
                        </div>
                      </div>
                    </td>

                    {/* Specialty */}
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.76rem',
                          fontWeight: '700',
                          background: specStyle.bg,
                          color: specStyle.color
                        }}
                      >
                        {t.specialization || 'General'}
                      </span>
                    </td>

                    {/* Session Fee */}
                    <td style={{ padding: '14px 16px', fontWeight: '800', color: '#0F172A' }}>
                      ₹{t.appointmentFee || 1000}
                    </td>

                    {/* Working Hours */}
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.8rem' }}>
                          {t.workingHours || '9:00 AM – 5:00 PM'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {t.workingDays || 'Mon – Sat'}
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.76rem',
                          fontWeight: '700',
                          background: st === 'Active' ? '#DCFCE7' : st === 'On Leave' ? '#FEF3C7' : '#FEE2E2',
                          color: st === 'Active' ? '#15803D' : st === 'On Leave' ? '#D97706' : '#DC2626'
                        }}
                      >
                        <span style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: st === 'Active' ? '#16A34A' : st === 'On Leave' ? '#F59E0B' : '#EF4444'
                        }} />
                        <span>{st}</span>
                      </span>
                    </td>

                    {/* Action (Three-Dot Menu) */}
                    <td style={{ padding: '14px 16px', textAlign: 'center', position: 'relative' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === t._id ? null : t._id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#64748B',
                          cursor: 'pointer',
                          fontSize: '1.1rem',
                          padding: '4px 8px',
                          borderRadius: '6px'
                        }}
                      >
                        ⋮
                      </button>

                      {/* Dropdown Menu */}
                      {activeMenuId === t._id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            position: 'absolute',
                            right: '16px',
                            top: '36px',
                            background: '#FFFFFF',
                            borderRadius: '10px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                            border: '1px solid #E2E8F0',
                            width: '180px',
                            zIndex: 100,
                            overflow: 'hidden',
                            textAlign: 'left'
                          }}
                        >
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFullViewTherapistId(t._id);
                              setFullViewInitialTab('overview');
                            }}
                            style={menuItemStyle}
                          >
                            👤 View Profile
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setTherapistToEdit(t);
                              setShowWizard(true);
                            }}
                            style={menuItemStyle}
                          >
                            ✏️ Edit Therapist
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFullViewTherapistId(t._id);
                              setFullViewInitialTab('schedule');
                            }}
                            style={menuItemStyle}
                          >
                            🕒 View Schedule
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFullViewTherapistId(t._id);
                              setFullViewInitialTab('appointments');
                            }}
                            style={menuItemStyle}
                          >
                            📅 View Appointments
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFullViewTherapistId(t._id);
                              setFullViewInitialTab('services');
                            }}
                            style={menuItemStyle}
                          >
                            🩺 Manage Services
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFullViewTherapistId(t._id);
                              setFullViewInitialTab('leave');
                            }}
                            style={menuItemStyle}
                          >
                            🏖️ Manage Availability
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              setFeeModalTherapist(t);
                            }}
                            style={menuItemStyle}
                          >
                            💵 Change Session Fee
                          </button>
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              handleToggleStatus(t._id, st === 'Active' ? 'Inactive' : 'Active');
                            }}
                            style={{ ...menuItemStyle, color: st === 'Active' ? '#DC2626' : '#16A34A' }}
                          >
                            {st === 'Active' ? '🚫 Deactivate' : '✓ Activate'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ padding: '14px 20px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B' }}>
          <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, therapists.length)} to {Math.min(currentPage * itemsPerPage, therapists.length)} of {therapists.length} therapists</span>
          
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  background: currentPage === i + 1 ? '#0D9488' : '#FFFFFF',
                  color: currentPage === i + 1 ? '#FFFFFF' : '#334155',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              ›
            </button>
          </div>
        </div>
      </div>
        </>
      )}

      {/* 4. VIEW: THERAPIST AVAILABILITY & SHIFTS */}
      {activeSubView === 'availability' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>
                Therapist Availability & Shift Hours
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#64748B' }}>
                Weekly working hours and shift status for therapists at {user?.branch?.name || 'Varanasi Branch'}.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <select
                value={specialtyFilter}
                onChange={e => setSpecialtyFilter(e.target.value)}
                style={{ padding: '8px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.84rem', background: '#FFFFFF' }}
              >
                <option value="All">All Specialties</option>
                <option value="Orthopedic">Orthopedic</option>
                <option value="Neurological">Neurological</option>
                <option value="Mental Health">Mental Health</option>
                <option value="Speech Therapy">Speech Therapy</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Sports Therapy">Sports Therapy</option>
                <option value="Rehabilitation">Rehabilitation</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
            {therapists.map(t => {
              const specStyle = getSpecialtyBadgeStyle(t.specialization);
              const st = t.therapistStatus || t.status || 'Active';
              const mondaySchedule = (t.weeklySchedule || []).find(d => d.day === 'Monday') || { isWorking: true, startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM' };

              return (
                <div
                  key={t._id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #F1F5F9',
                    padding: '20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={t.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                        alt={t.name}
                        style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.92rem' }}>{t.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{t.designation || 'Physiotherapist'}</div>
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '0.74rem',
                      fontWeight: '700',
                      background: st === 'Active' ? '#DCFCE7' : st === 'On Leave' ? '#FEF3C7' : '#FEE2E2',
                      color: st === 'Active' ? '#15803D' : st === 'On Leave' ? '#D97706' : '#DC2626'
                    }}>
                      ● {st}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '0.74rem',
                      fontWeight: '700',
                      background: specStyle.bg,
                      color: specStyle.color
                    }}>
                      {t.specialization || 'Orthopedic'}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      ₹{t.appointmentFee || 1000} • {t.sessionDuration || 60} min
                    </span>
                  </div>

                  <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '12px', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Standard Hours:</span>
                      <span style={{ fontWeight: '700', color: '#0F172A' }}>{t.workingHours || '9:00 AM – 5:00 PM'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Working Days:</span>
                      <span style={{ fontWeight: '700', color: '#0F172A' }}>{t.workingDays || 'Mon – Sat'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Standard Break:</span>
                      <span style={{ color: '#475569' }}>{mondaySchedule.breakTime || '1:00 PM – 2:00 PM'}</span>
                    </div>
                  </div>

                  {/* Weekly Days Badges */}
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'space-between' }}>
                    {(t.weeklySchedule || [
                      { day: 'Mon', isWorking: true },
                      { day: 'Tue', isWorking: true },
                      { day: 'Wed', isWorking: true },
                      { day: 'Thu', isWorking: true },
                      { day: 'Fri', isWorking: true },
                      { day: 'Sat', isWorking: true },
                      { day: 'Sun', isWorking: false }
                    ]).map((dayObj, i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          textAlign: 'center',
                          padding: '4px 0',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          background: dayObj.isWorking ? '#F0FDFA' : '#F1F5F9',
                          color: dayObj.isWorking ? '#0F766E' : '#94A3B8'
                        }}
                      >
                        {dayObj.day.slice(0, 3)}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button
                      onClick={() => {
                        setScheduleModalTherapist(t);
                        setEditingDaySchedule(mondaySchedule);
                      }}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#334155',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      ✏️ Edit Hours
                    </button>
                    <button
                      onClick={() => {
                        setFullViewTherapistId(t._id);
                        setFullViewInitialTab('schedule');
                      }}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#0D9488',
                        color: '#FFFFFF',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      Full Schedule →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. VIEW: BRANCH LEAVE REQUESTS */}
      {activeSubView === 'leave' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>
                Therapist Leave Requests & Time Off
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#64748B' }}>
                Leaves automatically block appointment slots so receptionists cannot double-book unavailable therapists.
              </p>
            </div>
            <button
              onClick={() => {
                if (therapists.length > 0) setLeaveModalTherapist(therapists[0]);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#0D9488',
                color: '#FFFFFF',
                padding: '9px 18px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              + Add Leave Request
            </button>
          </div>

          {/* Table of all therapist leaves */}
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem' }}>
                    <th style={{ padding: '12px 16px', width: '40px' }}>#</th>
                    <th style={{ padding: '12px 16px' }}>Therapist</th>
                    <th style={{ padding: '12px 16px' }}>Leave Period</th>
                    <th style={{ padding: '12px 16px' }}>Type</th>
                    <th style={{ padding: '12px 16px' }}>Reason</th>
                    <th style={{ padding: '12px 16px' }}>Status</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {therapists.flatMap(t =>
                    (t.leaves || []).map(l => ({ ...l, therapist: t }))
                  ).length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                        No leave records found for branch therapists.
                      </td>
                    </tr>
                  ) : (
                    therapists.flatMap(t =>
                      (t.leaves || []).map(l => ({ ...l, therapist: t }))
                    ).map((item, idx) => (
                      <tr key={item._id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>{idx + 1}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={item.therapist.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                              alt={item.therapist.name}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.86rem' }}>{item.therapist.name}</div>
                              <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{item.therapist.specialization}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>
                          {new Date(item.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {' – '}
                          {new Date(item.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '14px 16px', color: '#475569' }}>{item.leaveType || 'Personal'}</td>
                        <td style={{ padding: '14px 16px', color: '#64748B' }}>{item.reason || '—'}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            background: item.status === 'On Leave' ? '#FEE2E2' : item.status === 'Pending' ? '#FEF3C7' : '#DCFCE7',
                            color: item.status === 'On Leave' ? '#DC2626' : item.status === 'Pending' ? '#D97706' : '#15803D'
                          }}>
                            ● {item.status}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            {item.status === 'Pending' && (
                              <button
                                onClick={async () => {
                                  await apiFetch(`/therapists/${item.therapist._id}/leaves/${item._id}/status`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ status: 'Approved' })
                                  });
                                  fetchTherapists();
                                }}
                                style={{ background: 'none', border: 'none', color: '#16A34A', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}
                              >
                                Approve
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setFullViewTherapistId(item.therapist._id);
                                setFullViewInitialTab('leave');
                              }}
                              style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}
                            >
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. SLIDE-OUT PROFILE DRAWER (Screen 1 & 4 right-hand drawer) */}
      {drawerTherapist && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(2px)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end'
          }}
          onClick={() => setDrawerTherapist(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '440px',
              maxWidth: '92vw',
              height: '100%',
              background: '#FFFFFF',
              boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
              animation: 'slideInRight 0.2s ease-out'
            }}
          >
            {/* Drawer Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Therapist Details</h3>
              <button
                id="drawer-close-btn"
                onClick={() => setDrawerTherapist(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Drawer Body */}
            <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
              
              {/* Profile Card */}
              <div style={{ textAlign: 'center', padding: '18px', background: '#F8FAFC', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
                <img
                  src={drawerTherapist.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                  alt={drawerTherapist.name}
                  style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 10px auto', border: '3px solid #0D9488' }}
                />
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>
                  {drawerTherapist.name}
                </h3>
                <div style={{ fontSize: '0.84rem', color: '#64748B', marginBottom: '8px' }}>
                  {drawerTherapist.designation || 'Physiotherapist'}
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    background: (drawerTherapist.therapistStatus || drawerTherapist.status) === 'Active' ? '#DCFCE7' : '#FEF3C7',
                    color: (drawerTherapist.therapistStatus || drawerTherapist.status) === 'Active' ? '#15803D' : '#D97706',
                    fontSize: '0.78rem',
                    fontWeight: '700'
                  }}
                >
                  ● {drawerTherapist.therapistStatus || drawerTherapist.status || 'Active'}
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '12px', fontSize: '0.8rem', color: '#475569' }}>
                  <div>✉️ {drawerTherapist.email}</div>
                  <div>📞 {drawerTherapist.phone || '+91 98765 43210'}</div>
                  <div>📍 Varanasi Branch</div>
                </div>
              </div>

              {/* Drawer Tabs */}
              <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid #E2E8F0' }}>
                {['Overview', 'Schedule', 'Appointments', 'More'].map(tab => (
                  <button
                    key={tab}
                    id={`drawer-tab-${tab.toLowerCase()}`}
                    onClick={() => setDrawerTab(tab.toLowerCase())}
                    style={{
                      padding: '8px 14px',
                      background: 'none',
                      border: 'none',
                      color: drawerTab === tab.toLowerCase() ? '#0D9488' : '#64748B',
                      fontWeight: drawerTab === tab.toLowerCase() ? '800' : '600',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      borderBottom: drawerTab === tab.toLowerCase() ? '2px solid #0D9488' : 'none'
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Drawer Tab Content */}
              {drawerTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Basic Information */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Basic Information</h4>
                      <button
                        onClick={() => {
                          setTherapistToEdit(drawerTherapist);
                          setShowWizard(true);
                        }}
                        style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                      >
                        Edit
                      </button>
                    </div>

                    <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Full Name</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.name}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Specialization</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.specialization || 'Orthopedic'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Qualification</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.qualification || 'MPT (Orthopedic), BPT'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Experience</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.experience || '5 Years'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Session Fee</span>
                        <span style={{ fontWeight: '800', color: '#0F766E' }}>₹{drawerTherapist.appointmentFee || 1000}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Session Duration</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.sessionDuration || 60} minutes</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Working Hours</span>
                        <span style={{ fontWeight: '700' }}>{drawerTherapist.workingHours || '9:00 AM – 5:00 PM'}</span>
                      </div>
                    </div>
                  </div>

                  {/* About */}
                  <div>
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>About</h4>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: 1.5, background: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                      {drawerTherapist.aboutMe || 'Specializes in orthopedic rehabilitation, sports injuries and post-surgical recovery. Focused on patient-centric care and functional movement therapy.'}
                    </p>
                  </div>

                  {/* Services Offered */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Services Offered</h4>
                      <button
                        onClick={() => {
                          setFullViewTherapistId(drawerTherapist._id);
                          setFullViewInitialTab('services');
                          setDrawerTherapist(null);
                        }}
                        style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                      >
                        Edit
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {(drawerTherapist.servicesOffered || [
                        { name: 'Physiotherapy Session' },
                        { name: 'Post-Surgical Rehab' },
                        { name: 'Sports Injury Rehab' },
                        { name: 'Mobility Training' }
                      ]).map((s, idx) => (
                        <span key={idx} style={{ padding: '6px 12px', borderRadius: '8px', background: '#EFF6FF', color: '#2563EB', fontSize: '0.78rem', fontWeight: '700' }}>
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Drawer Tab Content: Schedule */}
              {drawerTab === 'schedule' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Weekly Schedule</h4>
                    <button
                      onClick={() => {
                        setFullViewTherapistId(drawerTherapist._id);
                        setFullViewInitialTab('schedule');
                        setDrawerTherapist(null);
                      }}
                      style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Open Full Tab →
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(drawerTherapist.weeklySchedule || [
                      { day: 'Monday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', isWorking: true },
                      { day: 'Tuesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', isWorking: true },
                      { day: 'Wednesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', isWorking: true },
                      { day: 'Thursday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', isWorking: true },
                      { day: 'Friday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', isWorking: true },
                      { day: 'Saturday', startTime: '9:00 AM', endTime: '1:00 PM', breakTime: '-', isWorking: true },
                      { day: 'Sunday', startTime: '-', endTime: '-', breakTime: '-', isWorking: false }
                    ]).map((row, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.82rem', border: '1px solid #F1F5F9' }}>
                        <span style={{ fontWeight: '700', color: '#0F172A', width: '85px' }}>{row.day}</span>
                        <span style={{ color: row.isWorking ? '#334155' : '#94A3B8' }}>{row.isWorking ? `${row.startTime} – ${row.endTime}` : 'Day Off'}</span>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '10px',
                          fontSize: '0.72rem',
                          fontWeight: '700',
                          background: row.isWorking ? '#DCFCE7' : '#F1F5F9',
                          color: row.isWorking ? '#15803D' : '#64748B'
                        }}>
                          ● {row.isWorking ? 'Active' : 'Off'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Drawer Tab Content: Appointments */}
              {drawerTab === 'appointments' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Therapist Bookings</h4>
                    <button
                      onClick={() => {
                        setFullViewTherapistId(drawerTherapist._id);
                        setFullViewInitialTab('appointments');
                        setDrawerTherapist(null);
                      }}
                      style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Open Full Tab →
                    </button>
                  </div>
                  {loadingDrawerAppts ? (
                    <div style={{ textAlign: 'center', padding: '24px', color: '#64748B', fontSize: '0.85rem' }}>Loading appointments...</div>
                  ) : drawerAppointments.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px 12px', background: '#F8FAFC', borderRadius: '10px', color: '#64748B', fontSize: '0.84rem' }}>
                      📅 No bookings recorded for this therapist yet.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '340px', overflowY: 'auto' }}>
                      {drawerAppointments.slice(0, 6).map((appt, i) => (
                        <div key={appt._id || i} style={{ padding: '10px 14px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #F1F5F9', fontSize: '0.82rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span style={{ fontWeight: '700', color: '#0F172A' }}>{appt.patient?.name || 'Patient'}</span>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '10px',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              background: appt.status === 'Completed' ? '#DCFCE7' : appt.status === 'Checked In' ? '#DBEAFE' : '#FEF3C7',
                              color: appt.status === 'Completed' ? '#15803D' : appt.status === 'Checked In' ? '#1E40AF' : '#D97706'
                            }}>
                              ● {appt.status}
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B', fontSize: '0.76rem' }}>
                            <span>{appt.service || 'Physiotherapy'}</span>
                            <span>{appt.startTime || '10:00 AM'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Drawer Tab Content: More */}
              {drawerTab === 'more' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Leaves Summary */}
                  <div>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Upcoming Leaves</h4>
                    {(drawerTherapist.leaves || []).length === 0 ? (
                      <div style={{ padding: '10px 14px', background: '#F8FAFC', borderRadius: '8px', fontSize: '0.8rem', color: '#64748B' }}>
                        No upcoming leaves scheduled.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {drawerTherapist.leaves.map((l, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#F8FAFC', borderRadius: '8px', fontSize: '0.8rem' }}>
                            <span>{new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}</span>
                            <span style={{ padding: '2px 8px', borderRadius: '8px', fontSize: '0.72rem', fontWeight: '700', background: '#FEF3C7', color: '#D97706' }}>
                              {l.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Admin Actions */}
                  <div>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>Administrative Controls</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <button
                        onClick={() => setFeeModalTherapist(drawerTherapist)}
                        style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        💵 Change Session Fee
                      </button>
                      <button
                        onClick={() => {
                          const currentSt = drawerTherapist.therapistStatus || drawerTherapist.status || 'Active';
                          handleToggleStatus(drawerTherapist._id, currentSt === 'Active' ? 'Inactive' : 'Active');
                        }}
                        style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: (drawerTherapist.therapistStatus || drawerTherapist.status) === 'Active' ? '#DC2626' : '#16A34A', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        {(drawerTherapist.therapistStatus || drawerTherapist.status) === 'Active' ? '🚫 Deactivate Account' : '✓ Activate Account'}
                      </button>
                      <button
                        onClick={() => {
                          setFullViewTherapistId(drawerTherapist._id);
                          setFullViewInitialTab('activity');
                          setDrawerTherapist(null);
                        }}
                        style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#0D9488', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        📜 View Full Activity Ledger →
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Drawer Footer Actions */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  setFullViewTherapistId(drawerTherapist._id);
                  setFullViewInitialTab('schedule');
                  setDrawerTherapist(null);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                📅 View Schedule
              </button>
              <button
                onClick={() => {
                  setTherapistToEdit(drawerTherapist);
                  setShowWizard(true);
                  setDrawerTherapist(null);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                Edit Therapist
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 6. WIZARD MODAL (Add / Edit Therapist) */}
      {showWizard && (
        <TherapistWizardModal
          isOpen={showWizard}
          onClose={() => setShowWizard(false)}
          therapistToEdit={therapistToEdit}
          onSave={handleSaveTherapist}
        />
      )}

      {/* 7. QUICK FEE CONFIGURATION MODAL */}
      {feeModalTherapist && (
        <QuickEditFeeModal
          therapist={feeModalTherapist}
          onClose={() => setFeeModalTherapist(null)}
          onSave={async (feeData) => {
            await apiFetch(`/therapists/${feeModalTherapist._id}`, {
              method: 'PUT',
              body: JSON.stringify(feeData)
            });
            fetchTherapists();
          }}
        />
      )}

    </div>
  );
}

const menuItemStyle = {
  width: '100%',
  padding: '10px 14px',
  background: 'none',
  border: 'none',
  fontSize: '0.82rem',
  color: '#334155',
  fontWeight: '600',
  textAlign: 'left',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
};
