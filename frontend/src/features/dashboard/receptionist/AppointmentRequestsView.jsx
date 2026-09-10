import React, { useState, useMemo } from 'react';
import { getInitials, getAvatarColor, formatTime12h, formatDateLabel } from './receptionistHelpers';

export default function AppointmentRequestsView({
  requests = [],
  onApprove,
  onOpenReschedule,
  onOpenReject,
  onOpenBookModal,
  onRefresh
}) {
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'new', 'reschedule', 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'date'

  // Categorize requests
  const newRequests = useMemo(() => {
    return requests.filter(r => !r.isReschedule && r.status !== 'Cancelled' && r.status !== 'Rejected');
  }, [requests]);

  const rescheduleRequests = useMemo(() => {
    return requests.filter(r => r.isReschedule || r.status === 'Rescheduled' || r.requestType === 'reschedule');
  }, [requests]);

  const cancelledRequests = useMemo(() => {
    return requests.filter(r => r.status === 'Cancelled' || r.status === 'Rejected');
  }, [requests]);

  // Tab filtered
  const tabFiltered = useMemo(() => {
    if (activeTab === 'new') return newRequests;
    if (activeTab === 'reschedule') return rescheduleRequests;
    if (activeTab === 'cancelled') return cancelledRequests;
    return requests;
  }, [activeTab, requests, newRequests, rescheduleRequests, cancelledRequests]);

  // Search & Sort filtered
  const displayedRequests = useMemo(() => {
    let list = tabFiltered.filter(r => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      const pName = (r.patient?.name || '').toLowerCase();
      const tName = (r.therapist?.name || '').toLowerCase();
      const service = (r.service || '').toLowerCase();
      const id = (r._id || '').toLowerCase();
      return pName.includes(q) || tName.includes(q) || service.includes(q) || id.includes(q);
    });

    if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt || b.requestedDate) - new Date(a.createdAt || a.requestedDate));
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt || a.requestedDate) - new Date(b.createdAt || b.requestedDate));
    } else if (sortBy === 'date') {
      list.sort((a, b) => new Date(a.requestedDate) - new Date(b.requestedDate));
    }
    return list;
  }, [tabFiltered, searchQuery, sortBy]);

  return (
    <div className="r-page-wrap">
      {/* Header */}
      <div className="r-page-header">
        <div className="r-page-title-box">
          <h1>Appointment Requests</h1>
          <p>Review and manage incoming booking requests submitted by patients via the mobile app</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="r-btn r-btn-outline"
            onClick={onRefresh}
            title="Refresh requests"
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Refresh
          </button>
          <button 
            className="r-btn r-btn-primary"
            onClick={onOpenBookModal}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            + Book Appointment
          </button>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="r-panel" style={{ padding: '16px 20px' }}>
        <div className="r-controls-row">
          {/* Category Tabs */}
          <div className="r-req-filter-tabs" style={{ margin: 0 }}>
            <button
              className={`r-req-tab ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Requests
              <span className="r-tab-count">{requests.length}</span>
            </button>
            <button
              className={`r-req-tab ${activeTab === 'new' ? 'active' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              New
              <span className="r-tab-count" style={{ background: '#0D9488', color: '#fff' }}>{newRequests.length}</span>
            </button>
            <button
              className={`r-req-tab ${activeTab === 'reschedule' ? 'active' : ''}`}
              onClick={() => setActiveTab('reschedule')}
            >
              Reschedule
              <span className="r-tab-count" style={{ background: '#7E22CE', color: '#fff' }}>{rescheduleRequests.length}</span>
            </button>
            <button
              className={`r-req-tab ${activeTab === 'cancelled' ? 'active' : ''}`}
              onClick={() => setActiveTab('cancelled')}
            >
              Cancelled
              <span className="r-tab-count" style={{ background: '#E11D48', color: '#fff' }}>{cancelledRequests.length}</span>
            </button>
          </div>

          {/* Search & Sort */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div className="r-search-box" style={{ width: '280px' }}>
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
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: '14px' }}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B' }}>Sort:</span>
              <select
                className="r-select-pill"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="date">Appointment Date</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Request Cards Grid */}
      {displayedRequests.length === 0 ? (
        <div className="r-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📬</div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem', fontWeight: '700', color: '#0F172A' }}>No Requests Found</h3>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
            {searchQuery ? `No requests matching "${searchQuery}" in this tab.` : 'There are no pending requests in this category.'}
          </p>
        </div>
      ) : (
        <div className="r-req-cards-grid">
          {displayedRequests.map((req) => {
            const patientName = req.patient?.name || 'Patient';
            const avatarStyle = getAvatarColor(patientName);
            const initials = getInitials(patientName);
            const serviceName = req.service || 'Physical Therapy Session';
            const reqDateStr = formatDateLabel(req.requestedDate || req.date);
            const timeStr = req.startTime ? formatTime12h(req.startTime) : '10:00 AM';
            const endTimeStr = req.endTime ? formatTime12h(req.endTime) : '10:45 AM';
            const doctorName = req.therapist?.name || 'Dr. Sarah Jenkins';
            const isCancelled = req.status === 'Cancelled' || req.status === 'Rejected';
            const isResched = req.isReschedule || req.status === 'Rescheduled' || req.requestType === 'reschedule';

            return (
              <div key={req._id} className="r-req-card">
                {/* Top Patient Section */}
                <div className="r-req-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div 
                      className="r-avatar"
                      style={{ background: avatarStyle.bg, color: avatarStyle.color, width: '44px', height: '44px', fontSize: '0.95rem' }}
                    >
                      {initials}
                    </div>
                    <div>
                      <div className="r-req-patient-name">{patientName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500' }}>
                        {req.patient?.phone || '+91 98765 43210'}
                      </div>
                    </div>
                  </div>

                  {isCancelled ? (
                    <span className="r-badge r-badge-cancelled">Cancelled</span>
                  ) : isResched ? (
                    <span className="r-badge" style={{ background: '#F3E8FF', color: '#7E22CE', border: '1px solid #E9D5FF' }}>
                      Reschedule
                    </span>
                  ) : (
                    <span className="r-badge r-badge-pending">New Request</span>
                  )}
                </div>

                {/* Service Badge */}
                <div style={{ marginBottom: '14px' }}>
                  <span className="r-badge r-badge-service">
                    {serviceName}
                  </span>
                </div>

                {/* Request Details Grid */}
                <div className="r-req-details-block">
                  <div className="r-req-detail-row">
                    <span className="r-req-label">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                      </svg>
                      Date
                    </span>
                    <span className="r-req-value">{reqDateStr}</span>
                  </div>

                  <div className="r-req-detail-row">
                    <span className="r-req-label">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Time
                    </span>
                    <span className="r-req-value">{timeStr} - {endTimeStr}</span>
                  </div>

                  <div className="r-req-detail-row">
                    <span className="r-req-label">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                      </svg>
                      Doctor
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <img
                        src={req.therapist?.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=120'}
                        alt={doctorName}
                        style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span className="r-req-value">{doctorName}</span>
                    </div>
                  </div>

                  {req.notes && (
                    <div style={{ marginTop: '8px', padding: '8px 10px', background: '#F8FAFC', borderRadius: '8px', fontSize: '0.78rem', color: '#475569' }}>
                      <strong>Reason:</strong> {req.notes}
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="r-req-actions-row">
                  <button
                    className="r-btn r-btn-reject"
                    onClick={() => onOpenReject(req)}
                    disabled={isCancelled}
                  >
                    ✕ Reject
                  </button>

                  <button
                    className="r-btn r-btn-reschedule"
                    onClick={() => onOpenReschedule(req)}
                    disabled={isCancelled}
                  >
                    🔄 Reschedule
                  </button>

                  <button
                    className="r-btn r-btn-approve"
                    onClick={() => onApprove(req)}
                    disabled={isCancelled}
                  >
                    ✓ Approve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
