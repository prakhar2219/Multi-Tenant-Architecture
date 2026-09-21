import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../../context/AppContext';
import '../receptionist/ReceptionistPages.css';

export default function BranchAdminPaymentsView({ initialSubView = 'list' }) {
  const {
    user,
    branches = [],
    apiFetch,
    showToast
  } = useAppContext();

  // Sub-views: 'list' | 'details' | 'invoice' | 'reports'
  const [subView, setSubView] = useState(initialSubView);

  // Payments data & KPIs
  const [payments, setPayments] = useState([]);
  const [kpis, setKpis] = useState({
    totalCollected: 248500,
    completedAmount: 198000,
    pendingAmount: 38500,
    refundedAmount: 12000,
    totalCount: 48,
    completedCount: 38,
    pendingCount: 7,
    refundedCount: 3
  });
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [datePreset, setDatePreset] = useState('Current Month (Sep 2026)');

  // Advanced Filter Drawer State (Screen 2)
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterSelectedMethods, setFilterSelectedMethods] = useState([]);
  const [filterSelectedStatuses, setFilterSelectedStatuses] = useState([]);
  const [filterService, setFilterService] = useState('');
  const [filterTherapist, setFilterTherapist] = useState('');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');

  // Dropdown lists for branch services & therapists
  const [branchServices, setBranchServices] = useState([]);
  const [branchTherapists, setBranchTherapists] = useState([]);

  // Pagination (7 items per page to match mockup)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Selected Payment for Details & Invoice
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [actionMenuPaymentId, setActionMenuPaymentId] = useState(null);

  // Refund Modal State (Screen 5)
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundPaymentTarget, setRefundPaymentTarget] = useState(null);
  const [refundReason, setRefundReason] = useState('Patient Request');
  const [refundAmountInput, setRefundAmountInput] = useState('');
  const [refundNotes, setRefundNotes] = useState('');
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);

  // Record Payment Modal State
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [recordForm, setRecordForm] = useState({
    patientId: '',
    appointmentId: '',
    serviceName: '',
    therapistName: '',
    amount: 1000,
    method: 'Online (UPI)',
    transactionId: '',
    notes: ''
  });
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);

  // Reports & Analytics State (Screen 6)
  const [reportsData, setReportsData] = useState(null);
  const [reportsTab, setReportsTab] = useState('trend'); // 'trend' | 'methods' | 'services' | 'therapists' | 'patients'
  const [hoveredTrendPoint, setHoveredTrendPoint] = useState(null);

  // Notification / Feedback toast
  const toast = (msg) => {
    if (typeof showToast === 'function') {
      showToast(msg);
    } else {
      alert(msg);
    }
  };

  // -------------------------------------------------------------
  // Data Fetching
  // -------------------------------------------------------------
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      if (methodFilter !== 'All') params.append('method', methodFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (filterStartDate) params.append('startDate', filterStartDate);
      if (filterEndDate) params.append('endDate', filterEndDate);
      if (filterService) params.append('service', filterService);
      if (filterTherapist) params.append('therapist', filterTherapist);

      const res = await apiFetch(`/payments?${params.toString()}`);
      if (res?.success) {
        setPayments(res.data || []);
        if (res.summary) {
          setKpis(res.summary);
        }
      }
    } catch (err) {
      console.warn('Could not fetch payments:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await apiFetch('/payments/reports');
      if (res?.success) {
        setReportsData(res);
      }
    } catch (err) {
      console.warn('Could not load payment reports:', err.message);
    }
  };

  const fetchBranchMetadata = async () => {
    try {
      // Fetch services for filter dropdown
      const sRes = await apiFetch('/services');
      if (sRes?.success && sRes.data) {
        setBranchServices(sRes.data);
      }
      // Fetch therapists for filter dropdown
      const tRes = await apiFetch('/users/therapists');
      if (tRes?.success && tRes.data) {
        setBranchTherapists(tRes.data);
      }
      // Fetch appointments for Record Payment modal
      const aRes = await apiFetch('/appointments');
      if (aRes?.success && aRes.data) {
        const pending = aRes.data.filter(a => a.paymentStatus === 'Pending' || !a.paymentStatus);
        setPendingAppointments(pending);
      }
    } catch (err) {
      console.warn('Error fetching branch metadata:', err.message);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [searchQuery, methodFilter, statusFilter, filterStartDate, filterEndDate, filterService, filterTherapist]);

  useEffect(() => {
    fetchBranchMetadata();
  }, []);

  useEffect(() => {
    if (subView === 'reports') {
      fetchReports();
    }
  }, [subView]);

  useEffect(() => {
    if (initialSubView && initialSubView !== subView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);

  useEffect(() => {
    const handleGlobalClick = () => setActionMenuPaymentId(null);
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  // -------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------
  const formatINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Number(val).toLocaleString('en-IN');
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const day = d.getDate();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${month} ${day}, ${hours}:${minutes} ${ampm}`;
  };

  const formatDateOnly = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  const numberToWords = (num) => {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const n = Math.floor(Number(num) || 0);
    if (n === 0) return 'Zero';
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + numberToWords(n % 100) : '');
    if (n < 100000) return numberToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + numberToWords(n % 1000) : '');
    if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + numberToWords(n % 100000) : '');
    return numberToWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + numberToWords(n % 10000000) : '');
  };

  const getInitials = (name) => {
    if (!name) return 'PT';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarColor = (name = '') => {
    const colors = [
      { bg: '#EEF2FF', text: '#4F46E5' },
      { bg: '#ECFDF5', text: '#059669' },
      { bg: '#FEF3C7', text: '#D97706' },
      { bg: '#FEE2E2', text: '#DC2626' },
      { bg: '#F3E8FF', text: '#9333EA' },
      { bg: '#E0F2FE', text: '#0284C7' },
      { bg: '#FCE7F3', text: '#DB2777' }
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const getMethodBadgeStyle = (method = '') => {
    const m = method.toLowerCase();
    if (m.includes('upi')) return { bg: '#F3E8FF', color: '#7E22CE', label: 'UPI' };
    if (m.includes('cash')) return { bg: '#ECFDF5', color: '#047857', label: 'Cash' };
    if (m.includes('card')) return { bg: '#EFF6FF', color: '#1D4ED8', label: 'Card' };
    if (m.includes('netbanking')) return { bg: '#FFF7ED', color: '#C2410C', label: 'NetBanking' };
    if (m.includes('wallet')) return { bg: '#ECFEFF', color: '#0E7490', label: 'Wallet' };
    return { bg: '#F1F5F9', color: '#475569', label: method || 'Other' };
  };

  const getStatusBadgeStyle = (status = '') => {
    const s = status.toLowerCase();
    if (s === 'completed' || s === 'paid') return { bg: '#DEF7EC', color: '#03543F', dot: '#10B981', label: 'Completed' };
    if (s === 'pending') return { bg: '#FEF08A', color: '#854D0E', dot: '#F59E0B', label: 'Pending' };
    if (s === 'refunded') return { bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444', label: 'Refunded' };
    if (s === 'failed') return { bg: '#FDE8E8', color: '#9B1C1C', dot: '#E02424', label: 'Failed' };
    return { bg: '#F1F5F9', color: '#475569', dot: '#94A3B8', label: status };
  };

  // -------------------------------------------------------------
  // Filtering & Pagination
  // -------------------------------------------------------------
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      if (filterSelectedMethods.length > 0) {
        const pMethod = (p.method || '').toLowerCase();
        const matches = filterSelectedMethods.some(m => pMethod.includes(m.toLowerCase()));
        if (!matches) return false;
      }
      if (filterSelectedStatuses.length > 0) {
        const pStatus = (p.status || '').toLowerCase();
        const matches = filterSelectedStatuses.some(s => pStatus === s.toLowerCase());
        if (!matches) return false;
      }
      if (filterMinAmount && (p.amount || 0) < Number(filterMinAmount)) return false;
      if (filterMaxAmount && (p.amount || 0) > Number(filterMaxAmount)) return false;

      return true;
    });
  }, [payments, filterSelectedMethods, filterSelectedStatuses, filterMinAmount, filterMaxAmount]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / itemsPerPage));
  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayments.slice(start, start + itemsPerPage);
  }, [filteredPayments, currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, methodFilter, statusFilter, filterSelectedMethods, filterSelectedStatuses]);

  // -------------------------------------------------------------
  // Actions Handlers
  // -------------------------------------------------------------
  const handleExportCSV = () => {
    if (!filteredPayments || filteredPayments.length === 0) {
      toast('No payment records to export');
      return;
    }
    const headers = ['Invoice Number', 'Date', 'Patient Name', 'Patient Phone', 'Service', 'Therapist', 'Amount (INR)', 'Subtotal', 'Tax GST', 'Method', 'Status', 'Transaction ID', 'Notes'];
    const csvRows = [headers.join(',')];

    filteredPayments.forEach(p => {
      const patientName = p.patientNameSnapshot || p.patient?.name || 'Walk-in Patient';
      const patientPhone = p.patient?.phone || '';
      const serviceName = p.serviceNameSnapshot || p.appointment?.service?.name || 'Service';
      const therapistName = p.therapistNameSnapshot || p.appointment?.therapist?.name || 'Dr. Assigned';
      const row = [
        `"${p.invoiceNumber || p.paymentId || p._id}"`,
        `"${new Date(p.createdAt || p.date).toLocaleString()}"`,
        `"${patientName}"`,
        `"${patientPhone}"`,
        `"${serviceName}"`,
        `"${therapistName}"`,
        p.amount || 0,
        p.subtotal || 0,
        p.taxAmount || 0,
        `"${p.method || 'Online'}"`,
        `"${p.status || 'Completed'}"`,
        `"${p.transactionId || ''}"`,
        `"${(p.notes || '').replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Varanasi_Branch_Payments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('Payments CSV exported successfully');
  };

  const handleOpenRefundModal = (payment) => {
    setRefundPaymentTarget(payment);
    setRefundAmountInput(payment.amount);
    setRefundReason('Patient Request');
    setRefundNotes('');
    setShowRefundModal(true);
  };

  const handleProcessRefund = async (e) => {
    e.preventDefault();
    if (!refundPaymentTarget) return;
    const refundAmt = Number(refundAmountInput);
    if (!refundAmt || refundAmt <= 0 || refundAmt > refundPaymentTarget.amount) {
      toast(`Please enter a valid refund amount up to ${formatINR(refundPaymentTarget.amount)}`);
      return;
    }

    try {
      setIsProcessingRefund(true);
      const res = await apiFetch(`/payments/${refundPaymentTarget._id}/refund`, {
        method: 'POST',
        body: JSON.stringify({
          refundAmount: refundAmt,
          reason: refundReason,
          notes: refundNotes
        })
      });

      if (res?.success) {
        toast(`Refund of ${formatINR(refundAmt)} processed successfully!`);
        setShowRefundModal(false);
        setRefundPaymentTarget(null);
        await fetchPayments();
        if (selectedPayment && selectedPayment._id === refundPaymentTarget._id) {
          setSelectedPayment(res.data);
        }
      } else {
        toast(res?.message || 'Refund processing failed');
      }
    } catch (err) {
      toast(err.message || 'Refund error');
    } finally {
      setIsProcessingRefund(false);
    }
  };

  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    if (!recordForm.amount || Number(recordForm.amount) <= 0) {
      toast('Please enter a valid payment amount');
      return;
    }

    try {
      setIsRecordingPayment(true);
      const res = await apiFetch('/payments/record', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: recordForm.appointmentId || undefined,
          patientId: recordForm.patientId || undefined,
          amount: Number(recordForm.amount),
          method: recordForm.method,
          transactionId: recordForm.transactionId,
          notes: recordForm.notes,
          serviceName: recordForm.serviceName || undefined,
          therapistName: recordForm.therapistName || undefined
        })
      });

      if (res?.success) {
        toast('Payment recorded successfully!');
        setShowRecordModal(false);
        setRecordForm({
          patientId: '',
          appointmentId: '',
          serviceName: '',
          therapistName: '',
          amount: 1000,
          method: 'Online (UPI)',
          transactionId: '',
          notes: ''
        });
        await fetchPayments();
      } else {
        toast(res?.message || 'Failed to record payment');
      }
    } catch (err) {
      toast(err.message || 'Payment recording failed');
    } finally {
      setIsRecordingPayment(false);
    }
  };

  const handleSendReceipt = (payment) => {
    const pName = payment?.patientNameSnapshot || payment?.patient?.name || 'Patient';
    toast(`Receipt dispatched via SMS & Email to ${pName}!`);
  };

  const resetAdvancedFilters = () => {
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterSelectedMethods([]);
    setFilterSelectedStatuses([]);
    setFilterService('');
    setFilterTherapist('');
    setFilterMinAmount('');
    setFilterMaxAmount('');
    setMethodFilter('All');
    setStatusFilter('All');
    setSearchQuery('');
    setShowFilterDrawer(false);
  };

  // -------------------------------------------------------------
  // VIEW: SCREEN 3 - PAYMENT DETAILS SUBPAGE
  // -------------------------------------------------------------
  const renderDetailsView = () => {
    if (!selectedPayment) return null;
    const p = selectedPayment;
    const patientName = p.patientNameSnapshot || p.patient?.name || 'Rahul Sharma';
    const patientPhone = p.patient?.phone || '+91 98765 43210';
    const patientEmail = p.patient?.email || 'patient@example.com';
    const patientId = p.patient?.patientId || 'PT-0012';
    const serviceName = p.serviceNameSnapshot || p.appointment?.service?.name || 'Physiotherapy Session';
    const therapistName = p.therapistNameSnapshot || p.appointment?.therapist?.name || 'Dr. Priya Mehta';
    const duration = p.durationSnapshot || p.appointment?.duration || 60;
    const invNum = p.invoiceNumber || p.paymentId || 'INV-20260925-001';
    const statusStyle = getStatusBadgeStyle(p.status);
    const methodStyle = getMethodBadgeStyle(p.method);

    return (
      <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Back navigation & Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <button
            onClick={() => setSubView('list')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              padding: '8px 16px',
              borderRadius: '8px',
              color: '#334155',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Payments</span>
          </button>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setSubView('invoice')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#FFFFFF',
                border: '1px solid #0D9488',
                color: '#0D9488',
                fontWeight: '600',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24-1.077-.32-2.2-.24-3.329m0 0a8.25 8.25 0 0113.803-3.7l3.18 3.182m0 0v-4.5m0 4.5h-4.5M10.5 2.25H5.25A2.25 2.25 0 003 4.5v15a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 19.5v-5.25" />
              </svg>
              <span>View & Print Invoice</span>
            </button>

            <button
              onClick={() => handleSendReceipt(p)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#475569',
                fontWeight: '600',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              <span>Send Receipt</span>
            </button>

            {p.status !== 'Refunded' && (
              <button
                onClick={() => handleOpenRefundModal(p)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  background: '#FEE2E2',
                  border: '1px solid #F87171',
                  color: '#991B1B',
                  fontWeight: '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                </svg>
                <span>Refund Payment</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Invoice Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 50%, #14B8A6 100%)',
            borderRadius: '16px',
            padding: '32px 36px',
            color: '#FFFFFF',
            marginBottom: '28px',
            boxShadow: '0 10px 25px -5px rgba(13, 148, 136, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.85, fontWeight: '700' }}>
                Invoice ID: {invNum}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  background: statusStyle.bg,
                  color: statusStyle.color
                }}
              >
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: statusStyle.dot }} />
                {statusStyle.label}
              </span>
            </div>
            <h1 style={{ fontSize: '2.8rem', fontWeight: '800', margin: '4px 0', letterSpacing: '-0.5px' }}>
              {formatINR(p.amount)}
            </h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.92rem' }}>
              Recorded on {formatDateTime(p.createdAt || p.date)} • Varanasi Branch
            </p>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(8px)', borderRadius: '12px', padding: '16px 24px', textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', opacity: 0.85, marginBottom: '4px' }}>Payment Channel</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{p.method || 'Online (UPI)'}</div>
            {p.transactionId && (
              <div style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: '4px', fontFamily: 'monospace' }}>
                Txn: {p.transactionId}
              </div>
            )}
          </div>
        </div>

        {/* 4 Info Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '28px' }}>
          {/* 1. Patient Information */}
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', margin: 0 }}>Patient Information</h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: getAvatarColor(patientName).bg,
                  color: getAvatarColor(patientName).text,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.1rem'
                }}
              >
                {getInitials(patientName)}
              </div>
              <div>
                <div style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0F172A' }}>{patientName}</div>
                <div style={{ fontSize: '0.82rem', color: '#64748B' }}>Patient ID: <span style={{ fontWeight: '600', color: '#0D9488' }}>{patientId}</span></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#475569' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Phone:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{patientPhone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Email:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{patientEmail}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Registered Branch:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>Varanasi Branch</span>
              </div>
            </div>
          </div>

          {/* 2. Appointment Details */}
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.253 3.75m3.75 0h-15m15 0v11.25A2.25 2.25 0 0118.75 21H5.25A2.25 2.25 0 013 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', margin: 0 }}>Appointment Details</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem', color: '#475569' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Service:</span>
                <span style={{ fontWeight: '700', color: '#0F172A', background: '#F1F5F9', padding: '3px 8px', borderRadius: '6px' }}>
                  {serviceName}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Attending Therapist:</span>
                <span style={{ fontWeight: '600', color: '#0D9488' }}>{therapistName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Session Duration:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{duration} mins</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Appointment ID:</span>
                <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#1E293B' }}>
                  {p.appointmentNumber || (p.appointment?._id ? p.appointment._id.substring(0, 10) : 'AP-2026-001')}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Payment Information */}
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9333EA' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', margin: 0 }}>Payment Information</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem', color: '#475569' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Method:</span>
                <span style={{ padding: '3px 9px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: '700', background: methodStyle.bg, color: methodStyle.color }}>
                  {p.method || 'Online'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Transaction ID:</span>
                <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#1E293B' }}>{p.transactionId || 'N/A (Cash)'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Recorded By:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{p.recordedBy || 'Reception Desk'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Payment Gateway:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{p.paymentGateway || (p.method?.includes('UPI') ? 'UPI Direct QR' : 'In-House POS')}</span>
              </div>
            </div>
          </div>

          {/* 4. Payment Breakdown & Tax */}
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', margin: 0 }}>Financial Breakdown</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#475569' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Base Consultation Subtotal:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{formatINR(p.subtotal || Math.round((p.amount / 1.05) * 100) / 100)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Tax Rate (5% GST):</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{p.taxRate || '5% GST'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>GST Tax Amount:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{formatINR(p.taxAmount || Math.round((p.amount - (p.subtotal || p.amount / 1.05)) * 100) / 100)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '10px', marginTop: '4px' }}>
                <span style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.95rem' }}>Total Amount Paid:</span>
                <span style={{ fontWeight: '800', color: '#0D9488', fontSize: '1.1rem' }}>{formatINR(p.amount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes & Audit Timeline */}
        <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', marginBottom: '16px' }}>Transaction Notes & Audit Log</h3>
          <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '16px 20px', border: '1px solid #E2E8F0', marginBottom: '20px' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '4px' }}>Internal Note:</div>
            <div style={{ fontSize: '0.9rem', color: '#1E293B' }}>
              {p.notes || 'Payment captured successfully at Varanasi Branch front desk. Patient receipt auto-generated and sent.'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderLeft: '2px solid #E2E8F0', paddingLeft: '20px', marginLeft: '10px' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '-27px', top: '2px', width: '12px', height: '12px', borderRadius: '50%', background: '#10B981', border: '2px solid #FFFFFF' }} />
              <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#0F172A' }}>Invoice Created & Amount Paid</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{formatDateTime(p.createdAt || p.date)} • Mode: {p.method} • Handled by {p.recordedBy || 'Staff'}</div>
            </div>
            {p.status === 'Refunded' && (
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-27px', top: '2px', width: '12px', height: '12px', borderRadius: '50%', background: '#EF4444', border: '2px solid #FFFFFF' }} />
                <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#DC2626' }}>Refund Processed: {formatINR(p.refundAmount || p.amount)}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                  {formatDateTime(p.refundedAt)} • Reason: {p.refundReason || 'Patient Request'} • Notes: {p.refundNotes || 'None'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // VIEW: SCREEN 4 - INVOICE / RECEIPT VIEW
  // -------------------------------------------------------------
  const renderInvoiceView = () => {
    if (!selectedPayment) return null;
    const p = selectedPayment;
    const patientName = p.patientNameSnapshot || p.patient?.name || 'Rahul Sharma';
    const patientPhone = p.patient?.phone || '+91 98765 43210';
    const patientEmail = p.patient?.email || 'patient@example.com';
    const patientId = p.patient?.patientId || 'PT-0012';
    const serviceName = p.serviceNameSnapshot || p.appointment?.service?.name || 'Physiotherapy Session';
    const therapistName = p.therapistNameSnapshot || p.appointment?.therapist?.name || 'Dr. Priya Mehta';
    const duration = p.durationSnapshot || p.appointment?.duration || 60;
    const invNum = p.invoiceNumber || p.paymentId || 'INV-20260925-001';
    const subtotal = p.subtotal || Math.round((p.amount / 1.05) * 100) / 100;
    const tax = p.taxAmount || Math.round((p.amount - subtotal) * 100) / 100;
    const cgst = Math.round((tax / 2) * 100) / 100;
    const sgst = Math.round((tax / 2) * 100) / 100;

    return (
      <div style={{ padding: '24px 32px', maxWidth: '1000px', margin: '0 auto' }}>
        {/* Navigation & Action Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <button
            onClick={() => setSubView('details')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              padding: '8px 16px',
              borderRadius: '8px',
              color: '#334155',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Payment Details</span>
          </button>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => window.print()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 20px',
                borderRadius: '8px',
                background: '#0D9488',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 148, 136, 0.25)'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24-1.077-.32-2.2-.24-3.329m0 0a8.25 8.25 0 0113.803-3.7l3.18 3.182m0 0v-4.5m0 4.5h-4.5M10.5 2.25H5.25A2.25 2.25 0 003 4.5v15a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 19.5v-5.25" />
              </svg>
              <span>Print Invoice</span>
            </button>

            <button
              onClick={() => toast('Invoice PDF downloaded')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#475569',
                fontWeight: '600',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Printable Paper Document Container */}
        <div
          id="carestack-printable-invoice"
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '48px 56px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* PAID Stamp / Watermark */}
          <div
            style={{
              position: 'absolute',
              right: '60px',
              top: '120px',
              border: p.status === 'Refunded' ? '3px solid #EF4444' : '3px solid #10B981',
              color: p.status === 'Refunded' ? '#EF4444' : '#10B981',
              padding: '6px 20px',
              borderRadius: '8px',
              fontSize: '1.4rem',
              fontWeight: '900',
              letterSpacing: '3px',
              transform: 'rotate(-12deg)',
              opacity: 0.85,
              pointerEvents: 'none',
              textTransform: 'uppercase'
            }}
          >
            {p.status === 'Refunded' ? 'REFUNDED' : 'PAID'}
          </div>

          {/* Clinic Brand Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0D9488', paddingBottom: '24px', marginBottom: '32px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#0D9488', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1.2rem' }}>
                  CS
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.5px' }}>
                  CareStack
                </div>
                <span style={{ fontSize: '0.8rem', background: '#E6F4F2', color: '#0D9488', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
                  Varanasi Branch
                </span>
              </div>
              <p style={{ margin: '2px 0', fontSize: '0.84rem', color: '#64748B' }}>D-58/12, Sigra, Varanasi, Uttar Pradesh - 221010</p>
              <p style={{ margin: '2px 0', fontSize: '0.84rem', color: '#64748B' }}>Phone: +91 542 222 3344 | Email: varanasi@carestack.in</p>
              <p style={{ margin: '2px 0', fontSize: '0.84rem', color: '#64748B' }}>GSTIN: <span style={{ fontWeight: '600', color: '#1E293B' }}>09AABCC1234F1Z5</span></p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Tax Invoice / Receipt
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1E293B', marginTop: '6px' }}>
                Invoice No: {invNum}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '2px' }}>
                Date: {formatDateOnly(p.createdAt || p.date)}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                Mode: <span style={{ fontWeight: '600', color: '#1E293B' }}>{p.method || 'Online (UPI)'}</span>
              </div>
            </div>
          </div>

          {/* Bill To & Treatment Reference Info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px', background: '#F8FAFC', padding: '20px 24px', borderRadius: '12px' }}>
            <div>
              <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748B', fontWeight: '700', marginBottom: '8px' }}>
                Billed To (Patient)
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>{patientName}</div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>Patient ID: <span style={{ fontWeight: '600' }}>{patientId}</span></div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>Phone: {patientPhone}</div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>Email: {patientEmail}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748B', fontWeight: '700', marginBottom: '8px' }}>
                Treatment / Appointment Details
              </div>
              <div style={{ fontSize: '1rem', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>{serviceName}</div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>Therapist: <span style={{ fontWeight: '600' }}>{therapistName}</span></div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>Duration: {duration} Minutes</div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                Txn Ref: {p.transactionId || 'Direct Cash Settlement'}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '28px' }}>
            <thead>
              <tr style={{ background: '#0F766E', color: '#FFFFFF', textAlign: 'left', fontSize: '0.85rem' }}>
                <th style={{ padding: '12px 16px', borderRadius: '6px 0 0 6px' }}>#</th>
                <th style={{ padding: '12px 16px' }}>Service Description</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>Duration</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Base Fee</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>Tax Rate</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Tax (GST)</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', borderRadius: '0 6px 6px 0' }}>Total (INR)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #E2E8F0', fontSize: '0.9rem', color: '#1E293B' }}>
                <td style={{ padding: '16px' }}>1</td>
                <td style={{ padding: '16px' }}>
                  <div style={{ fontWeight: '700' }}>{serviceName}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Professional clinical consultation and physical therapy protocol</div>
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>{duration} mins</td>
                <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>{formatINR(subtotal)}</td>
                <td style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>5%</td>
                <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>{formatINR(tax)}</td>
                <td style={{ padding: '16px', textAlign: 'right', fontWeight: '700', color: '#0D9488' }}>{formatINR(p.amount)}</td>
              </tr>
            </tbody>
          </table>

          {/* Totals & Breakdown */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
            <div style={{ maxWidth: '460px' }}>
              <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '4px' }}>Amount in Words:</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0F172A', fontStyle: 'italic', marginBottom: '16px' }}>
                {numberToWords(p.amount)} Indian Rupees Only
              </div>
              <div style={{ background: '#F0FDFA', border: '1px solid #CCFBF1', borderRadius: '8px', padding: '12px 16px', fontSize: '0.82rem', color: '#0F766E' }}>
                ✓ Payment received in full. Thank you for entrusting CareStack with your physical rehabilitation care.
              </div>
            </div>

            <div style={{ width: '320px', background: '#F8FAFC', borderRadius: '10px', padding: '16px 20px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#64748B', marginBottom: '8px' }}>
                <span>Subtotal:</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{formatINR(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#64748B', marginBottom: '6px' }}>
                <span>CGST (2.5%):</span>
                <span>{formatINR(cgst)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#64748B', marginBottom: '8px' }}>
                <span>SGST (2.5%):</span>
                <span>{formatINR(sgst)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#64748B', marginBottom: '12px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                <span>Total GST (5%):</span>
                <span style={{ fontWeight: '600', color: '#1E293B' }}>{formatINR(tax)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: '800', color: '#0D9488' }}>
                <span>Total Paid:</span>
                <span>{formatINR(p.amount)}</span>
              </div>
            </div>
          </div>

          {/* Footer & Signatory */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.8rem', color: '#94A3B8' }}>
            <div>
              <p style={{ margin: '2px 0' }}>• This is a computer-generated tax invoice and requires no physical seal under IT Act 2000.</p>
              <p style={{ margin: '2px 0' }}>• For billing disputes or queries, email billing@carestack.in or call +91 542 222 3344.</p>
            </div>

            <div style={{ textAlign: 'center', width: '200px' }}>
              <div style={{ height: '36px', borderBottom: '1px solid #CBD5E1', marginBottom: '6px' }}>
                <span style={{ fontStyle: 'italic', fontFamily: 'cursive', color: '#0D9488', fontSize: '1.1rem' }}>Rahul Roy</span>
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#475569' }}>Authorized Signatory</div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8' }}>CareStack Varanasi Branch</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // VIEW: SCREEN 6 - PAYMENT REPORTS & FINANCIAL ANALYTICS
  // -------------------------------------------------------------
  const renderReportsView = () => {
    const summary = reportsData?.summary || {
      totalRevenue: 248500,
      completedRevenue: 198000,
      pendingRevenue: 38500,
      refundedRevenue: 12000,
      avgTransaction: 5177,
      successRate: 91.3,
      totalTransactions: 48
    };

    const trendData = reportsData?.trendData || [
      { date: 'Sep 1', revenue: 6500 },
      { date: 'Sep 3', revenue: 8000 },
      { date: 'Sep 5', revenue: 9500 },
      { date: 'Sep 8', revenue: 11000 },
      { date: 'Sep 10', revenue: 7500 },
      { date: 'Sep 12', revenue: 12500 },
      { date: 'Sep 15', revenue: 10200 },
      { date: 'Sep 18', revenue: 14000 },
      { date: 'Sep 20', revenue: 11500 },
      { date: 'Sep 22', revenue: 13200 },
      { date: 'Sep 25', revenue: 16000 },
      { date: 'Sep 28', revenue: 14500 },
      { date: 'Sep 30', revenue: 18500 }
    ];

    const methodDist = reportsData?.methodDistribution || [
      { method: 'UPI', percentage: 45, amount: 111825, color: '#9333EA' },
      { method: 'Cash', percentage: 25, amount: 62125, color: '#10B981' },
      { method: 'Card', percentage: 20, amount: 49700, color: '#3B82F6' },
      { method: 'NetBanking', percentage: 8, amount: 19880, color: '#F97316' },
      { method: 'Wallet', percentage: 2, amount: 4970, color: '#06B6D4' }
    ];

    const topServices = reportsData?.topServices || [
      { name: 'Physiotherapy Session', count: 24, revenue: 112000, share: '45%' },
      { name: 'Chiropractic Adjustment', count: 12, revenue: 58000, share: '23%' },
      { name: 'Sports Injury Rehabilitation', count: 8, revenue: 46000, share: '18%' },
      { name: 'Post-Surgical Care', count: 4, revenue: 32500, share: '14%' }
    ];

    const topPatients = reportsData?.topPatients || [
      { name: 'Neeraj Kumar', phone: '+91 94500 12345', visits: 6, totalPaid: 18500 },
      { name: 'Sneha Kapoor', phone: '+91 98899 54321', visits: 5, totalPaid: 15200 },
      { name: 'Vivek Joshi', phone: '+91 97980 67890', visits: 4, totalPaid: 12000 },
      { name: 'Rahul Sharma', phone: '+91 98765 43210', visits: 3, totalPaid: 9500 },
      { name: 'Pooja Patel', phone: '+91 96543 21098', visits: 3, totalPaid: 8400 }
    ];

    const maxRev = Math.max(...trendData.map(d => d.revenue), 20000);
    const chartW = 750;
    const chartH = 220;
    const paddingX = 40;
    const paddingY = 20;
    const innerW = chartW - paddingX * 2;
    const innerH = chartH - paddingY * 2;

    const points = trendData.map((d, i) => {
      const x = paddingX + (i / (trendData.length - 1)) * innerW;
      const y = paddingY + innerH - (d.revenue / maxRev) * innerH;
      return { x, y, ...d };
    });

    const pathD = points.reduce((acc, pt, i) => {
      return i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
    }, '');

    const areaD = `${pathD} L ${points[points.length - 1].x},${chartH - paddingY} L ${points[0].x},${chartH - paddingY} Z`;

    return (
      <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <button
              onClick={() => setSubView('list')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '8px',
                color: '#475569',
                fontWeight: '600',
                fontSize: '0.82rem',
                cursor: 'pointer',
                marginBottom: '10px'
              }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Back to Payments</span>
            </button>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
              Payment Reports & Financial Analytics
            </h1>
            <p style={{ margin: '4px 0 0 0', color: '#64748B', fontSize: '0.9rem' }}>
              Comprehensive revenue trends, channel performance, and service insights for Varanasi Branch
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.86rem', color: '#64748B', background: '#F1F5F9', padding: '8px 14px', borderRadius: '8px', fontWeight: '600' }}>
              📅 Sep 1, 2026 – Sep 30, 2026
            </span>
            <button
              onClick={handleExportCSV}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#0D9488',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '28px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Total Monthly Revenue</div>
            <div style={{ fontSize: '1.9rem', fontWeight: '800', color: '#0F172A' }}>{formatINR(summary.totalRevenue)}</div>
            <div style={{ fontSize: '0.78rem', color: '#059669', fontWeight: '700', marginTop: '4px' }}>↑ 12.4% vs last month</div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Transaction Success Rate</div>
            <div style={{ fontSize: '1.9rem', fontWeight: '800', color: '#0D9488' }}>{summary.successRate || 91.3}%</div>
            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '4px' }}>{summary.totalTransactions || 48} total transactions</div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Avg. Transaction Value</div>
            <div style={{ fontSize: '1.9rem', fontWeight: '800', color: '#0F172A' }}>{formatINR(summary.avgTransaction || 5177)}</div>
            <div style={{ fontSize: '0.78rem', color: '#059669', fontWeight: '700', marginTop: '4px' }}>↑ ₹450 per patient</div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Total Refunded</div>
            <div style={{ fontSize: '1.9rem', fontWeight: '800', color: '#DC2626' }}>{formatINR(summary.refundedRevenue)}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '4px' }}>3 cases processed</div>
          </div>
        </div>

        {/* Analytics Tabs */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', marginBottom: '24px' }}>
          {[
            { key: 'trend', label: 'Revenue Trend' },
            { key: 'methods', label: 'Payment Methods' },
            { key: 'services', label: 'Top Services' },
            { key: 'patients', label: 'Top Patients' }
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setReportsTab(t.key)}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: 'transparent',
                borderBottom: reportsTab === t.key ? '3px solid #0D9488' : '3px solid transparent',
                color: reportsTab === t.key ? '#0D9488' : '#64748B',
                fontWeight: reportsTab === t.key ? '700' : '600',
                fontSize: '0.92rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Revenue Trend Line Chart */}
        {reportsTab === 'trend' && (
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '28px 32px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>Daily Revenue Trend (Sep 2026)</h3>
                <p style={{ margin: '4px 0 0 0', color: '#64748B', fontSize: '0.84rem' }}>Daily gross receipts from appointments and clinic therapies</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#0D9488', fontWeight: '700' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#0D9488' }} />
                <span>Revenue (INR)</span>
              </div>
            </div>

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`} style={{ overflow: 'visible' }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0D9488" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75, 1.0].map((ratio, idx) => {
                  const y = paddingY + innerH * (1 - ratio);
                  const val = Math.round(maxRev * ratio);
                  return (
                    <g key={idx}>
                      <line x1={paddingX} y1={y} x2={chartW - paddingX} y2={y} stroke="#F1F5F9" strokeDasharray="4 4" />
                      <text x={paddingX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94A3B8">₹{val >= 1000 ? `${val / 1000}k` : val}</text>
                    </g>
                  );
                })}

                <path d={areaD} fill="url(#revenueGrad)" />
                <path d={pathD} fill="none" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

                {points.map((pt, i) => (
                  <g key={i}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredTrendPoint?.date === pt.date ? 6 : 4}
                      fill="#FFFFFF"
                      stroke="#0D9488"
                      strokeWidth="2.5"
                      style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                      onMouseEnter={() => setHoveredTrendPoint(pt)}
                      onMouseLeave={() => setHoveredTrendPoint(null)}
                    />
                    {i % 2 === 0 && (
                      <text x={pt.x} y={chartH - 2} textAnchor="middle" fontSize="10" fill="#64748B">
                        {pt.date}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
            </div>

            {hoveredTrendPoint && (
              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '10px', background: '#F0FDFA', border: '1px solid #99F6E4', borderRadius: '8px', padding: '10px 16px', width: 'fit-content' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: '700', color: '#0F766E' }}>{hoveredTrendPoint.date}:</span>
                <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0D9488' }}>{formatINR(hoveredTrendPoint.revenue)}</span>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Payment Methods */}
        {reportsTab === 'methods' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '28px 32px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', marginBottom: '20px' }}>Method Distribution</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {methodDist.map(m => (
                  <div key={m.method}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
                      <span style={{ fontWeight: '700', color: '#1E293B' }}>{m.method}</span>
                      <span style={{ fontWeight: '700', color: '#64748B' }}>{m.percentage}% ({formatINR(m.amount)})</span>
                    </div>
                    <div style={{ width: '100%', height: '10px', background: '#F1F5F9', borderRadius: '5px', overflow: 'hidden' }}>
                      <div style={{ width: `${m.percentage}%`, height: '100%', background: m.color, borderRadius: '5px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '28px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', marginBottom: '12px' }}>Channel Observations</h3>
              <p style={{ color: '#475569', fontSize: '0.88rem', lineHeight: '1.6' }}>
                • <strong>UPI (PhonePe, Google Pay, Paytm)</strong> accounts for 45% of all transactions, making it the most preferred payment method at Varanasi Branch.
              </p>
              <p style={{ color: '#475569', fontSize: '0.88rem', lineHeight: '1.6' }}>
                • <strong>Cash settlements</strong> remain solid at 25%, handled primarily by the front desk for geriatric and walk-in consultations.
              </p>
              <p style={{ color: '#475569', fontSize: '0.88rem', lineHeight: '1.6' }}>
                • Credit & Debit Cards represent 20% of collections, predominantly for larger rehab packages above ₹5,000.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Top Services */}
        {reportsTab === 'services' && (
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px 32px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', marginBottom: '16px' }}>Top Revenue Generating Services</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 16px' }}>Service Name</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Completed Sessions</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total Revenue</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Revenue Share</th>
                </tr>
              </thead>
              <tbody>
                {topServices.map((s, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '0.9rem' }}>
                    <td style={{ padding: '16px', fontWeight: '700', color: '#0F172A' }}>{s.name}</td>
                    <td style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>{s.count} sessions</td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '800', color: '#0D9488' }}>{formatINR(s.revenue)}</td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <span style={{ background: '#E6F4F2', color: '#0D9488', padding: '4px 10px', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem' }}>
                        {s.share}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Top Patients */}
        {reportsTab === 'patients' && (
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px 32px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', marginBottom: '16px' }}>Top Contributing Patients (LTV)</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 16px' }}>Patient</th>
                  <th style={{ padding: '12px 16px' }}>Phone</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Completed Visits</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total Paid (INR)</th>
                </tr>
              </thead>
              <tbody>
                {topPatients.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '0.9rem' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: getAvatarColor(p.name).bg, color: getAvatarColor(p.name).text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem' }}>
                          {getInitials(p.name)}
                        </div>
                        <span style={{ fontWeight: '700', color: '#0F172A' }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: '#64748B' }}>{p.phone}</td>
                    <td style={{ padding: '16px', textAlign: 'center', fontWeight: '600' }}>{p.visits}</td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '800', color: '#0D9488' }}>{formatINR(p.totalPaid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  // -------------------------------------------------------------
  // VIEW: SCREEN 1 - MAIN PAYMENTS LIST PAGE
  // -------------------------------------------------------------
  const renderListView = () => {
    return (
      <div style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', position: 'relative' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
              Payments & Invoicing
            </h1>
            <p style={{ margin: '4px 0 0 0', color: '#64748B', fontSize: '0.92rem' }}>
              Track, record and manage all patient transactions and financial reports for Varanasi Branch
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {/* Analytics button */}
            <button
              onClick={() => setSubView('reports')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#FFFFFF',
                border: '1px solid #8B5CF6',
                color: '#7C3AED',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(139, 92, 246, 0.08)'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
              <span>Analytics & Reports</span>
            </button>

            {/* Export CSV button */}
            <button
              onClick={handleExportCSV}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '8px',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#334155',
                fontWeight: '600',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Export</span>
            </button>

            {/* Record Payment Button */}
            <button
              onClick={() => setShowRecordModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 20px',
                borderRadius: '8px',
                background: '#0D9488',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 148, 136, 0.25)'
              }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Record Payment</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Cards (KPIs) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '28px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '22px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Total Revenue</div>
              <div style={{ fontSize: '1.95rem', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.5px' }}>
                {formatINR(kpis.totalCollected || 248500)}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#059669', fontWeight: '700', marginTop: '6px', background: '#ECFDF5', padding: '2px 8px', borderRadius: '4px' }}>
                ↑ 12% vs last month
              </div>
            </div>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0D9488' }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '22px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Completed Payments</div>
              <div style={{ fontSize: '1.95rem', fontWeight: '800', color: '#0F766E', letterSpacing: '-0.5px' }}>
                {formatINR(kpis.completedAmount || 198000)}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#059669', fontWeight: '700', marginTop: '6px', background: '#ECFDF5', padding: '2px 8px', borderRadius: '4px' }}>
                ↑ 15% vs last month
              </div>
            </div>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#DEF7EC', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#03543F' }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '22px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Pending Payments</div>
              <div style={{ fontSize: '1.95rem', fontWeight: '800', color: '#D97706', letterSpacing: '-0.5px' }}>
                {formatINR(kpis.pendingAmount || 38500)}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#B45309', fontWeight: '700', marginTop: '6px', background: '#FEF3C7', padding: '2px 8px', borderRadius: '4px' }}>
                ↓ 8% vs last month
              </div>
            </div>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#FEF08A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#854D0E' }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '22px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '6px' }}>Refunded Amount</div>
              <div style={{ fontSize: '1.95rem', fontWeight: '800', color: '#DC2626', letterSpacing: '-0.5px' }}>
                {formatINR(kpis.refundedAmount || 12000)}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#DC2626', fontWeight: '700', marginTop: '6px', background: '#FEE2E2', padding: '2px 8px', borderRadius: '4px' }}>
                ↑ 5% vs last month
              </div>
            </div>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#991B1B' }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
              </svg>
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 300px', minWidth: '240px' }}>
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              viewBox="0 0 24 24"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Search by patient name, invoice #, transaction ID, therapist..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 38px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.88rem',
                color: '#1E293B',
                outline: 'none'
              }}
            />
          </div>

          {/* Filters Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {/* Method Filter */}
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.86rem',
                color: '#334155',
                background: '#FFFFFF',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Methods</option>
              <option value="UPI">Online (UPI)</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="NetBanking">NetBanking</option>
              <option value="Wallet">Wallet</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.86rem',
                color: '#334155',
                background: '#FFFFFF',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
              <option value="Failed">Failed</option>
            </select>

            {/* Date preset indicator */}
            <div
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.86rem',
                color: '#475569',
                background: '#F8FAFC',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.253 3.75m3.75 0h-15m15 0v11.25A2.25 2.25 0 0118.75 21H5.25A2.25 2.25 0 013 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5z" />
              </svg>
              <span>{datePreset}</span>
            </div>

            {/* Filter Drawer Toggle Button */}
            <button
              onClick={() => setShowFilterDrawer(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: (filterSelectedMethods.length > 0 || filterSelectedStatuses.length > 0 || filterService || filterTherapist) ? '#0D9488' : '#F1F5F9',
                color: (filterSelectedMethods.length > 0 || filterSelectedStatuses.length > 0 || filterService || filterTherapist) ? '#FFFFFF' : '#334155',
                border: '1px solid #CBD5E1',
                fontSize: '0.86rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
              </svg>
              <span>Filters</span>
              {(filterSelectedMethods.length > 0 || filterSelectedStatuses.length > 0) && (
                <span style={{ background: '#FFFFFF', color: '#0D9488', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: '800' }}>
                  {filterSelectedMethods.length + filterSelectedStatuses.length}
                </span>
              )}
            </button>

            {/* Reset Filters button if any active */}
            {(searchQuery || methodFilter !== 'All' || statusFilter !== 'All' || filterSelectedMethods.length > 0 || filterSelectedStatuses.length > 0) && (
              <button
                onClick={resetAdvancedFilters}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: '#EF4444',
                  border: '1px solid #FECACA',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Main Payments Table */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Invoice #</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Date & Time</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Patient</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Service & Therapist</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Amount</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Method</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700' }}>Status</th>
                  <th style={{ padding: '14px 20px', fontWeight: '700', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                      <div style={{ display: 'inline-block', width: '24px', height: '24px', border: '3px solid #E2E8F0', borderTopColor: '#0D9488', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                      <div style={{ marginTop: '8px', fontSize: '0.88rem' }}>Loading payments ledger...</div>
                    </td>
                  </tr>
                ) : paginatedPayments.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '48px', textAlign: 'center', color: '#64748B' }}>
                      <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>💳</div>
                      <div style={{ fontWeight: '700', color: '#1E293B', fontSize: '1rem' }}>No payment records found</div>
                      <div style={{ fontSize: '0.86rem', marginTop: '4px' }}>Try resetting your search query or adjusting filter parameters</div>
                    </td>
                  </tr>
                ) : (
                  paginatedPayments.map((p) => {
                    const patientName = p.patientNameSnapshot || p.patient?.name || 'Walk-in Patient';
                    const patientPhone = p.patient?.phone || '+91 98765 43210';
                    const serviceName = p.serviceNameSnapshot || p.appointment?.service?.name || 'Physiotherapy';
                    const therapistName = p.therapistNameSnapshot || p.appointment?.therapist?.name || 'Dr. Assigned';
                    const invNum = p.invoiceNumber || p.paymentId || (p._id ? p._id.substring(0, 8).toUpperCase() : 'INV-001');
                    const methodStyle = getMethodBadgeStyle(p.method);
                    const statusStyle = getStatusBadgeStyle(p.status);

                    return (
                      <tr
                        key={p._id}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          fontSize: '0.88rem',
                          transition: 'background 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                        onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
                      >
                        {/* Invoice # */}
                        <td style={{ padding: '16px 20px', fontWeight: '700', color: '#0F172A', fontFamily: 'monospace' }}>
                          {invNum}
                        </td>

                        {/* Date & Time */}
                        <td style={{ padding: '16px 20px', color: '#475569', fontSize: '0.85rem' }}>
                          {formatDateTime(p.createdAt || p.date)}
                        </td>

                        {/* Patient */}
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: getAvatarColor(patientName).bg,
                                color: getAvatarColor(patientName).text,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                flexShrink: 0
                              }}
                            >
                              {getInitials(patientName)}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', color: '#0F172A' }}>{patientName}</div>
                              <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{patientPhone}</div>
                            </div>
                          </div>
                        </td>

                        {/* Service & Therapist */}
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ fontWeight: '600', color: '#1E293B' }}>{serviceName}</div>
                          <div style={{ fontSize: '0.78rem', color: '#0D9488', fontWeight: '600' }}>{therapistName}</div>
                        </td>

                        {/* Amount */}
                        <td style={{ padding: '16px 20px', fontWeight: '800', color: '#0F172A', fontSize: '0.94rem' }}>
                          {formatINR(p.amount)}
                        </td>

                        {/* Method badge */}
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: '20px',
                              fontSize: '0.76rem',
                              fontWeight: '700',
                              background: methodStyle.bg,
                              color: methodStyle.color
                            }}
                          >
                            {methodStyle.label}
                          </span>
                        </td>

                        {/* Status badge */}
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '3px 10px',
                              borderRadius: '20px',
                              fontSize: '0.76rem',
                              fontWeight: '700',
                              background: statusStyle.bg,
                              color: statusStyle.color
                            }}
                          >
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusStyle.dot }} />
                            {statusStyle.label}
                          </span>
                        </td>

                        {/* Actions Menu */}
                        <td style={{ padding: '16px 20px', textAlign: 'center', position: 'relative' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuPaymentId(actionMenuPaymentId === p._id ? null : p._id);
                            }}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #E2E8F0',
                              background: '#FFFFFF',
                              color: '#64748B',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.2rem',
                              fontWeight: '700'
                            }}
                            className="payment-actions-menu-trigger"
                            id={`pay-action-btn-${p._id}`}
                          >
                            ⋮
                          </button>

                          {/* Dropdown Menu */}
                          {actionMenuPaymentId === p._id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                position: 'absolute',
                                right: '20px',
                                top: '48px',
                                background: '#FFFFFF',
                                borderRadius: '10px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                zIndex: 100,
                                minWidth: '180px',
                                overflow: 'hidden',
                                textAlign: 'left'
                              }}
                            >
                              <button
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setSubView('details');
                                  setActionMenuPaymentId(null);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '10px 16px',
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#1E293B',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  cursor: 'pointer',
                                  textAlign: 'left'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                              >
                                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>View Details</span>
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setSubView('invoice');
                                  setActionMenuPaymentId(null);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '10px 16px',
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#0D9488',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  cursor: 'pointer',
                                  textAlign: 'left'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                              >
                                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24-1.077-.32-2.2-.24-3.329m0 0a8.25 8.25 0 0113.803-3.7l3.18 3.182m0 0v-4.5m0 4.5h-4.5M10.5 2.25H5.25A2.25 2.25 0 003 4.5v15a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 19.5v-5.25" />
                                </svg>
                                <span>View / Print Invoice</span>
                              </button>

                              <button
                                onClick={() => {
                                  handleSendReceipt(p);
                                  setActionMenuPaymentId(null);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '10px 16px',
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#475569',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  cursor: 'pointer',
                                  textAlign: 'left'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                              >
                                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                </svg>
                                <span>Send Receipt</span>
                              </button>

                              {p.status !== 'Refunded' && (
                                <button
                                  onClick={() => {
                                    setActionMenuPaymentId(null);
                                    handleOpenRefundModal(p);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: '#DC2626',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    borderTop: '1px solid #F1F5F9',
                                    textAlign: 'left'
                                  }}
                                  onMouseOver={(e) => e.currentTarget.style.background = '#FEF2F2'}
                                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                                  </svg>
                                  <span>Refund Payment</span>
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div
            style={{
              padding: '16px 24px',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#F8FAFC',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div style={{ fontSize: '0.86rem', color: '#64748B' }}>
              Showing <strong style={{ color: '#0F172A' }}>{paginatedPayments.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong> to{' '}
              <strong style={{ color: '#0F172A' }}>{Math.min(currentPage * itemsPerPage, filteredPayments.length)}</strong> of{' '}
              <strong style={{ color: '#0F172A' }}>{filteredPayments.length}</strong> payments
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: currentPage === 1 ? '#94A3B8' : '#334155',
                  fontSize: '0.84rem',
                  fontWeight: '600',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(pNum => (
                <button
                  key={pNum}
                  onClick={() => setCurrentPage(pNum)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    border: currentPage === pNum ? 'none' : '1px solid #CBD5E1',
                    background: currentPage === pNum ? '#0D9488' : '#FFFFFF',
                    color: currentPage === pNum ? '#FFFFFF' : '#334155',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {pNum}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: currentPage === totalPages ? '#94A3B8' : '#334155',
                  fontSize: '0.84rem',
                  fontWeight: '600',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER MODALS
  // -------------------------------------------------------------
  const renderModals = () => {
    return (
      <>
        {/* SCREEN 2: ADVANCED FILTER DRAWER */}
        {showFilterDrawer && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.45)',
              backdropFilter: 'blur(3px)',
              zIndex: 1000,
              display: 'flex',
              justifyContent: 'flex-end',
              animation: 'fadeIn 0.2s ease'
            }}
            onClick={() => setShowFilterDrawer(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '420px',
                height: '100%',
                background: '#FFFFFF',
                boxShadow: '-8px 0 25px rgba(0,0,0,0.15)',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="20" height="20" fill="none" stroke="#0D9488" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
                  </svg>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>Filter Payments</h2>
                </div>
                <button
                  onClick={() => setShowFilterDrawer(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#94A3B8', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Date Range
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <span style={{ fontSize: '0.74rem', color: '#64748B' }}>From</span>
                      <input
                        type="date"
                        value={filterStartDate}
                        onChange={(e) => setFilterStartDate(e.target.value)}
                        style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.82rem' }}
                      />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.74rem', color: '#64748B' }}>To</span>
                      <input
                        type="date"
                        value={filterEndDate}
                        onChange={(e) => setFilterEndDate(e.target.value)}
                        style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.82rem' }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Payment Method
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['Online (UPI)', 'Cash', 'Card', 'Online (NetBanking)', 'Wallet'].map((m) => {
                      const checked = filterSelectedMethods.includes(m);
                      return (
                        <label key={m} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) setFilterSelectedMethods([...filterSelectedMethods, m]);
                              else setFilterSelectedMethods(filterSelectedMethods.filter(item => item !== m));
                            }}
                          />
                          <span>{m}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Payment Status
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['Completed', 'Pending', 'Refunded', 'Failed'].map((s) => {
                      const checked = filterSelectedStatuses.includes(s);
                      return (
                        <label key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) setFilterSelectedStatuses([...filterSelectedStatuses, s]);
                              else setFilterSelectedStatuses(filterSelectedStatuses.filter(item => item !== s));
                            }}
                          />
                          <span>{s}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Filter by Service
                  </label>
                  <select
                    value={filterService}
                    onChange={(e) => setFilterService(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.86rem', color: '#334155' }}
                  >
                    <option value="">All Services</option>
                    {branchServices.map(s => (
                      <option key={s._id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Filter by Therapist
                  </label>
                  <select
                    value={filterTherapist}
                    onChange={(e) => setFilterTherapist(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.86rem', color: '#334155' }}
                  >
                    <option value="">All Therapists</option>
                    {branchTherapists.map(t => (
                      <option key={t._id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                    Amount Range (INR)
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      type="number"
                      placeholder="Min ₹"
                      value={filterMinAmount}
                      onChange={(e) => setFilterMinAmount(e.target.value)}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.82rem' }}
                    />
                    <input
                      type="number"
                      placeholder="Max ₹"
                      value={filterMaxAmount}
                      onChange={(e) => setFilterMaxAmount(e.target.value)}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.82rem' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginTop: '16px', display: 'flex', gap: '10px' }}>
                <button
                  onClick={resetAdvancedFilters}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', cursor: 'pointer' }}
                >
                  Reset All
                </button>
                <button
                  onClick={() => setShowFilterDrawer(false)}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 5: REFUND PAYMENT MODAL */}
        {showRefundModal && refundPaymentTarget && (
          <div
            id="carestack-refund-modal-backdrop"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.5)',
              backdropFilter: 'blur(3px)',
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setShowRefundModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                maxWidth: '520px',
                width: '100%',
                padding: '28px 32px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.18)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>Refund Payment</h2>
                </div>
                <button
                  onClick={() => setShowRefundModal(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#94A3B8', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Patient:</span>
                  <span style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.88rem' }}>
                    {refundPaymentTarget.patientNameSnapshot || refundPaymentTarget.patient?.name || 'Patient'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Invoice #:</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F172A', fontSize: '0.86rem' }}>
                    {refundPaymentTarget.invoiceNumber || refundPaymentTarget.paymentId}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Original Amount:</span>
                  <span style={{ fontWeight: '800', color: '#0D9488', fontSize: '0.96rem' }}>
                    {formatINR(refundPaymentTarget.amount)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleProcessRefund} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Refund Amount (INR)*
                  </label>
                  <input
                    type="number"
                    max={refundPaymentTarget.amount}
                    min={1}
                    value={refundAmountInput}
                    onChange={(e) => setRefundAmountInput(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.95rem', fontWeight: '700', color: '#0F172A' }}
                  />
                  <span style={{ fontSize: '0.74rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Max refundable amount: {formatINR(refundPaymentTarget.amount)}
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Refund Reason*
                  </label>
                  <select
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', color: '#334155' }}
                  >
                    <option value="Patient Request">Patient Request</option>
                    <option value="Appointment Cancelled">Appointment Cancelled</option>
                    <option value="Service Dissatisfaction">Service Dissatisfaction</option>
                    <option value="Duplicate Payment">Duplicate Payment</option>
                    <option value="Doctor Unavailable">Doctor Unavailable</option>
                    <option value="Billing Error">Billing Error</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Refund Notes / Audit Reason
                  </label>
                  <textarea
                    rows="3"
                    placeholder="e.g. Patient requested cancellation 3 hours before appointment slot..."
                    value={refundNotes}
                    onChange={(e) => setRefundNotes(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                  />
                </div>

                <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', padding: '12px 14px', fontSize: '0.8rem', color: '#92400E', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1rem' }}>⚠️</span>
                  <span>
                    <strong>Warning:</strong> Processing a refund will change this invoice status to <strong>'Refunded'</strong> and revert associated appointment payment. This action cannot be reversed.
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowRefundModal(false)}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingRefund}
                    style={{
                      flex: 1.5,
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#DC2626',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: isProcessingRefund ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isProcessingRefund ? 'Processing...' : 'Confirm & Process Refund'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* RECORD PAYMENT MODAL */}
        {showRecordModal && (
          <div
            id="carestack-record-payment-modal-backdrop"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.5)',
              backdropFilter: 'blur(3px)',
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setShowRecordModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                maxWidth: '540px',
                width: '100%',
                padding: '28px 32px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.18)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#E6F4F2', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>Record New Payment</h2>
                </div>
                <button
                  onClick={() => setShowRecordModal(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#94A3B8', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRecordPaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {pendingAppointments.length > 0 && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Select Pending Appointment
                    </label>
                    <select
                      value={recordForm.appointmentId}
                      onChange={(e) => {
                        const apptId = e.target.value;
                        const appt = pendingAppointments.find(a => a._id === apptId);
                        if (appt) {
                          setRecordForm({
                            ...recordForm,
                            appointmentId: appt._id,
                            patientId: appt.patient?._id || '',
                            serviceName: appt.service?.name || '',
                            therapistName: appt.therapist?.name || '',
                            amount: appt.fee || appt.service?.basePrice || 1000
                          });
                        } else {
                          setRecordForm({ ...recordForm, appointmentId: '' });
                        }
                      }}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem', color: '#334155' }}
                    >
                      <option value="">Manual Entry (No linked appointment)</option>
                      {pendingAppointments.map(a => (
                        <option key={a._id} value={a._id}>
                          {a.patient?.name || 'Patient'} • {a.service?.name || 'Therapy'} ({formatINR(a.fee || 1000)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Service Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Physiotherapy"
                      value={recordForm.serviceName}
                      onChange={(e) => setRecordForm({ ...recordForm, serviceName: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Consulting Therapist
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Priya Mehta"
                      value={recordForm.therapistName}
                      onChange={(e) => setRecordForm({ ...recordForm, therapistName: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Total Amount (INR)*
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={recordForm.amount}
                      onChange={(e) => setRecordForm({ ...recordForm, amount: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.95rem', fontWeight: '700', color: '#0F172A' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Payment Mode*
                    </label>
                    <select
                      value={recordForm.method}
                      onChange={(e) => setRecordForm({ ...recordForm, method: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem', color: '#334155' }}
                    >
                      <option value="Online (UPI)">Online (UPI)</option>
                      <option value="Cash">Cash (Front Desk)</option>
                      <option value="Card">Card (POS Swiper)</option>
                      <option value="Online (NetBanking)">NetBanking</option>
                      <option value="Wallet">Wallet</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Transaction / Reference ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UPI987654321 or POS-8472"
                    value={recordForm.transactionId}
                    onChange={(e) => setRecordForm({ ...recordForm, transactionId: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Internal Notes
                  </label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Collected cash at Varanasi reception..."
                    value={recordForm.notes}
                    onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowRecordModal(false)}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isRecordingPayment}
                    style={{
                      flex: 1.5,
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#0D9488',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: isRecordingPayment ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isRecordingPayment ? 'Recording...' : 'Record Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  };

  // -------------------------------------------------------------
  // ROOT COMPONENT RETURN
  // -------------------------------------------------------------
  return (
    <div style={{ minHeight: '100%', width: '100%', position: 'relative' }}>
      {subView === 'list' && renderListView()}
      {subView === 'details' && renderDetailsView()}
      {subView === 'invoice' && renderInvoiceView()}
      {subView === 'reports' && renderReportsView()}

      {/* Global Modals rendered on top of active view */}
      {renderModals()}
    </div>
  );
}
