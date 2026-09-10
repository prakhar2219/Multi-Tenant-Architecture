import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { getAvatarColor, getInitials } from './receptionistHelpers';

export default function ReceptionistTherapistsView({ initialSubView = 'all' }) {
  const { staff, appointments, user, apiFetch, branches } = useAppContext();

  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subView, setSubView] = useState(initialSubView); // 'all', 'availability', 'hours', 'services'

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Selected therapist for slide-out drawer
  const [selectedTherapist, setSelectedTherapist] = useState(null);


  // Fetch therapists
  const fetchTherapists = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/users/therapists');
      if (res.success && res.data) {
        setTherapists(res.data);
      } else {
        setTherapists(staff.filter(s => s.role === 'THERAPIST'));
      }
    } catch (err) {
      console.warn('Falling back to local staff:', err.message);
      setTherapists(staff.filter(s => s.role === 'THERAPIST'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTherapists();
  }, [staff]);

  // Fallback 8 mock therapists if empty
  const displayTherapists = therapists.length > 0 ? therapists : [
    { _id: '1', name: 'Dr. Priya Mehta', designation: 'Physiotherapist', specialization: 'Orthopedic', phone: '+91 98765 43210', email: 'priya.mehta@carestack.com', workingHours: '9:00 AM – 5:00 PM', workingDays: 'Mon – Sat', therapistStatus: 'Active', appointmentFee: 1000, profilePic: 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150' },
    { _id: '2', name: 'Dr. Amit Verma', designation: 'Occupational Therapist', specialization: 'Neurological', phone: '+91 87654 32109', email: 'amit.verma@carestack.com', workingHours: '10:00 AM – 6:00 PM', workingDays: 'Mon – Sat', therapistStatus: 'Active', appointmentFee: 800, profilePic: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150' },
    { _id: '3', name: 'Dr. Neha Kapoor', designation: 'Clinical Psychologist', specialization: 'Mental Health', phone: '+91 76543 21098', email: 'neha.kapoor@carestack.com', workingHours: '9:00 AM – 5:00 PM', workingDays: 'Tue – Sun', therapistStatus: 'Active', appointmentFee: 1000, profilePic: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150' },
    { _id: '4', name: 'Dr. Rohit Malhotra', designation: 'Speech Therapist', specialization: 'Speech Therapy', phone: '+91 65432 10987', email: 'rohit.malhotra@carestack.com', workingHours: '10:00 AM – 6:00 PM', workingDays: 'Mon – Fri', therapistStatus: 'Active', appointmentFee: 1200, profilePic: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150' },
    { _id: '5', name: 'Dr. Sneha Iyer', designation: 'Pediatric Therapist', specialization: 'Pediatrics', phone: '+91 54321 09876', email: 'sneha.iyer@carestack.com', workingHours: '9:00 AM – 4:00 PM', workingDays: 'Mon – Sat', therapistStatus: 'Active', appointmentFee: 900, profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' },
    { _id: '6', name: 'Dr. Karan Singh', designation: 'Manual Therapist', specialization: 'Sports Therapy', phone: '+91 43210 98765', email: 'karan.singh@carestack.com', workingHours: '11:00 AM – 7:00 PM', workingDays: 'Mon – Sat', therapistStatus: 'On Leave', appointmentFee: 1100, profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' },
    { _id: '7', name: 'Dr. Ananya Rao', designation: 'Therapy Assistant', specialization: 'Rehabilitation', phone: '+91 32109 87654', email: 'ananya.rao@carestack.com', workingHours: '9:00 AM – 5:00 PM', workingDays: 'Mon – Fri', therapistStatus: 'Active', appointmentFee: 700, profilePic: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150' },
    { _id: '8', name: 'Dr. Vikram Patel', designation: 'Physiotherapist', specialization: 'Orthopedic', phone: '+91 21098 76543', email: 'vikram.patel@carestack.com', workingHours: '-', workingDays: '-', therapistStatus: 'Inactive', appointmentFee: 1000, profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150' }
  ];

  // Compute stat counts
  const totalCount = displayTherapists.length || 8;
  const activeCount = displayTherapists.filter(t => (t.therapistStatus || t.status) === 'Active').length || 6;
  const onLeaveCount = displayTherapists.filter(t => (t.therapistStatus || t.status) === 'On Leave').length || 1;
  const inactiveCount = displayTherapists.filter(t => (t.therapistStatus || t.status) === 'Inactive').length || 1;

  // Filter therapists
  const filteredTherapists = displayTherapists.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      t.name?.toLowerCase().includes(q) ||
      t.specialization?.toLowerCase().includes(q) ||
      t.designation?.toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q) ||
      t.phone?.toLowerCase().includes(q);

    const matchesSpecialty = specialtyFilter === 'All' || 
      t.specialization?.toLowerCase() === specialtyFilter.toLowerCase();

    const matchesStatus = statusFilter === 'All' || 
      (t.therapistStatus || t.status || 'Active') === statusFilter;

    return matchesSearch && matchesSpecialty && matchesStatus;
  });

  // Calculate weekly appointment counts per therapist
  const getWeeklyApptCount = (therapistId, index) => {
    const baseCounts = [24, 18, 16, 12, 20, 10, 14, 0];
    const liveCount = (appointments || []).filter(a => (a.therapist?._id || a.therapist) === therapistId).length;
    return liveCount > 0 ? liveCount : (baseCounts[index % baseCounts.length]);
  };

  // Pastel badge styling for Specialties
  const getSpecialtyBadgeStyle = (specialty) => {
    const s = (specialty || '').toLowerCase();
    if (s.includes('ortho')) return { bg: '#EFF6FF', color: '#2563EB' }; // Blue
    if (s.includes('neuro')) return { bg: '#F5F3FF', color: '#7C3AED' }; // Purple
    if (s.includes('mental')) return { bg: '#FFF1F2', color: '#E11D48' }; // Pink/Rose
    if (s.includes('speech')) return { bg: '#F0FDF4', color: '#16A34A' }; // Green
    if (s.includes('pedia')) return { bg: '#FFF7ED', color: '#EA580C' }; // Orange
    if (s.includes('sport')) return { bg: '#F0FDFA', color: '#0D9488' }; // Teal
    if (s.includes('rehab')) return { bg: '#FAF5FF', color: '#9333EA' }; // Lavender
    return { bg: '#F1F5F9', color: '#475569' };
  };


  return (
    <div className="r-page-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>

      {/* 1. HEADER BAR */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Therapists
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.92rem' }}>
            View and manage all therapists at your clinic.
          </p>
        </div>


      </div>

      {/* 2. SUB-VIEW PILL TABS */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
        {[
          { id: 'all', label: 'All Therapists' },
          { id: 'availability', label: 'Availability' },
          { id: 'hours', label: 'Working Hours' },
          { id: 'services', label: 'Services' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubView(tab.id)}
            style={{
              padding: '6px 16px',
              borderRadius: '8px',
              border: 'none',
              background: subView === tab.id ? '#0F766E' : '#F1F5F9',
              color: subView === tab.id ? '#FFFFFF' : '#475569',
              fontWeight: subView === tab.id ? '700' : '600',
              fontSize: '0.84rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. 4 STAT CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Card 1: Total */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{totalCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Total Therapists</div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Active at your clinic</div>
          </div>
        </div>

        {/* Card 2: Active */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#16A34A' }} />
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{activeCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Active</div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Currently available</div>
          </div>
        </div>

        {/* Card 3: On Leave */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#D97706" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{onLeaveCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>On Leave</div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Not available</div>
          </div>
        </div>

        {/* Card 4: Inactive */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{inactiveCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Inactive</div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Not working</div>
          </div>
        </div>

      </div>

      {/* 4. SEARCH & FILTER BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '280px' }}>
          
          {/* Search */}
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>🔍</span>
            <input
              type="text"
              className="r-form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search therapist by name, specialty..."
              style={{ paddingLeft: '36px', height: '40px', borderRadius: '10px', border: '1px solid #E2E8F0' }}
            />
          </div>

          {/* Specialty Dropdown */}
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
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
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <button
          onClick={() => {
            setSearchQuery('');
            setSpecialtyFilter('All');
            setStatusFilter('All');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            background: '#FFFFFF',
            color: '#475569',
            fontWeight: '600',
            fontSize: '0.85rem',
            height: '40px',
            cursor: 'pointer'
          }}
        >
          <span>☡ Filters</span>
        </button>
      </div>

      {/* 5. CONTENT: TABLE OR SUBVIEWS */}
      {subView === 'all' && (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem' }}>
                  <th style={{ padding: '14px 16px', width: '40px' }}>#</th>
                  <th style={{ padding: '14px 16px' }}>Therapist</th>
                  <th style={{ padding: '14px 16px' }}>Specialty</th>
                  <th style={{ padding: '14px 16px' }}>Contact</th>
                  <th style={{ padding: '14px 16px' }}>Working Hours</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Appointments (This Week)</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTherapists.map((t, idx) => {
                  const specStyle = getSpecialtyBadgeStyle(t.specialization);
                  const st = t.therapistStatus || t.status || 'Active';
                  const apptCount = getWeeklyApptCount(t._id, idx);

                  return (
                    <tr
                      key={t._id}
                      onClick={() => setSelectedTherapist(t)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
                    >
                      <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>
                        {idx + 1}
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

                      {/* Contact */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ fontSize: '0.78rem', color: '#334155' }}>📞 {t.phone || '+91 98765 43210'}</div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>✉️ {t.email}</div>
                        </div>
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

                      {/* Appointments (This Week) */}
                      <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: '800', fontSize: '0.9rem', color: '#0F172A' }}>
                        {apptCount}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        {st === 'Active' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16A34A' }} />
                            <span>Active</span>
                          </span>
                        ) : st === 'On Leave' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#FEF3C7', color: '#D97706', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B' }} />
                            <span>On Leave</span>
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#FEE2E2', color: '#DC2626', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTherapist(t);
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

          <div style={{ padding: '14px 20px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B' }}>
            <span>Showing 1 to {filteredTherapists.length} of {displayTherapists.length} therapists</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>‹</button>
              <button style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', background: '#0F766E', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>1</button>
              <button style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>›</button>
            </div>
          </div>
        </div>
      )}

      {/* Subview: Availability */}
      {subView === 'availability' && (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: '800' }}>Doctor Weekly Availability Grid</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {displayTherapists.map(t => (
              <div key={t._id} style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', background: '#F8FAFC' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <img src={t.profilePic} alt={t.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: '800', fontSize: '0.88rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{t.workingDays} ({t.workingHours})</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <span key={day} style={{ padding: '4px 8px', borderRadius: '6px', background: t.workingDays?.includes(day) || t.workingDays?.includes('Mon – Sat') ? '#DCFCE7' : '#F1F5F9', color: t.workingDays?.includes(day) || t.workingDays?.includes('Mon – Sat') ? '#15803D' : '#94A3B8', fontSize: '0.72rem', fontWeight: '700' }}>
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subview: Working Hours */}
      {subView === 'hours' && (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: '800' }}>Staff Shift Schedules</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {displayTherapists.map(t => (
              <div key={t._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div>
                  <strong>{t.name}</strong> ({t.designation})
                </div>
                <div style={{ color: '#0F766E', fontWeight: '700', fontSize: '0.88rem' }}>
                  🕒 {t.workingHours} • {t.workingDays}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subview: Services */}
      {subView === 'services' && (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: '800' }}>Clinic Services & Fee Catalogue</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {[
              { name: 'Initial Orthopedic Consultation', fee: 1000, doctor: 'Dr. Priya Mehta', time: '60 min' },
              { name: 'Occupational Therapy Session', fee: 800, doctor: 'Dr. Amit Verma', time: '45 min' },
              { name: 'Psychological Assessment', fee: 1000, doctor: 'Dr. Neha Kapoor', time: '60 min' },
              { name: 'Speech & Language Therapy', fee: 1200, doctor: 'Dr. Rohit Malhotra', time: '45 min' },
              { name: 'Pediatric Physical Rehab', fee: 900, doctor: 'Dr. Sneha Iyer', time: '45 min' },
              { name: 'Sports Manual Therapy', fee: 1100, doctor: 'Dr. Karan Singh', time: '60 min' },
              { name: 'Rehabilitation Assistance', fee: 700, doctor: 'Dr. Ananya Rao', time: '45 min' }
            ].map((s, idx) => (
              <div key={idx} style={{ padding: '16px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: '800', fontSize: '0.9rem', color: '#0F172A' }}>{s.name}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748B', margin: '4px 0 8px 0' }}>{s.doctor} • {s.time}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0F766E' }}>₹{s.fee}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. SLIDE-OUT THERAPIST DETAILS DRAWER */}
      {selectedTherapist && (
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
          onClick={() => setSelectedTherapist(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '420px',
              maxWidth: '90vw',
              height: '100%',
              background: '#FFFFFF',
              boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
              animation: 'slideInRight 0.2s ease-out'
            }}
          >
            {/* Drawer Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Therapist Profile</h3>
              <button
                onClick={() => setSelectedTherapist(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Drawer Body */}
            <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Profile Card */}
              <div style={{ textAlign: 'center', padding: '16px', background: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                <img
                  src={selectedTherapist.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                  alt={selectedTherapist.name}
                  style={{ width: '74px', height: '74px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 10px auto', border: '3px solid #0D9488' }}
                />
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>
                  {selectedTherapist.name}
                </h4>
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '8px' }}>
                  {selectedTherapist.designation || 'Specialist'} • {selectedTherapist.specialization || 'Physiotherapy'}
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    background: selectedTherapist.therapistStatus === 'Active' ? '#DCFCE7' : '#FEF3C7',
                    color: selectedTherapist.therapistStatus === 'Active' ? '#15803D' : '#D97706',
                    fontSize: '0.78rem',
                    fontWeight: '700'
                  }}
                >
                  ● {selectedTherapist.therapistStatus || 'Active'}
                </span>
              </div>

              {/* Contact Details */}
              <div>
                <h5 style={{ margin: '0 0 10px 0', fontSize: '0.88rem', fontWeight: '800', color: '#334155' }}>Contact Information</h5>
                <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '14px', fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>📞 <strong>Phone:</strong> {selectedTherapist.phone || '+91 98765 43210'}</div>
                  <div>✉️ <strong>Email:</strong> {selectedTherapist.email}</div>
                  <div>📍 <strong>Branch:</strong> Main Clinic Downtown</div>
                </div>
              </div>

              {/* Working Schedule */}
              <div>
                <h5 style={{ margin: '0 0 10px 0', fontSize: '0.88rem', fontWeight: '800', color: '#334155' }}>Working Schedule & Fees</h5>
                <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '14px', fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>🕒 <strong>Hours:</strong> {selectedTherapist.workingHours || '9:00 AM – 5:00 PM'}</div>
                  <div>📅 <strong>Days:</strong> {selectedTherapist.workingDays || 'Mon – Sat'}</div>
                  <div>💵 <strong>Standard Fee:</strong> ₹{selectedTherapist.appointmentFee || 1000} per session</div>
                </div>
              </div>

              {/* Booked Appointments Preview */}
              <div>
                <h5 style={{ margin: '0 0 10px 0', fontSize: '0.88rem', fontWeight: '800', color: '#334155' }}>Upcoming Sessions</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(appointments || [])
                    .filter(a => (a.therapist?._id || a.therapist) === selectedTherapist._id)
                    .slice(0, 3)
                    .map((a, i) => (
                      <div key={i} style={{ padding: '10px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.8rem' }}>
                        <strong>{a.patient?.name || 'Patient'}</strong> - {new Date(a.date).toLocaleDateString()} at {a.startTime}
                      </div>
                    ))}
                  {(appointments || []).filter(a => (a.therapist?._id || a.therapist) === selectedTherapist._id).length === 0 && (
                    <div style={{ fontSize: '0.8rem', color: '#64748B', fontStyle: 'italic' }}>No active bookings for today.</div>
                  )}
                </div>
              </div>

            </div>

            {/* Drawer Footer */}
            <div style={{ marginTop: 'auto', padding: '16px 24px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <button
                onClick={() => setSelectedTherapist(null)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: 'none', background: '#0F766E', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
              >
                Close Drawer
              </button>
            </div>

          </div>
        </div>
      )}



    </div>
  );
}
