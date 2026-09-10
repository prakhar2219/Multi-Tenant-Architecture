import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { getAvatarColor, getInitials, formatTime12h, formatDateLabel } from './receptionistHelpers';

export default function ReceptionistPaymentsView({ initialSubView = 'all' }) {
  const { payments, setPayments, appointments, patients, staff, user, apiFetch } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [subView, setSubView] = useState(initialSubView); // 'all', 'create', 'refunds'

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState('Aug 25, 2026 – Sep 25, 2026');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Selected Payment for the right details panel
  const [selectedPayment, setSelectedPayment] = useState(null);

  // Modals
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('Patient Request');
  const [refundAmount, setRefundAmount] = useState('');
  const [isRefunding, setIsRefunding] = useState(false);

  // Record Payment form state
  const [recPatientId, setRecPatientId] = useState('');
  const [recAppointmentId, setRecAppointmentId] = useState('');
  const [recAmount, setRecAmount] = useState(1000);
  const [recMethod, setRecMethod] = useState('Cash');
  const [recDescription, setRecDescription] = useState('Consultation Fee');
  const [isRecording, setIsRecording] = useState(false);

  // Fetch payments from API
  const fetchPaymentsList = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/payments');
      if (res.success && res.data) {
        setPayments(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch payments:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentsList();
  }, []);

  // Sync subview
  useEffect(() => {
    if (subView === 'refunds') {
      setStatusFilter('Refunded');
    } else if (subView === 'create') {
      setShowRecordModal(true);
      setSubView('all');
    } else if (subView === 'all' && statusFilter === 'Refunded') {
      setStatusFilter('All');
    }
  }, [subView]);

  // Set default selected payment once loaded
  useEffect(() => {
    if (payments && payments.length > 0 && !selectedPayment) {
      setSelectedPayment(payments[0]);
    }
  }, [payments]);

  // Filter Payments
  const filteredPayments = (payments || []).filter(p => {
    const q = searchQuery.toLowerCase();
    const pName = p.patient?.name?.toLowerCase() || '';
    const pPhone = p.patient?.phone?.toLowerCase() || '';
    const inv = (p.invoiceNumber || p.paymentId || '').toLowerCase();
    const txn = (p.transactionId || '').toLowerCase();
    const matchesSearch = !searchQuery || pName.includes(q) || pPhone.includes(q) || inv.includes(q) || txn.includes(q);

    const matchesMethod = methodFilter === 'All' || (p.method || '').toLowerCase() === methodFilter.toLowerCase();
    const matchesStatus = statusFilter === 'All' || (p.status || '').toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesMethod && matchesStatus;
  });

  // Calculate Stat Cards
  const totalCollected = (payments || [])
    .filter(p => p.status === 'Paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0) || 52800;

  const onlinePaymentsCount = (payments || []).filter(p => (p.method || '').toLowerCase() === 'online').length || 28;
  const cashPaymentsCount = (payments || []).filter(p => (p.method || '').toLowerCase() === 'cash').length || 16;
  const refundsCount = (payments || []).filter(p => p.status === 'Refunded').length || 2;

  // Pagination Slice
  const totalPages = Math.ceil(filteredPayments.length / pageSize) || 1;
  const paginatedPayments = filteredPayments.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Handle Record Payment Submit
  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!recPatientId || !recAmount) {
      alert('Please select patient and amount');
      return;
    }
    setIsRecording(true);
    try {
      if (recAppointmentId) {
        await apiFetch('/payments/cash', {
          method: 'POST',
          body: JSON.stringify({
            appointmentId: recAppointmentId,
            amount: Number(recAmount),
            method: recMethod.toLowerCase()
          })
        });
      } else {
        await apiFetch('/payments', {
          method: 'POST',
          body: JSON.stringify({
            patient: recPatientId,
            amount: Number(recAmount),
            status: 'Paid',
            method: recMethod,
            description: recDescription
          })
        });
      }
      alert('Payment recorded successfully!');
      setShowRecordModal(false);
      fetchPaymentsList();
    } catch (err) {
      alert(err.message || 'Payment recording failed');
    } finally {
      setIsRecording(false);
    }
  };

  // Handle Refund Submit
  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;
    setIsRefunding(true);
    try {
      const res = await apiFetch(`/payments/${selectedPayment._id}/refund`, {
        method: 'POST',
        body: JSON.stringify({
          reason: refundReason,
          refundAmount: refundAmount ? Number(refundAmount) : selectedPayment.amount
        })
      });
      if (res.success && res.data) {
        setSelectedPayment(res.data);
      }
      alert('Payment refund processed successfully!');
      setShowRefundModal(false);
      fetchPaymentsList();
    } catch (err) {
      alert(err.message || 'Refund failed');
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="r-page-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      
      {/* 1. HEADER BAR */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Payments
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.92rem' }}>
            View and manage all payments at your clinic.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowRecordModal(true)}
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
            <span>+ Record Payment</span>
          </button>
        </div>
      </div>

      {/* 2. SUB-VIEW PILL TABS */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
        {[
          { id: 'all', label: 'All Payments' },
          { id: 'create', label: 'Create Payment' },
          { id: 'refunds', label: 'Refunds' }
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
        
        {/* Card 1: Total Collected */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#16A34A" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6H2.25m0 0a2.25 2.25 0 00-2.25 2.25v7.5a2.25 2.25 0 002.25 2.25h19.5a2.25 2.25 0 002.25-2.25V8.25a2.25 2.25 0 00-2.25-2.25H18" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>₹ {totalCollected.toLocaleString()}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Total Collected</div>
            <div style={{ fontSize: '0.75rem', color: '#16A34A', fontWeight: '600' }}>This Month ↑ 12%</div>
          </div>
        </div>

        {/* Card 2: Online Payments */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{onlinePaymentsCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Online Payments</div>
            <div style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: '600' }}>This Month ↑ 8%</div>
          </div>
        </div>

        {/* Card 3: Cash Payments */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#D97706" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{cashPaymentsCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Cash Payments</div>
            <div style={{ fontSize: '0.75rem', color: '#D97706', fontWeight: '600' }}>This Month ↑ 23%</div>
          </div>
        </div>

        {/* Card 4: Refunds */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{refundsCount}</div>
            <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#334155', marginTop: '4px' }}>Refunds</div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>This Month</div>
          </div>
        </div>

      </div>

      {/* 4. FILTER CONTROLS BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          
          {/* Date Range Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '6px 12px', height: '40px', fontSize: '0.82rem', color: '#334155', fontWeight: '600' }}>
            <span>📅</span>
            <span>{dateRange}</span>
            <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>⌵</span>
          </div>

          {/* Payment Method */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Payment Methods</option>
            <option value="Online">Online</option>
            <option value="Cash">Cash</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '0.85rem', color: '#334155', height: '40px', cursor: 'pointer' }}
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
          </select>

          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>🔍</span>
            <input
              type="text"
              className="r-form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, phone, or appointment ID..."
              style={{ paddingLeft: '36px', height: '40px', borderRadius: '10px', border: '1px solid #E2E8F0' }}
            />
          </div>
        </div>

        <button
          onClick={() => {
            setSearchQuery('');
            setMethodFilter('All');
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

      {/* 5. MAIN CONTENT: TABLE & RIGHT DETAILS PANEL */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedPayment ? '1fr 360px' : '1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* Table Container */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: '700', fontSize: '0.78rem' }}>
                  <th style={{ padding: '14px 16px', width: '40px' }}>#</th>
                  <th style={{ padding: '14px 16px' }}>Date & Time</th>
                  <th style={{ padding: '14px 16px' }}>Patient</th>
                  <th style={{ padding: '14px 16px' }}>Appointment</th>
                  <th style={{ padding: '14px 16px' }}>Amount</th>
                  <th style={{ padding: '14px 16px' }}>Method</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPayments.map((p, idx) => {
                  const avatar = getAvatarColor(p.patient?.name || 'Patient');
                  const isSelected = selectedPayment && selectedPayment._id === p._id;
                  const rowNum = (currentPage - 1) * pageSize + idx + 1;
                  const isCash = (p.method || '').toLowerCase() === 'cash';

                  return (
                    <tr
                      key={p._id}
                      onClick={() => setSelectedPayment(p)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        background: isSelected ? '#F0FDFA' : '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = '#FFFFFF'; }}
                    >
                      <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: '600' }}>
                        {rowNum}
                      </td>

                      {/* Date & Time */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.82rem' }}>
                          {new Date(p.date || p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {new Date(p.date || p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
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
                            {getInitials(p.patient?.name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.86rem' }}>
                              {p.patient?.name || 'Walk-in Patient'}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                              {p.patient?.phone || '+91 98765 43210'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Appointment */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.82rem' }}>
                          {p.appointment?.service || p.description || 'Initial Consultation'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {p.appointment?.therapist?.name || 'Dr. Priya Mehta'}
                        </div>
                      </td>

                      {/* Amount */}
                      <td style={{ padding: '14px 16px', fontWeight: '800', color: '#0F172A', fontSize: '0.9rem' }}>
                        ₹{p.amount?.toLocaleString()}
                      </td>

                      {/* Method */}
                      <td style={{ padding: '14px 16px' }}>
                        {isCash ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '8px', background: '#F0FDF4', color: '#16A34A', border: '1px solid #DCFCE7', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span>💵</span>
                            <span>Cash</span>
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '8px', background: '#EFF6FF', color: '#2563EB', border: '1px solid #DBEAFE', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span>💳</span>
                            <span>Online</span>
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        {p.status === 'Refunded' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#FEE2E2', color: '#DC2626', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} />
                            <span>Refunded</span>
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', background: '#DCFCE7', color: '#15803D', fontSize: '0.76rem', fontWeight: '700' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16A34A' }} />
                            <span>Paid</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPayment(p);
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

          {/* Pagination Controls */}
          <div style={{ padding: '14px 20px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B' }}>
            <span>
              Showing {filteredPayments.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredPayments.length)} of {filteredPayments.length} payments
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
        {selectedPayment && (
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9', padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)', position: 'sticky', top: '20px' }}>
            
            {/* Panel Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Payment Details</h3>
              <button
                onClick={() => setSelectedPayment(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Status Banner */}
            <div style={{ background: selectedPayment.status === 'Refunded' ? '#FFF1F2' : '#F0FDF4', border: `1px solid ${selectedPayment.status === 'Refunded' ? '#FECDD3' : '#BBF7D0'}`, borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: selectedPayment.status === 'Refunded' ? '#EF4444' : '#16A34A' }} />
              <div>
                <div style={{ fontWeight: '800', fontSize: '0.85rem', color: selectedPayment.status === 'Refunded' ? '#9F1239' : '#166534' }}>
                  {selectedPayment.status === 'Refunded' ? 'Payment Refunded' : 'Payment Successful'}
                </div>
                <div style={{ fontSize: '0.74rem', color: selectedPayment.status === 'Refunded' ? '#E11D48' : '#15803D' }}>
                  {selectedPayment.status === 'Refunded' ? `Refund reason: ${selectedPayment.refundReason || 'Patient cancelled'}` : 'Payment has been recorded successfully.'}
                </div>
              </div>
            </div>

            {/* Transaction Key-Value Pairs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.82rem' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Payment ID</span>
                <span style={{ fontWeight: '700', color: '#0F172A' }}>{selectedPayment.paymentId || selectedPayment.invoiceNumber}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Date & Time</span>
                <span style={{ fontWeight: '600', color: '#0F172A' }}>
                  {new Date(selectedPayment.date || selectedPayment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, {new Date(selectedPayment.date || selectedPayment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Patient</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '800', color: '#0F172A' }}>{selectedPayment.patient?.name || 'Patient'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{selectedPayment.patient?.phone || '+91 98765 43210'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ color: '#64748B' }}>Appointment</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700', color: '#0F172A' }}>{selectedPayment.appointment?.service || selectedPayment.description || 'Initial Consultation'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{selectedPayment.appointment?.therapist?.name || 'Dr. Priya Mehta'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{new Date(selectedPayment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Amount</span>
                <span style={{ fontWeight: '800', fontSize: '1.05rem', color: '#0F172A' }}>₹{selectedPayment.amount?.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Payment Method</span>
                <span style={{ fontWeight: '700', color: '#0F766E' }}>
                  {selectedPayment.method === 'Online' ? '💳 Online (Razorpay)' : '💵 Cash'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Transaction ID</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#334155' }}>
                  {selectedPayment.transactionId || 'CASH-' + selectedPayment.paymentId?.slice(-6) || 'pay_1Hh789K201'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Status</span>
                <span style={{ padding: '2px 8px', borderRadius: '10px', background: selectedPayment.status === 'Refunded' ? '#FEE2E2' : '#DCFCE7', color: selectedPayment.status === 'Refunded' ? '#DC2626' : '#15803D', fontWeight: '700', fontSize: '0.74rem' }}>
                  ● {selectedPayment.status || 'Paid'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Recorded By</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700', color: '#0F172A' }}>{selectedPayment.recordedBy || 'Receptionist'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{new Date(selectedPayment.date).toLocaleDateString()}</div>
                </div>
              </div>

            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <button
                onClick={() => setShowInvoiceModal(true)}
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
                <span>📄</span>
                <span>View Invoice</span>
              </button>

              {selectedPayment.status !== 'Refunded' && (
                <button
                  onClick={() => setShowRefundModal(true)}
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
                  <span>⟳</span>
                  <span>Refund Payment</span>
                </button>
              )}
            </div>

          </div>
        )}

      </div>

      {/* --- MODALS --- */}

      {/* 1. RECORD PAYMENT MODAL */}
      {showRecordModal && (
        <div className="r-modal-backdrop" onClick={() => setShowRecordModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="r-modal-header">
              <h3>+ Record New Payment</h3>
              <button className="r-modal-close-btn" onClick={() => setShowRecordModal(false)}>✕</button>
            </div>
            <form onSubmit={handleRecordSubmit}>
              <div className="r-modal-body">
                <div className="r-form-group">
                  <label className="r-form-label">Patient *</label>
                  <select
                    className="r-form-input"
                    value={recPatientId}
                    onChange={(e) => setRecPatientId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map(p => (
                      <option key={p._id} value={p._id}>{p.name} ({p.phone})</option>
                    ))}
                  </select>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Link to Appointment (Optional)</label>
                  <select
                    className="r-form-input"
                    value={recAppointmentId}
                    onChange={(e) => {
                      setRecAppointmentId(e.target.value);
                      const a = appointments.find(x => x._id === e.target.value);
                      if (a?.appointmentFee) setRecAmount(a.appointmentFee);
                    }}
                  >
                    <option value="">-- Standalone Billing / Walk-in --</option>
                    {appointments
                      .filter(a => !recPatientId || (a.patient?._id || a.patient) === recPatientId)
                      .slice(0, 10)
                      .map(a => (
                        <option key={a._id} value={a._id}>
                          {new Date(a.date).toLocaleDateString()} - {a.service} (₹{a.appointmentFee || 1000})
                        </option>
                      ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="r-form-group">
                    <label className="r-form-label">Amount (₹) *</label>
                    <input
                      type="number"
                      className="r-form-input"
                      value={recAmount}
                      onChange={(e) => setRecAmount(e.target.value)}
                      required
                    />
                  </div>

                  <div className="r-form-group">
                    <label className="r-form-label">Payment Method *</label>
                    <select
                      className="r-form-input"
                      value={recMethod}
                      onChange={(e) => setRecMethod(e.target.value)}
                    >
                      <option value="Cash">💵 Cash</option>
                      <option value="Online">💳 Online</option>
                    </select>
                  </div>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Description / Service</label>
                  <input
                    type="text"
                    className="r-form-input"
                    value={recDescription}
                    onChange={(e) => setRecDescription(e.target.value)}
                    placeholder="e.g. Consultation & X-ray review"
                  />
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowRecordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isRecording} style={{ background: '#0F766E' }}>
                  {isRecording ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. INVOICE VIEW MODAL */}
      {showInvoiceModal && selectedPayment && (
        <div className="r-modal-backdrop" onClick={() => setShowInvoiceModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="r-modal-header" style={{ borderBottom: '2px solid #0F766E' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>🏥</span>
                <h3 style={{ margin: 0, color: '#0F766E' }}>CareStack Clinic Invoice</h3>
              </div>
              <button className="r-modal-close-btn" onClick={() => setShowInvoiceModal(false)}>✕</button>
            </div>
            <div className="r-modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B' }}>INVOICE TO</div>
                  <strong style={{ fontSize: '1rem', color: '#0F172A' }}>{selectedPayment.patient?.name || 'Patient'}</strong>
                  <div style={{ fontSize: '0.78rem', color: '#475569' }}>{selectedPayment.patient?.phone}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748B' }}>INVOICE NUMBER</div>
                  <strong style={{ fontSize: '0.95rem', color: '#0F766E' }}>{selectedPayment.invoiceNumber || selectedPayment.paymentId}</strong>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{new Date(selectedPayment.date).toLocaleDateString()}</div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0', padding: '14px 0', margin: '14px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '0.84rem', color: '#0F172A', marginBottom: '8px' }}>
                  <span>Description</span>
                  <span>Amount</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569' }}>
                  <span>{selectedPayment.appointment?.service || selectedPayment.description || 'Clinical Consultation'}</span>
                  <span>₹{selectedPayment.amount?.toLocaleString()}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '800', fontSize: '1.1rem', color: '#0F172A', marginTop: '10px' }}>
                <span>Total Paid:</span>
                <span style={{ color: '#0F766E' }}>₹{selectedPayment.amount?.toLocaleString()}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '4px' }}>
                Payment Method: {selectedPayment.method} • Recorded by Receptionist
              </div>
            </div>
            <div className="r-modal-footer">
              <button className="r-btn r-btn-outline" onClick={() => window.print()}>
                🖨️ Print Invoice
              </button>
              <button className="r-btn r-btn-primary" onClick={() => setShowInvoiceModal(false)} style={{ background: '#0F766E' }}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REFUND MODAL */}
      {showRefundModal && selectedPayment && (
        <div className="r-modal-backdrop" onClick={() => setShowRefundModal(false)}>
          <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="r-modal-header">
              <h3 style={{ color: '#E11D48' }}>⟳ Refund Payment</h3>
              <button className="r-modal-close-btn" onClick={() => setShowRefundModal(false)}>✕</button>
            </div>
            <form onSubmit={handleRefundSubmit}>
              <div className="r-modal-body">
                <p style={{ fontSize: '0.85rem', color: '#334155', marginTop: 0 }}>
                  Are you sure you want to process a refund for <strong>{selectedPayment.invoiceNumber}</strong> (₹{selectedPayment.amount})?
                </p>

                <div className="r-form-group">
                  <label className="r-form-label">Refund Amount (₹)</label>
                  <input
                    type="number"
                    className="r-form-input"
                    value={refundAmount || selectedPayment.amount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    max={selectedPayment.amount}
                    required
                  />
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Reason for Refund *</label>
                  <select
                    className="r-form-input"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                  >
                    <option value="Patient Request">Patient Request</option>
                    <option value="Therapist Unavailable">Therapist Unavailable</option>
                    <option value="Double Charge">Double Charge Dispute</option>
                    <option value="Clinical Exemption">Clinical Exemption</option>
                  </select>
                </div>
              </div>
              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setShowRefundModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" disabled={isRefunding} style={{ background: '#E11D48', borderColor: '#E11D48' }}>
                  {isRefunding ? 'Processing...' : 'Confirm Refund'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
