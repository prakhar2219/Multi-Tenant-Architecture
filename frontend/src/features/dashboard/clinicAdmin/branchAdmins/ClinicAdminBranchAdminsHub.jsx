import React, { useState, useEffect } from 'react';
import './ClinicAdminBranchAdmins.css';

const DEFAULT_ADMINS = [
  {
    _id: 'ba-1',
    name: 'Rahul Sharma',
    email: 'rahul@carestack.com',
    phone: '+91 98765 43210',
    status: 'Active',
    lastLogin: '2026-09-18T10:30:00.000Z',
    branch: {
      _id: 'br-1',
      name: 'Varanasi Branch',
      code: 'VAR-001',
      city: 'Varanasi',
      address: '123, Civil Lines, Varanasi, Uttar Pradesh - 221001',
      phone: '+91 87654 32109'
    }
  },
  {
    _id: 'ba-2',
    name: 'Priya Gupta',
    email: 'priya@carestack.com',
    phone: '+91 87654 32109',
    status: 'Active',
    lastLogin: '2026-09-17T16:12:00.000Z',
    branch: {
      _id: 'br-2',
      name: 'Raipur Branch',
      code: 'RAI-002',
      city: 'Raipur',
      address: '45, VIP Road, Raipur, Chhattisgarh - 492001',
      phone: '+91 76543 21098'
    }
  },
  {
    _id: 'ba-3',
    name: 'Amit Verma',
    email: 'amit@carestack.com',
    phone: '+91 99887 66554',
    status: 'Active',
    lastLogin: '2026-09-16T11:05:00.000Z',
    branch: {
      _id: 'br-3',
      name: 'Delhi Branch',
      code: 'DEL-003',
      city: 'New Delhi',
      address: '88, Connaught Place, New Delhi - 110001',
      phone: '+91 98765 43210'
    }
  },
  {
    _id: 'ba-4',
    name: 'Neha Kapoor',
    email: 'neha@carestack.com',
    phone: '+91 91234 56789',
    status: 'Active',
    lastLogin: '2026-09-15T09:48:00.000Z',
    branch: {
      _id: 'br-4',
      name: 'Mumbai Branch',
      code: 'MUM-004',
      city: 'Mumbai',
      address: '12, Marine Drive, Nariman Point, Mumbai - 400001',
      phone: '+91 91234 56789'
    }
  }
];

export default function ClinicAdminBranchAdminsHub({
  branches = [],
  user = null
}) {
  // Navigation State
  const [subView, setSubView] = useState('list'); // 'list' | 'add' | 'edit' | 'details'
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview'); // 'Overview' | 'Branch' | 'Activity'
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Modals
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [adminToModify, setAdminToModify] = useState(null);
  const [reassignBranchId, setReassignBranchId] = useState('');

  // Data & Filters State
  const [admins, setAdmins] = useState(DEFAULT_ADMINS);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Form State (Add / Edit)
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhoneCountry, setFormPhoneCountry] = useState('+91');
  const [formPhoneNum, setFormPhoneNum] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formBranchId, setFormBranchId] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  const [showPassword, setShowPassword] = useState(false);

  // API Call Helper
  const apiCall = async (endpoint, options = {}) => {
    try {
      const token = localStorage.getItem('token');
      const url = endpoint.startsWith('http') ? endpoint : `http://localhost:5000${endpoint}`;
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          ...(options.headers || {})
        }
      });
      return await res.json();
    } catch (e) {
      console.error('API call error:', e);
      return null;
    }
  };

  // Fetch branch admins from backend
  const fetchAdmins = async () => {
    const res = await apiCall('/api/v1/clinics/branch-admins');
    if (res?.data && res.data.length > 0) {
      setAdmins(res.data);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Close open action menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.ca-ba-action-wrap')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // KPI Calculations
  const totalAdminsCount = admins.length;
  const activeAdminsCount = admins.filter(a => a.status === 'Active').length;
  const inactiveAdminsCount = admins.filter(a => a.status === 'Inactive').length;
  const branchesAssignedCount = new Set(admins.filter(a => a.branch).map(a => a.branch._id || a.branch)).size;

  // Filtered List
  const filteredAdmins = admins.filter(a => {
    const branchName = a.branch?.name || (typeof a.branch === 'string' ? a.branch : '');
    const matchesSearch =
      (a.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      branchName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBranch =
      branchFilter === 'All' ||
      (a.branch?._id && a.branch._id === branchFilter) ||
      (a.branch?.name && a.branch.name === branchFilter);

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && a.status === 'Active') ||
      (statusFilter === 'Inactive' && a.status === 'Inactive');

    return matchesSearch && matchesBranch && matchesStatus;
  });

  // Date Formatter
  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'Sep 18, 2026 10:30 AM';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${datePart} ${timePart}`;
    } catch {
      return dateStr;
    }
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return 'Jan 10, 2026';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'Jan 10, 2026';
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Jan 10, 2026';
    }
  };

  // Open Add Form
  const handleOpenAdd = () => {
    setFormName('');
    setFormEmail('');
    setFormPhoneCountry('+91');
    setFormPhoneNum('');
    setFormPassword('');
    setFormBranchId(branches[0]?._id || '');
    setFormStatus('Active');
    setSubView('add');
  };

  // Open Edit Form
  const handleOpenEdit = (admin) => {
    setSelectedAdmin(admin);
    setFormName(admin.name || '');
    setFormEmail(admin.email || '');
    const phone = admin.phone || '';
    if (phone.startsWith('+91')) {
      setFormPhoneCountry('+91');
      setFormPhoneNum(phone.replace('+91', '').trim());
    } else if (phone.startsWith('+1')) {
      setFormPhoneCountry('+1');
      setFormPhoneNum(phone.replace('+1', '').trim());
    } else {
      setFormPhoneCountry('+91');
      setFormPhoneNum(phone);
    }
    setFormPassword('');
    setFormBranchId(admin.branch?._id || admin.branch || '');
    setFormStatus(admin.status || 'Active');
    setSubView('edit');
    setActiveMenuId(null);
  };

  // Open Details View
  const handleOpenDetails = (admin) => {
    setSelectedAdmin(admin);
    setActiveTab('Overview');
    setSubView('details');
    setActiveMenuId(null);
  };

  // Open Reassign Modal
  const handleOpenReassign = (admin) => {
    setAdminToModify(admin);
    setReassignBranchId('');
    setShowReassignModal(true);
    setActiveMenuId(null);
  };

  // Open Deactivate Modal
  const handleOpenDeactivate = (admin) => {
    setAdminToModify(admin);
    setShowDeactivateModal(true);
    setActiveMenuId(null);
  };

  // Submit Create Admin
  const handleSubmitCreate = async (e) => {
    e.preventDefault();
    const payload = {
      name: formName,
      email: formEmail,
      phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
      password: formPassword,
      branchId: formBranchId,
      status: formStatus
    };

    try {
      const res = await apiCall('/api/v1/clinics/branch-admins', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res?.data) {
        setAdmins(prev => [res.data, ...prev]);
      } else {
        // Fallback local add
        const selectedBranchObj = branches.find(b => b._id === formBranchId) || {
          _id: formBranchId,
          name: 'Assigned Branch',
          code: 'VAR-001'
        };
        const newAdmin = {
          _id: `ba-${Date.now()}`,
          name: formName,
          email: formEmail,
          phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
          status: formStatus,
          lastLogin: new Date().toISOString(),
          branch: selectedBranchObj
        };
        setAdmins(prev => [newAdmin, ...prev]);
      }
      setSubView('list');
    } catch (err) {
      console.error('Error creating branch admin:', err);
      alert('Error creating branch admin: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Update Admin
  const handleSubmitUpdate = async (e) => {
    e.preventDefault();
    if (!selectedAdmin) return;

    const payload = {
      name: formName,
      email: formEmail,
      phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
      branchId: formBranchId,
      status: formStatus
    };
    if (formPassword && formPassword.trim().length >= 6) {
      payload.password = formPassword;
    }

    try {
      const res = await apiCall(`/api/v1/clinics/branch-admins/${selectedAdmin._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });

      if (res?.data) {
        setAdmins(prev => prev.map(a => a._id === selectedAdmin._id ? res.data : a));
        setSelectedAdmin(res.data);
      } else {
        const selectedBranchObj = branches.find(b => b._id === formBranchId) || selectedAdmin.branch;
        const updated = {
          ...selectedAdmin,
          name: formName,
          email: formEmail,
          phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
          status: formStatus,
          branch: selectedBranchObj
        };
        setAdmins(prev => prev.map(a => a._id === selectedAdmin._id ? updated : a));
        setSelectedAdmin(updated);
      }
      setSubView('details');
    } catch (err) {
      console.error('Error updating branch admin:', err);
      alert('Error updating branch admin: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Reassign Branch
  const handleConfirmReassign = async () => {
    if (!adminToModify || !reassignBranchId) return;

    try {
      const res = await apiCall(`/api/v1/clinics/branch-admins/${adminToModify._id}/branch`, {
        method: 'PATCH',
        body: JSON.stringify({ branchId: reassignBranchId })
      });

      const newBranchObj = branches.find(b => b._id === reassignBranchId);

      if (res?.data) {
        setAdmins(prev => prev.map(a => a._id === adminToModify._id ? res.data : a));
        if (selectedAdmin && selectedAdmin._id === adminToModify._id) {
          setSelectedAdmin(res.data);
        }
      } else {
        const updated = {
          ...adminToModify,
          branch: newBranchObj || { _id: reassignBranchId, name: 'Reassigned Branch', code: 'NEW-001' }
        };
        setAdmins(prev => prev.map(a => a._id === adminToModify._id ? updated : a));
        if (selectedAdmin && selectedAdmin._id === adminToModify._id) {
          setSelectedAdmin(updated);
        }
      }

      setShowReassignModal(false);
      setAdminToModify(null);
    } catch (err) {
      console.error('Error reassigning branch admin:', err);
      alert('Error reassigning branch: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Toggle Status
  const handleConfirmToggleStatus = async () => {
    if (!adminToModify) return;
    const targetStatus = adminToModify.status === 'Active' ? 'Inactive' : 'Active';

    try {
      const res = await apiCall(`/api/v1/clinics/branch-admins/${adminToModify._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: targetStatus })
      });

      if (res?.data) {
        setAdmins(prev => prev.map(a => a._id === adminToModify._id ? res.data : a));
        if (selectedAdmin && selectedAdmin._id === adminToModify._id) {
          setSelectedAdmin(res.data);
        }
      } else {
        const updated = { ...adminToModify, status: targetStatus };
        setAdmins(prev => prev.map(a => a._id === adminToModify._id ? updated : a));
        if (selectedAdmin && selectedAdmin._id === adminToModify._id) {
          setSelectedAdmin(updated);
        }
      }

      setShowDeactivateModal(false);
      setAdminToModify(null);
    } catch (err) {
      console.error('Error toggling branch admin status:', err);
      alert('Error updating status: ' + (err.message || 'Unknown error'));
    }
  };

  // ==========================================================================
  // 1. LIST VIEW
  // ==========================================================================
  if (subView === 'list') {
    return (
      <div className="ca-ba-container">
        {/* Top Header */}
        <div className="ca-ba-header">
          <div>
            <h1 className="ca-ba-title">Branch Admin Management</h1>
            <p className="ca-ba-subtitle">Manage branch administrators and their branch assignments.</p>
          </div>
          <button className="ca-ba-btn-primary" onClick={handleOpenAdd}>
            + Add Branch Admin
          </button>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="ca-ba-metrics-grid">
          <div className="ca-ba-metric-card">
            <div className="ca-ba-metric-icon-wrap" style={{ background: '#eff6ff', color: '#2563eb' }}>
              👥
            </div>
            <div className="ca-ba-metric-info">
              <span className="ca-ba-metric-val">{totalAdminsCount}</span>
              <span className="ca-ba-metric-lbl">Total Branch Admins</span>
            </div>
          </div>

          <div className="ca-ba-metric-card">
            <div className="ca-ba-metric-icon-wrap" style={{ background: '#ecfdf5', color: '#059669' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div className="ca-ba-metric-info">
              <span className="ca-ba-metric-val">{activeAdminsCount}</span>
              <span className="ca-ba-metric-lbl">Active</span>
            </div>
          </div>

          <div className="ca-ba-metric-card">
            <div className="ca-ba-metric-icon-wrap" style={{ background: '#fef2f2', color: '#dc2626' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
            </div>
            <div className="ca-ba-metric-info">
              <span className="ca-ba-metric-val">{inactiveAdminsCount}</span>
              <span className="ca-ba-metric-lbl">Inactive</span>
            </div>
          </div>

          <div className="ca-ba-metric-card">
            <div className="ca-ba-metric-icon-wrap" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
              📍
            </div>
            <div className="ca-ba-metric-info">
              <span className="ca-ba-metric-val">{branchesAssignedCount}</span>
              <span className="ca-ba-metric-lbl">Branches Assigned</span>
            </div>
          </div>
        </div>

        {/* Toolbar: Search + Dual Filters */}
        <div className="ca-ba-toolbar">
          <div className="ca-ba-search-box">
            <span className="ca-ba-search-icon">🔍</span>
            <input
              type="text"
              className="ca-ba-search-input"
              placeholder="Search by name, email or branch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="ca-ba-filters">
            <select
              className="ca-ba-select"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
            >
              <option value="All">All Branches</option>
              {branches.map(b => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>

            <select
              className="ca-ba-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Admin Data Table */}
        <div className="ca-ba-table-card">
          <table className="ca-ba-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Last Login</th>
                <th style={{ width: '60px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                    No branch administrators match your search or filters.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((admin, idx) => (
                  <tr key={admin._id || idx}>
                    <td style={{ color: '#94a3b8', fontWeight: '500' }}>{idx + 1}</td>
                    <td>
                      <div className="ca-ba-user-cell" onClick={() => handleOpenDetails(admin)}>
                        <div className="ca-ba-avatar">
                          {admin.avatar ? (
                            <img src={admin.avatar} alt={admin.name} />
                          ) : (
                            <span>{admin.name?.substring(0, 2).toUpperCase() || 'BA'}</span>
                          )}
                        </div>
                        <span className="ca-ba-user-name">{admin.name}</span>
                      </div>
                    </td>
                    <td style={{ color: '#64748b' }}>{admin.email}</td>
                    <td style={{ color: '#64748b' }}>{admin.phone || '+91 98765 43210'}</td>
                    <td style={{ color: '#0f172a', fontWeight: '500' }}>
                      {admin.branch?.name || (typeof admin.branch === 'string' ? admin.branch : 'Unassigned')}
                    </td>
                    <td>
                      <span className={admin.status === 'Active' ? 'ca-ba-badge-active' : 'ca-ba-badge-inactive'}>
                        <span
                          className="ca-ba-status-dot"
                          style={{ background: admin.status === 'Active' ? '#059669' : '#dc2626' }}
                        ></span>
                        {admin.status || 'Active'}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                      {formatDateTime(admin.lastLogin)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div className="ca-ba-action-wrap">
                        <button
                          className="ca-ba-dots-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === admin._id ? null : admin._id);
                          }}
                        >
                          ⋮
                        </button>
                        {activeMenuId === admin._id && (
                          <div className="ca-ba-dropdown">
                            <button
                              className="ca-ba-dropdown-item"
                              onClick={() => handleOpenDetails(admin)}
                            >
                              👁️ View Details
                            </button>
                            <button
                              className="ca-ba-dropdown-item"
                              onClick={() => handleOpenEdit(admin)}
                            >
                              ✏️ Edit Admin
                            </button>
                            <button
                              className="ca-ba-dropdown-item"
                              onClick={() => handleOpenReassign(admin)}
                            >
                              🔄 Change Branch
                            </button>
                            <button
                              className="ca-ba-dropdown-item text-danger"
                              onClick={() => handleOpenDeactivate(admin)}
                            >
                              {admin.status === 'Active' ? '⏸️ Deactivate Admin' : '▶️ Activate Admin'}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Footer */}
          <div className="ca-ba-pagination">
            <span>Showing 1 to {filteredAdmins.length} of {admins.length} admins</span>
            <div className="ca-ba-page-controls">
              <button className="ca-ba-page-btn" disabled>&lt;</button>
              <button className="ca-ba-page-btn active">1</button>
              <button className="ca-ba-page-btn" disabled>&gt;</button>
            </div>
          </div>
        </div>

        {/* Shared Reassign Branch Modal */}
        {showReassignModal && adminToModify && (
          <div className="ca-ba-modal-overlay">
            <div className="ca-ba-modal-card">
              <button className="ca-ba-modal-close" onClick={() => setShowReassignModal(false)}>✕</button>
              <h3 className="ca-ba-modal-title">Change Branch Assignment</h3>
              <p className="ca-ba-modal-subtitle">Select a new branch for {adminToModify.name}.</p>

              <div className="ca-ba-info-banner">
                <span style={{ fontSize: '1rem' }}>ℹ️</span>
                <span>The admin will get access to the selected branch and will no longer have access to the current branch.</span>
              </div>

              <div>
                <label className="ca-ba-label">Current Branch</label>
                <div className="ca-ba-current-branch-box">
                  <div className="ca-ba-current-branch-icon">🏢</div>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.9rem' }}>
                      {adminToModify.branch?.name || 'Varanasi Branch'}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                      {adminToModify.branch?.code || 'VAR-001'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">New Branch *</label>
                <select
                  className="ca-ba-select"
                  style={{ width: '100%' }}
                  value={reassignBranchId}
                  onChange={(e) => setReassignBranchId(e.target.value)}
                  required
                >
                  <option value="">Select branch</option>
                  {branches
                    .filter(b => b._id !== (adminToModify.branch?._id || adminToModify.branch))
                    .map(b => (
                      <option key={b._id} value={b._id}>{b.name} ({b.code || 'CODE'})</option>
                    ))}
                </select>
              </div>

              <div className="ca-ba-form-actions" style={{ marginTop: '20px' }}>
                <button type="button" className="ca-ba-btn-cancel" onClick={() => setShowReassignModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="ca-ba-btn-primary"
                  onClick={handleConfirmReassign}
                  disabled={!reassignBranchId}
                >
                  Update Branch
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Shared Deactivate / Activate Modal */}
        {showDeactivateModal && adminToModify && (
          <div className="ca-ba-modal-overlay">
            <div className="ca-ba-modal-card">
              <button className="ca-ba-modal-close" onClick={() => setShowDeactivateModal(false)}>✕</button>
              <h3 className="ca-ba-modal-title">
                {adminToModify.status === 'Active' ? 'Deactivate Branch Admin' : 'Activate Branch Admin'}
              </h3>
              <p className="ca-ba-modal-subtitle">
                Are you sure you want to {adminToModify.status === 'Active' ? 'deactivate' : 'activate'} <strong>{adminToModify.name}</strong>?
              </p>
              <div className="ca-ba-info-banner">
                <span style={{ fontSize: '1rem' }}>⚠️</span>
                <span>
                  {adminToModify.status === 'Active'
                    ? 'Deactivating will disable this administrator\'s login access. Their branch and records remain intact.'
                    : 'Activating will restore login privileges for this branch administrator.'}
                </span>
              </div>
              <div className="ca-ba-form-actions" style={{ marginTop: '20px' }}>
                <button type="button" className="ca-ba-btn-cancel" onClick={() => setShowDeactivateModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={adminToModify.status === 'Active' ? 'ca-ba-btn-danger' : 'ca-ba-btn-primary'}
                  onClick={handleConfirmToggleStatus}
                >
                  {adminToModify.status === 'Active' ? 'Deactivate Admin' : 'Activate Admin'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 2. ADD BRANCH ADMIN VIEW
  // ==========================================================================
  if (subView === 'add') {
    return (
      <div className="ca-ba-container">
        <button className="ca-ba-back-link" onClick={() => setSubView('list')}>
          &larr; Back to Branch Admins
        </button>

        <div className="ca-ba-header">
          <div>
            <h1 className="ca-ba-title">Add Branch Admin</h1>
            <p className="ca-ba-subtitle">Create a new branch admin account.</p>
          </div>
        </div>

        <form onSubmit={handleSubmitCreate}>
          <div className="ca-ba-form-grid">
            {/* Left Column */}
            <div className="ca-ba-card">
              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Full Name *</label>
                <input
                  type="text"
                  className="ca-ba-input"
                  placeholder="e.g. Rahul Sharma"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Phone *</label>
                <div className="ca-ba-phone-group">
                  <select
                    className="ca-ba-country-select"
                    value={formPhoneCountry}
                    onChange={(e) => setFormPhoneCountry(e.target.value)}
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                  </select>
                  <input
                    type="text"
                    className="ca-ba-input"
                    placeholder="e.g. 98765 43210"
                    value={formPhoneNum}
                    onChange={(e) => setFormPhoneNum(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Assign Branch *</label>
                <select
                  className="ca-ba-select"
                  style={{ width: '100%' }}
                  value={formBranchId}
                  onChange={(e) => setFormBranchId(e.target.value)}
                  required
                >
                  <option value="">Select branch</option>
                  {branches.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="ca-ba-card">
              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Email *</label>
                <input
                  type="email"
                  className="ca-ba-input"
                  placeholder="e.g. rahul@carestack.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                />
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Password *</label>
                <div className="ca-ba-password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="ca-ba-input"
                    placeholder="Create a password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="ca-ba-toggle-eye"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Status</label>
                <div className="ca-ba-toggle-row">
                  <label className="ca-ba-switch">
                    <input
                      type="checkbox"
                      checked={formStatus === 'Active'}
                      onChange={(e) => setFormStatus(e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <span className="ca-ba-slider"></span>
                  </label>
                  <span style={{ fontSize: '0.88rem', fontWeight: '600', color: formStatus === 'Active' ? '#059669' : '#64748b' }}>
                    {formStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ca-ba-form-actions">
            <button type="button" className="ca-ba-btn-cancel" onClick={() => setSubView('list')}>
              Cancel
            </button>
            <button type="submit" className="ca-ba-btn-primary">
              Create Admin
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================================================
  // 3. EDIT BRANCH ADMIN VIEW
  // ==========================================================================
  if (subView === 'edit' && selectedAdmin) {
    return (
      <div className="ca-ba-container">
        <button className="ca-ba-back-link" onClick={() => setSubView('details')}>
          &larr; Back to Branch Admins
        </button>

        <div className="ca-ba-header">
          <div>
            <h1 className="ca-ba-title">Edit Branch Admin</h1>
            <p className="ca-ba-subtitle">Update branch admin information.</p>
          </div>
        </div>

        <form onSubmit={handleSubmitUpdate}>
          <div className="ca-ba-form-grid">
            {/* Left Column */}
            <div className="ca-ba-card">
              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Full Name *</label>
                <input
                  type="text"
                  className="ca-ba-input"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Phone *</label>
                <div className="ca-ba-phone-group">
                  <select
                    className="ca-ba-country-select"
                    value={formPhoneCountry}
                    onChange={(e) => setFormPhoneCountry(e.target.value)}
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                  </select>
                  <input
                    type="text"
                    className="ca-ba-input"
                    value={formPhoneNum}
                    onChange={(e) => setFormPhoneNum(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Assign Branch *</label>
                <select
                  className="ca-ba-select"
                  style={{ width: '100%' }}
                  value={formBranchId}
                  onChange={(e) => setFormBranchId(e.target.value)}
                  required
                >
                  <option value="">Select branch</option>
                  {branches.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="ca-ba-card">
              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Email *</label>
                <input
                  type="email"
                  className="ca-ba-input"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                />
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Password</label>
                <div className="ca-ba-password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="ca-ba-input"
                    placeholder="••••••••"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="ca-ba-toggle-eye"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Leave blank to keep current password
                </span>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">Status</label>
                <div className="ca-ba-toggle-row">
                  <label className="ca-ba-switch">
                    <input
                      type="checkbox"
                      checked={formStatus === 'Active'}
                      onChange={(e) => setFormStatus(e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <span className="ca-ba-slider"></span>
                  </label>
                  <span style={{ fontSize: '0.88rem', fontWeight: '600', color: formStatus === 'Active' ? '#059669' : '#64748b' }}>
                    {formStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ca-ba-form-actions">
            <button type="button" className="ca-ba-btn-cancel" onClick={() => setSubView('details')}>
              Cancel
            </button>
            <button type="submit" className="ca-ba-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================================================
  // 4. BRANCH ADMIN DETAILS VIEW
  // ==========================================================================
  if (subView === 'details' && selectedAdmin) {
    const branchName = selectedAdmin.branch?.name || (typeof selectedAdmin.branch === 'string' ? selectedAdmin.branch : 'Varanasi Branch');
    const branchCode = selectedAdmin.branch?.code || 'VAR-001';

    return (
      <div className="ca-ba-container">
        <button className="ca-ba-back-link" onClick={() => setSubView('list')}>
          &larr; Back to Branch Admins
        </button>

        {/* Profile Header Banner */}
        <div className="ca-ba-details-header">
          <div className="ca-ba-details-head-left">
            <div className="ca-ba-details-avatar-lg">
              {selectedAdmin.avatar ? (
                <img src={selectedAdmin.avatar} alt={selectedAdmin.name} />
              ) : (
                <span>{selectedAdmin.name?.substring(0, 2).toUpperCase() || 'BA'}</span>
              )}
            </div>
            <div>
              <div className="ca-ba-details-title-row">
                <h1 className="ca-ba-details-name">{selectedAdmin.name}</h1>
                <span className={selectedAdmin.status === 'Active' ? 'ca-ba-badge-active' : 'ca-ba-badge-inactive'}>
                  <span
                    className="ca-ba-status-dot"
                    style={{ background: selectedAdmin.status === 'Active' ? '#059669' : '#dc2626' }}
                  ></span>
                  {selectedAdmin.status || 'Active'}
                </span>
              </div>
              <div className="ca-ba-details-subline">
                Branch Admin &nbsp;|&nbsp; {branchName}
              </div>
              <div className="ca-ba-details-meta">
                <div className="ca-ba-details-meta-item">
                  <span>✉️</span> {selectedAdmin.email}
                </div>
                <div className="ca-ba-details-meta-item">
                  <span>📞</span> {selectedAdmin.phone || '+91 98765 43210'}
                </div>
                <div className="ca-ba-details-meta-item">
                  <span>🕒</span> Last login: {formatDateTime(selectedAdmin.lastLogin)}
                </div>
              </div>
            </div>
          </div>

          <div className="ca-ba-details-actions">
            <button className="ca-ba-btn-cancel" onClick={() => handleOpenEdit(selectedAdmin)}>
              Edit
            </button>
            <div className="ca-ba-action-wrap">
              <button
                className="ca-ba-btn-cancel"
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === 'details-more' ? null : 'details-more');
                }}
              >
                More ⌄
              </button>
              {activeMenuId === 'details-more' && (
                <div className="ca-ba-dropdown">
                  <button
                    className="ca-ba-dropdown-item"
                    onClick={() => handleOpenReassign(selectedAdmin)}
                  >
                    🔄 Change Branch
                  </button>
                  <button
                    className="ca-ba-dropdown-item text-danger"
                    onClick={() => handleOpenDeactivate(selectedAdmin)}
                  >
                    {selectedAdmin.status === 'Active' ? '⏸️ Deactivate Admin' : '▶️ Activate Admin'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="ca-ba-tabs-bar">
          {['Overview', 'Branch', 'Activity'].map((tab) => (
            <button
              key={tab}
              className={`ca-ba-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview Content */}
        {activeTab === 'Overview' && (
          <div>
            <div className="ca-ba-info-grid">
              {/* Personal Information */}
              <div className="ca-ba-info-card">
                <h3 className="ca-ba-info-title">Personal Information</h3>
                <div className="ca-ba-info-rows">
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">👤 Full Name</span>
                    <span className="ca-ba-info-val">{selectedAdmin.name}</span>
                  </div>
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">✉️ Email</span>
                    <span className="ca-ba-info-val" style={{ color: '#0D9488' }}>{selectedAdmin.email}</span>
                  </div>
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">📞 Phone</span>
                    <span className="ca-ba-info-val">{selectedAdmin.phone || '+91 98765 43210'}</span>
                  </div>
                </div>
              </div>

              {/* Branch Assignment */}
              <div className="ca-ba-info-card">
                <h3 className="ca-ba-info-title">Branch Assignment</h3>
                <div className="ca-ba-info-rows">
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">🏢 Branch</span>
                    <span className="ca-ba-info-val">{branchName}</span>
                  </div>
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">🏷️ Branch Code</span>
                    <span className="ca-ba-info-val">{branchCode}</span>
                  </div>
                  <div className="ca-ba-info-row">
                    <span className="ca-ba-info-label">📅 Assigned On</span>
                    <span className="ca-ba-info-val">{formatDateShort(selectedAdmin.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Status Card */}
            <div className="ca-ba-info-card" style={{ maxWidth: '680px' }}>
              <h3 className="ca-ba-info-title">Account Status</h3>
              <div className="ca-ba-info-rows">
                <div className="ca-ba-info-row">
                  <span className="ca-ba-info-label">🛡️ Status</span>
                  <span className={selectedAdmin.status === 'Active' ? 'ca-ba-badge-active' : 'ca-ba-badge-inactive'}>
                    <span
                      className="ca-ba-status-dot"
                      style={{ background: selectedAdmin.status === 'Active' ? '#059669' : '#dc2626' }}
                    ></span>
                    {selectedAdmin.status || 'Active'}
                  </span>
                </div>
                <div className="ca-ba-info-row">
                  <span className="ca-ba-info-label">🕒 Last Login</span>
                  <span className="ca-ba-info-val">{formatDateTime(selectedAdmin.lastLogin)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Branch Info */}
        {activeTab === 'Branch' && (
          <div className="ca-ba-info-card">
            <h3 className="ca-ba-info-title">Assigned Branch Overview</h3>
            <div className="ca-ba-info-rows">
              <div className="ca-ba-info-row">
                <span className="ca-ba-info-label">Branch Name</span>
                <span className="ca-ba-info-val">{branchName}</span>
              </div>
              <div className="ca-ba-info-row">
                <span className="ca-ba-info-label">Branch Code</span>
                <span className="ca-ba-info-val">{branchCode}</span>
              </div>
              <div className="ca-ba-info-row">
                <span className="ca-ba-info-label">Address</span>
                <span className="ca-ba-info-val">{selectedAdmin.branch?.address || '123, Civil Lines, Varanasi'}</span>
              </div>
              <div className="ca-ba-info-row">
                <span className="ca-ba-info-label">Branch Contact</span>
                <span className="ca-ba-info-val">{selectedAdmin.branch?.phone || '+91 87654 32109'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Activity Info */}
        {activeTab === 'Activity' && (
          <div className="ca-ba-info-card">
            <h3 className="ca-ba-info-title">Administrative Activity</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>
              All administrative operations performed by {selectedAdmin.name} are scoped strictly to {branchName}.
            </p>
          </div>
        )}

        {/* Modals in Details View */}
        {showReassignModal && adminToModify && (
          <div className="ca-ba-modal-overlay">
            <div className="ca-ba-modal-card">
              <button className="ca-ba-modal-close" onClick={() => setShowReassignModal(false)}>✕</button>
              <h3 className="ca-ba-modal-title">Change Branch Assignment</h3>
              <p className="ca-ba-modal-subtitle">Select a new branch for {adminToModify.name}.</p>

              <div className="ca-ba-info-banner">
                <span style={{ fontSize: '1rem' }}>ℹ️</span>
                <span>The admin will get access to the selected branch and will no longer have access to the current branch.</span>
              </div>

              <div>
                <label className="ca-ba-label">Current Branch</label>
                <div className="ca-ba-current-branch-box">
                  <div className="ca-ba-current-branch-icon">🏢</div>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.9rem' }}>
                      {adminToModify.branch?.name || 'Varanasi Branch'}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                      {adminToModify.branch?.code || 'VAR-001'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="ca-ba-form-group">
                <label className="ca-ba-label">New Branch *</label>
                <select
                  className="ca-ba-select"
                  style={{ width: '100%' }}
                  value={reassignBranchId}
                  onChange={(e) => setReassignBranchId(e.target.value)}
                  required
                >
                  <option value="">Select branch</option>
                  {branches
                    .filter(b => b._id !== (adminToModify.branch?._id || adminToModify.branch))
                    .map(b => (
                      <option key={b._id} value={b._id}>{b.name} ({b.code || 'CODE'})</option>
                    ))}
                </select>
              </div>

              <div className="ca-ba-form-actions" style={{ marginTop: '20px' }}>
                <button type="button" className="ca-ba-btn-cancel" onClick={() => setShowReassignModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="ca-ba-btn-primary"
                  onClick={handleConfirmReassign}
                  disabled={!reassignBranchId}
                >
                  Update Branch
                </button>
              </div>
            </div>
          </div>
        )}

        {showDeactivateModal && adminToModify && (
          <div className="ca-ba-modal-overlay">
            <div className="ca-ba-modal-card">
              <button className="ca-ba-modal-close" onClick={() => setShowDeactivateModal(false)}>✕</button>
              <h3 className="ca-ba-modal-title">
                {adminToModify.status === 'Active' ? 'Deactivate Branch Admin' : 'Activate Branch Admin'}
              </h3>
              <p className="ca-ba-modal-subtitle">
                Are you sure you want to {adminToModify.status === 'Active' ? 'deactivate' : 'activate'} <strong>{adminToModify.name}</strong>?
              </p>
              <div className="ca-ba-info-banner">
                <span style={{ fontSize: '1rem' }}>⚠️</span>
                <span>
                  {adminToModify.status === 'Active'
                    ? 'Deactivating will disable this administrator\'s login access. Their branch and records remain intact.'
                    : 'Activating will restore login privileges for this branch administrator.'}
                </span>
              </div>
              <div className="ca-ba-form-actions" style={{ marginTop: '20px' }}>
                <button type="button" className="ca-ba-btn-cancel" onClick={() => setShowDeactivateModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={adminToModify.status === 'Active' ? 'ca-ba-btn-danger' : 'ca-ba-btn-primary'}
                  onClick={handleConfirmToggleStatus}
                >
                  {adminToModify.status === 'Active' ? 'Deactivate Admin' : 'Activate Admin'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
