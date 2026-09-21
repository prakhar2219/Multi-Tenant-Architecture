import React, { useState, useEffect } from 'react';
import './ClinicAdminBranches.css';

export default function ClinicAdminBranchesHub({
  branches = [],
  staff = [],
  appointments = [],
  payments = [],
  apiFetch,
  setBranches,
  user
}) {
  // Navigation sub-view: 'list' | 'add' | 'details' | 'edit' | 'assign-admin'
  const [subView, setSubView] = useState('list');
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');

  // Search & Filter state for list
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Deactivate Modal state
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [branchToDeactivate, setBranchToDeactivate] = useState(null);
  const [deactivationReason, setDeactivationReason] = useState('');

  // Add / Edit Form State
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhoneCountry, setFormPhoneCountry] = useState('+91');
  const [formPhoneNum, setFormPhoneNum] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formPincode, setFormPincode] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLogo, setFormLogo] = useState('');
  const [formCoverImage, setFormCoverImage] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  const [formAdminId, setFormAdminId] = useState('');

  // Assign Admin search state
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [selectedNewAdminId, setSelectedNewAdminId] = useState('');

  // Branch Detail scoped data
  const [branchStaff, setBranchStaff] = useState([]);
  const [branchAppointments, setBranchAppointments] = useState([]);
  const [branchServices, setBranchServices] = useState([]);
  const [branchPayments, setBranchPayments] = useState([]);
  const [loadingScopedData, setLoadingScopedData] = useState(false);

  // Close open action menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.ca-action-menu-wrap')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Fetch scoped data when a branch is selected in details view
  useEffect(() => {
    if (selectedBranch && subView === 'details') {
      fetchBranchScopedData(selectedBranch._id);
    }
  }, [selectedBranch, subView]);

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

  const fetchBranchScopedData = async (branchId) => {
    setLoadingScopedData(true);
    try {
      const [staffRes, apptsRes, servRes, payRes] = await Promise.all([
        apiCall(`/api/v1/clinics/branches/${branchId}/staff`),
        apiCall(`/api/v1/clinics/branches/${branchId}/appointments`),
        apiCall(`/api/v1/clinics/branches/${branchId}/services`),
        apiCall(`/api/v1/clinics/branches/${branchId}/payments`)
      ]);

      if (staffRes?.data && staffRes.data.length > 0) {
        setBranchStaff(staffRes.data);
      } else {
        setBranchStaff(staff.filter(s => s.branch === branchId || s.branch?._id === branchId));
      }

      if (apptsRes?.data && apptsRes.data.length > 0) {
        setBranchAppointments(apptsRes.data);
      } else {
        setBranchAppointments(appointments.filter(a => a.branch === branchId || a.branch?._id === branchId));
      }

      if (servRes?.data) setBranchServices(servRes.data);

      if (payRes?.data && payRes.data.length > 0) {
        setBranchPayments(payRes.data);
      } else {
        setBranchPayments(payments.filter(p => p.branch === branchId || p.branch?._id === branchId));
      }
    } catch (err) {
      console.error('Error fetching branch scoped data:', err);
    } finally {
      setLoadingScopedData(false);
    }
  };

  // Metrics calculations
  const totalBranchesCount = branches.length;
  const activeBranchesCount = branches.filter(b => b.status === 'Active').length;
  const inactiveBranchesCount = branches.filter(b => b.status === 'Inactive').length;
  const uniqueCitiesCount = new Set(branches.map(b => b.city || b.address?.split(',')[1]?.trim() || 'Varanasi')).size;

  // Filtered branches list
  const filteredBranches = branches.filter(b => {
    const matchesSearch =
      (b.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.address || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && b.status === 'Active') ||
      (statusFilter === 'Inactive' && b.status === 'Inactive');

    return matchesSearch && matchesStatus;
  });

  // Open Add Branch form
  const handleOpenAdd = () => {
    setFormName('');
    setFormCode(`VAR-00${branches.length + 1}`);
    setFormEmail('');
    setFormPhoneCountry('+91');
    setFormPhoneNum('');
    setFormAddress('');
    setFormCity('');
    setFormState('');
    setFormPincode('');
    setFormWebsite('https://carestack.com');
    setFormDescription('');
    setFormLogo('/sidebar_logo.png');
    setFormCoverImage('');
    setFormStatus('Active');
    setFormAdminId('');
    setSubView('add');
  };

  // Open Edit Branch form
  const handleOpenEdit = (branch) => {
    setSelectedBranch(branch);
    setFormName(branch.name || '');
    setFormCode(branch.code || '');
    setFormEmail(branch.email || '');
    setFormPhoneCountry('+91');
    setFormPhoneNum((branch.phone || '').replace('+91', '').trim());
    setFormAddress(branch.address || '');
    setFormCity(branch.city || '');
    setFormState(branch.state || '');
    setFormPincode(branch.pincode || '');
    setFormWebsite(branch.website || '');
    setFormDescription(branch.description || '');
    setFormLogo(branch.logo || '/sidebar_logo.png');
    setFormCoverImage(branch.coverImage || '');
    setFormStatus(branch.status || 'Active');
    setFormAdminId(branch.branchAdmin?._id || branch.branchAdmin || '');
    setSubView('edit');
    setActiveMenuId(null);
  };

  // Open Details view
  const handleOpenDetails = (branch) => {
    setSelectedBranch(branch);
    setActiveTab('Overview');
    setSubView('details');
    setActiveMenuId(null);
  };

  // Open Assign Admin view
  const handleOpenAssignAdmin = (branch) => {
    setSelectedBranch(branch);
    setSelectedNewAdminId('');
    setAdminSearchTerm('');
    setSubView('assign-admin');
    setActiveMenuId(null);
  };

  // Open Deactivate Modal
  const handleOpenDeactivate = (branch) => {
    setBranchToDeactivate(branch);
    setDeactivationReason('');
    setShowDeactivateModal(true);
    setActiveMenuId(null);
  };

  // Submit Create Branch
  const handleSubmitCreateBranch = async (e) => {
    e.preventDefault();
    const branchPayload = {
      name: formName,
      code: formCode,
      email: formEmail,
      phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
      address: formAddress,
      city: formCity || 'Varanasi',
      state: formState || 'Uttar Pradesh',
      pincode: formPincode || '221001',
      website: formWebsite,
      description: formDescription,
      logo: formLogo || '/sidebar_logo.png',
      coverImage: formCoverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
      status: formStatus
    };

    try {
      const res = await apiCall('/api/v1/clinics/branches', {
        method: 'POST',
        body: JSON.stringify(branchPayload)
      });
      if (res?.data) {
        if (setBranches) setBranches(prev => [...prev, res.data]);
      }
      setSubView('list');
    } catch (err) {
      console.error('Error creating branch:', err);
      alert('Error creating branch: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Update Branch
  const handleSubmitUpdateBranch = async (e) => {
    e.preventDefault();
    if (!selectedBranch) return;

    const updatePayload = {
      name: formName,
      code: formCode,
      email: formEmail,
      phone: `${formPhoneCountry} ${formPhoneNum}`.trim(),
      address: formAddress,
      city: formCity,
      state: formState,
      pincode: formPincode,
      website: formWebsite,
      description: formDescription,
      logo: formLogo,
      coverImage: formCoverImage,
      status: formStatus
    };

    try {
      const res = await apiCall(`/api/v1/clinics/branches/${selectedBranch._id}`, {
        method: 'PUT',
        body: JSON.stringify(updatePayload)
      });
      if (res?.data) {
        if (setBranches) {
          setBranches(prev => prev.map(b => b._id === selectedBranch._id ? res.data : b));
        }
        setSelectedBranch(res.data);
      }
      setSubView('details');
    } catch (err) {
      console.error('Error updating branch:', err);
      alert('Error updating branch: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Assign Admin
  const handleSubmitAssignAdmin = async () => {
    if (!selectedBranch || !selectedNewAdminId) return;

    try {
      const res = await apiCall(`/api/v1/clinics/branches/${selectedBranch._id}/admin`, {
        method: 'PATCH',
        body: JSON.stringify({ adminId: selectedNewAdminId })
      });
      if (res?.data) {
        if (setBranches) {
          setBranches(prev => prev.map(b => b._id === selectedBranch._id ? res.data : b));
        }
        setSelectedBranch(res.data);
      }
      setSubView('details');
    } catch (err) {
      console.error('Error assigning branch admin:', err);
      alert('Error assigning admin: ' + (err.message || 'Unknown error'));
    }
  };

  // Submit Deactivate / Activate
  const handleConfirmDeactivate = async () => {
    if (!branchToDeactivate) return;
    const targetStatus = branchToDeactivate.status === 'Active' ? 'Inactive' : 'Active';

    try {
      const res = await apiCall(`/api/v1/clinics/branches/${branchToDeactivate._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: targetStatus, reason: deactivationReason })
      });
      if (res?.data) {
        if (setBranches) {
          setBranches(prev => prev.map(b => b._id === branchToDeactivate._id ? res.data : b));
        }
        if (selectedBranch && selectedBranch._id === branchToDeactivate._id) {
          setSelectedBranch(res.data);
        }
      }
      setShowDeactivateModal(false);
      setBranchToDeactivate(null);
    } catch (err) {
      console.error('Error toggling branch status:', err);
      alert('Error toggling branch status: ' + (err.message || 'Unknown error'));
    }
  };

  // Helper for admin display name / email
  const getAdminDisplay = (branch) => {
    if (branch.branchAdmin && typeof branch.branchAdmin === 'object') {
      return branch.branchAdmin.name || 'Rahul Sharma';
    }
    return 'Rahul Sharma';
  };

  const getAdminEmail = (branch) => {
    if (branch.branchAdmin && typeof branch.branchAdmin === 'object') {
      return branch.branchAdmin.email || 'rahul@carestack.com';
    }
    return 'rahul@carestack.com';
  };

  // Filter staff list for assign admin
  const eligibleStaffList = staff.filter(s => {
    const term = adminSearchTerm.toLowerCase();
    const nameMatch = (s.name || '').toLowerCase().includes(term);
    const emailMatch = (s.email || '').toLowerCase().includes(term);
    return nameMatch || emailMatch;
  });

  // ==========================================
  // RENDER VIEW 1: BRANCH MANAGEMENT LIST VIEW
  // ==========================================
  if (subView === 'list') {
    return (
      <div className="ca-branches-container">
        {/* Header Banner */}
        <div className="ca-branches-header">
          <div>
            <h1 className="ca-branches-title">Branch Management</h1>
            <p className="ca-branches-subtitle">Manage all your clinic branches from one place.</p>
          </div>
          <button className="ca-btn-add-branch" onClick={handleOpenAdd}>
            <span>+</span> Add Branch
          </button>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="ca-metric-cards-grid">
          <div className="ca-metric-card">
            <div className="ca-metric-icon-box" style={{ background: '#EFF6FF', color: '#2563EB' }}>👥</div>
            <div className="ca-metric-details">
              <span className="ca-metric-val">{totalBranchesCount}</span>
              <span className="ca-metric-label">Total Branches</span>
            </div>
          </div>

          <div className="ca-metric-card">
            <div className="ca-metric-icon-box" style={{ background: '#ECFDF5', color: '#059669' }}>✓</div>
            <div className="ca-metric-details">
              <span className="ca-metric-val">{activeBranchesCount}</span>
              <span className="ca-metric-label">Active</span>
            </div>
          </div>

          <div className="ca-metric-card">
            <div className="ca-metric-icon-box" style={{ background: '#FEF2F2', color: '#DC2626' }}>🛑</div>
            <div className="ca-metric-details">
              <span className="ca-metric-val">{inactiveBranchesCount}</span>
              <span className="ca-metric-label">Inactive</span>
            </div>
          </div>

          <div className="ca-metric-card">
            <div className="ca-metric-icon-box" style={{ background: '#FFFBEB', color: '#D97706' }}>📍</div>
            <div className="ca-metric-details">
              <span className="ca-metric-val">{uniqueCitiesCount}</span>
              <span className="ca-metric-label">Cities</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="ca-filter-bar">
          <div className="ca-search-box">
            <span className="ca-search-icon">🔍</span>
            <input
              type="text"
              className="ca-search-input"
              placeholder="Search by name, code or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="ca-select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status ⌄</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Main Branches Table */}
        <div className="ca-table-card">
          <table className="ca-branches-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Branch Name</th>
                <th>Branch Code</th>
                <th>City</th>
                <th>Contact</th>
                <th>Status</th>
                <th style={{ width: '60px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBranches.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    No branches match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredBranches.map((b, idx) => (
                  <tr key={b._id || idx}>
                    <td style={{ color: '#94a3b8', fontWeight: '500' }}>{idx + 1}</td>
                    <td className="ca-branch-name-cell" style={{ cursor: 'pointer' }} onClick={() => handleOpenDetails(b)}>
                      {b.name}
                    </td>
                    <td style={{ color: '#64748b' }}>{b.code || 'VAR-001'}</td>
                    <td style={{ color: '#334155' }}>{b.city || 'Varanasi'}</td>
                    <td style={{ color: '#64748b' }}>{b.phone || '+91 87654 32109'}</td>
                    <td>
                      <span className={b.status === 'Active' ? 'ca-badge-status-active' : 'ca-badge-status-inactive'}>
                        <span className="ca-status-dot" style={{ background: b.status === 'Active' ? '#059669' : '#DC2626' }}></span>
                        {b.status || 'Active'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div className="ca-action-menu-wrap">
                        <button
                          className="ca-action-dots-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === b._id ? null : b._id);
                          }}
                        >
                          ⋮
                        </button>
                        {activeMenuId === b._id && (
                          <div className="ca-action-dropdown">
                            <button className="ca-dropdown-item" onClick={() => handleOpenDetails(b)}>
                              👁️ View Details
                            </button>
                            <button className="ca-dropdown-item" onClick={() => handleOpenEdit(b)}>
                              ✏️ Edit Branch
                            </button>
                            <button className="ca-dropdown-item" onClick={() => handleOpenAssignAdmin(b)}>
                              👤 Assign Admin
                            </button>
                            <button
                              className="ca-dropdown-item text-danger"
                              onClick={() => handleOpenDeactivate(b)}
                            >
                              {b.status === 'Active' ? '⏸️ Deactivate Branch' : '▶️ Activate Branch'}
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
          <div className="ca-pagination-row">
            <span>Showing 1 to {filteredBranches.length} of {branches.length} branches</span>
            <div className="ca-pagination-controls">
              <button className="ca-page-btn" disabled>&lt;</button>
              <button className="ca-page-btn active">1</button>
              <button className="ca-page-btn" disabled>&gt;</button>
            </div>
          </div>
        </div>

        {/* Deactivate Modal Overlay */}
        {showDeactivateModal && branchToDeactivate && (
          <div className="ca-modal-overlay">
            <div className="ca-modal-card">
              <button className="ca-modal-close-btn" onClick={() => setShowDeactivateModal(false)}>✕</button>
              <div className="ca-modal-head">
                <div className="ca-modal-warn-icon">⚠️</div>
                <h3 className="ca-modal-title">
                  {branchToDeactivate.status === 'Active' ? 'Deactivate Branch' : 'Activate Branch'}
                </h3>
              </div>
              <p className="ca-modal-desc">
                Are you sure you want to {branchToDeactivate.status === 'Active' ? 'deactivate' : 'activate'} <strong>"{branchToDeactivate.name}"</strong>?
              </p>
              <p className="ca-modal-subtext">
                {branchToDeactivate.status === 'Active'
                  ? 'This branch will no longer be available for new appointments. Existing data will be kept safe.'
                  : 'This branch will resume operations and accept new appointments.'}
              </p>
              {branchToDeactivate.status === 'Active' && (
                <div className="ca-form-group">
                  <label className="ca-form-label">Reason (Optional)</label>
                  <textarea
                    className="ca-form-textarea"
                    rows="2"
                    placeholder="Enter reason..."
                    value={deactivationReason}
                    onChange={(e) => setDeactivationReason(e.target.value)}
                  ></textarea>
                </div>
              )}
              <div className="ca-modal-actions">
                <button className="ca-btn-cancel" onClick={() => setShowDeactivateModal(false)}>Cancel</button>
                <button
                  className={branchToDeactivate.status === 'Active' ? 'ca-btn-danger' : 'ca-btn-save'}
                  onClick={handleConfirmDeactivate}
                >
                  {branchToDeactivate.status === 'Active' ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // RENDER VIEW 2: ADD NEW BRANCH
  // ==========================================
  if (subView === 'add') {
    return (
      <div className="ca-branches-container">
        <button className="ca-back-link" onClick={() => setSubView('list')}>
          &larr; Back to Branches
        </button>

        <div className="ca-branches-header">
          <div>
            <h1 className="ca-branches-title">Add New Branch</h1>
            <p className="ca-branches-subtitle">Fill in the details to create a new branch.</p>
          </div>
        </div>

        <form onSubmit={handleSubmitCreateBranch}>
          <div className="ca-form-two-col">
            {/* Left Column: Core Fields */}
            <div className="ca-form-card">
              <div className="ca-form-group">
                <label className="ca-form-label">Branch Name *</label>
                <input
                  type="text"
                  className="ca-form-input"
                  placeholder="e.g. Varanasi Branch"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Code *</label>
                <input
                  type="text"
                  className="ca-form-input"
                  placeholder="e.g. VAR-001"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Email *</label>
                <input
                  type="email"
                  className="ca-form-input"
                  placeholder="e.g. varanasi@carestack.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Phone *</label>
                <div className="ca-phone-input-group">
                  <select
                    className="ca-country-select"
                    value={formPhoneCountry}
                    onChange={(e) => setFormPhoneCountry(e.target.value)}
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                  </select>
                  <input
                    type="text"
                    className="ca-form-input"
                    placeholder="98765 43210"
                    value={formPhoneNum}
                    onChange={(e) => setFormPhoneNum(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Address *</label>
                <textarea
                  className="ca-form-textarea"
                  rows="2"
                  placeholder="Enter complete address"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="ca-form-row-2">
                <div className="ca-form-group">
                  <label className="ca-form-label">City *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    placeholder="e.g. Varanasi"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    required
                  />
                </div>
                <div className="ca-form-group">
                  <label className="ca-form-label">State *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    placeholder="e.g. Uttar Pradesh"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-form-row-2">
                <div className="ca-form-group">
                  <label className="ca-form-label">Pincode *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    placeholder="e.g. 221001"
                    value={formPincode}
                    onChange={(e) => setFormPincode(e.target.value)}
                    required
                  />
                </div>
                <div className="ca-form-group">
                  <label className="ca-form-label">Website (Optional)</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    placeholder="e.g. https://carestack.com"
                    value={formWebsite}
                    onChange={(e) => setFormWebsite(e.target.value)}
                  />
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Status</label>
                <div className="ca-toggle-wrap">
                  <label className="ca-switch">
                    <input
                      type="checkbox"
                      checked={formStatus === 'Active'}
                      onChange={(e) => setFormStatus(e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <span className="ca-slider"></span>
                  </label>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', color: formStatus === 'Active' ? '#059669' : '#64748b' }}>
                    {formStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Logo, Cover, Description */}
            <div className="ca-form-card">
              <div className="ca-form-group">
                <label className="ca-form-label">Branch Logo</label>
                {formLogo ? (
                  <div className="ca-upload-preview-box">
                    <img src={formLogo} alt="Logo" className="ca-preview-img" />
                    <button type="button" className="ca-preview-change-btn" onClick={() => setFormLogo('')}>
                      Change Logo
                    </button>
                  </div>
                ) : (
                  <div className="ca-upload-dropzone" onClick={() => setFormLogo('/sidebar_logo.png')}>
                    <div className="ca-upload-icon">🖼️</div>
                    <div className="ca-upload-title">Upload Logo</div>
                    <div className="ca-upload-hint">PNG, JPG (Max 2MB)</div>
                  </div>
                )}
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Cover Image (Optional)</label>
                {formCoverImage ? (
                  <div className="ca-upload-preview-box" style={{ flexDirection: 'column' }}>
                    <img src={formCoverImage} alt="Cover" className="ca-cover-preview-img" />
                    <button type="button" className="ca-preview-change-btn" onClick={() => setFormCoverImage('')}>
                      Change Image
                    </button>
                  </div>
                ) : (
                  <div
                    className="ca-upload-dropzone"
                    onClick={() => setFormCoverImage('https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80')}
                  >
                    <div className="ca-upload-icon">📷</div>
                    <div className="ca-upload-title">Upload Cover Image</div>
                    <div className="ca-upload-hint">JPG, PNG (Max 5MB)</div>
                  </div>
                )}
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Description (Optional)</label>
                <textarea
                  className="ca-form-textarea"
                  rows="4"
                  placeholder="Brief description about this branch"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                ></textarea>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="ca-form-actions-bar">
            <button type="button" className="ca-btn-cancel" onClick={() => setSubView('list')}>
              Cancel
            </button>
            <button type="submit" className="ca-btn-save">
              Create Branch
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // RENDER VIEW 3: EDIT BRANCH
  // ==========================================
  if (subView === 'edit' && selectedBranch) {
    return (
      <div className="ca-branches-container">
        <button className="ca-back-link" onClick={() => setSubView('details')}>
          &larr; Back to Branches
        </button>

        <div className="ca-branches-header">
          <div>
            <h1 className="ca-branches-title">Edit Branch</h1>
            <p className="ca-branches-subtitle">Update branch information.</p>
          </div>
        </div>

        <form onSubmit={handleSubmitUpdateBranch}>
          <div className="ca-form-two-col">
            {/* Left Column */}
            <div className="ca-form-card">
              <div className="ca-form-group">
                <label className="ca-form-label">Branch Name *</label>
                <input
                  type="text"
                  className="ca-form-input"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Code *</label>
                <input
                  type="text"
                  className="ca-form-input"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Email *</label>
                <input
                  type="email"
                  className="ca-form-input"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                />
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Phone *</label>
                <div className="ca-phone-input-group">
                  <select
                    className="ca-country-select"
                    value={formPhoneCountry}
                    onChange={(e) => setFormPhoneCountry(e.target.value)}
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                  </select>
                  <input
                    type="text"
                    className="ca-form-input"
                    value={formPhoneNum}
                    onChange={(e) => setFormPhoneNum(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Address *</label>
                <textarea
                  className="ca-form-textarea"
                  rows="2"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="ca-form-row-2">
                <div className="ca-form-group">
                  <label className="ca-form-label">City *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    required
                  />
                </div>
                <div className="ca-form-group">
                  <label className="ca-form-label">State *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ca-form-row-2">
                <div className="ca-form-group">
                  <label className="ca-form-label">Pincode *</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    value={formPincode}
                    onChange={(e) => setFormPincode(e.target.value)}
                    required
                  />
                </div>
                <div className="ca-form-group">
                  <label className="ca-form-label">Website (Optional)</label>
                  <input
                    type="text"
                    className="ca-form-input"
                    value={formWebsite}
                    onChange={(e) => setFormWebsite(e.target.value)}
                  />
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Status</label>
                <div className="ca-toggle-wrap">
                  <label className="ca-switch">
                    <input
                      type="checkbox"
                      checked={formStatus === 'Active'}
                      onChange={(e) => setFormStatus(e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <span className="ca-slider"></span>
                  </label>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', color: formStatus === 'Active' ? '#059669' : '#64748b' }}>
                    {formStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="ca-form-card">
              <div className="ca-form-group">
                <label className="ca-form-label">Branch Logo</label>
                <div className="ca-upload-preview-box" style={{ flexDirection: 'column' }}>
                  <img src={formLogo || '/sidebar_logo.png'} alt="Logo" className="ca-preview-img" />
                  <button type="button" className="ca-preview-change-btn" onClick={() => setFormLogo('/sidebar_logo.png')}>
                    Change Logo
                  </button>
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Cover Image (Optional)</label>
                <div className="ca-upload-preview-box" style={{ flexDirection: 'column' }}>
                  <img
                    src={formCoverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'}
                    alt="Cover"
                    className="ca-cover-preview-img"
                  />
                  <button
                    type="button"
                    className="ca-preview-change-btn"
                    onClick={() => setFormCoverImage('https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80')}
                  >
                    Change Image
                  </button>
                </div>
              </div>

              <div className="ca-form-group">
                <label className="ca-form-label">Branch Description (Optional)</label>
                <textarea
                  className="ca-form-textarea"
                  rows="4"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                ></textarea>
              </div>
            </div>
          </div>

          <div className="ca-form-actions-bar">
            <button type="button" className="ca-btn-cancel" onClick={() => setSubView('details')}>
              Cancel
            </button>
            <button type="submit" className="ca-btn-save">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // RENDER VIEW 4: ASSIGN BRANCH ADMIN
  // ==========================================
  if (subView === 'assign-admin' && selectedBranch) {
    return (
      <div className="ca-branches-container">
        <button className="ca-back-link" onClick={() => setSubView('details')}>
          &larr; Back to Branch Details
        </button>

        <div className="ca-branches-header">
          <div>
            <h1 className="ca-branches-title">Assign Branch Admin</h1>
            <p className="ca-branches-subtitle">Select a user to manage this branch.</p>
          </div>
        </div>

        <div className="ca-assign-admin-box">
          <div className="ca-form-card">
            {/* Current Admin Card */}
            <div>
              <label className="ca-form-label">Current Branch Admin</label>
              <div className="ca-current-admin-card">
                <div className="ca-admin-left">
                  <div className="ca-admin-avatar-lg">
                    {getAdminDisplay(selectedBranch).substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem' }}>
                      {getAdminDisplay(selectedBranch)}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                      {getAdminEmail(selectedBranch)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="ca-btn-cancel"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => document.getElementById('assign-staff-search')?.focus()}
                >
                  Change
                </button>
              </div>
            </div>

            {/* Select New Admin List */}
            <div style={{ marginTop: '12px' }}>
              <label className="ca-form-label">Select New Branch Admin</label>
              <div className="ca-search-box" style={{ maxWidth: '100%', marginTop: '6px' }}>
                <span className="ca-search-icon">🔍</span>
                <input
                  id="assign-staff-search"
                  type="text"
                  className="ca-search-input"
                  placeholder="Search staff by name or email..."
                  value={adminSearchTerm}
                  onChange={(e) => setAdminSearchTerm(e.target.value)}
                />
              </div>

              <div className="ca-staff-select-list">
                {eligibleStaffList.map(s => (
                  <div
                    key={s._id}
                    className={`ca-staff-select-item ${selectedNewAdminId === s._id ? 'selected' : ''}`}
                    onClick={() => setSelectedNewAdminId(s._id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="ca-avatar-pill" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                        {(s.name || 'ST').substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.85rem' }}>{s.name}</div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{s.email}</div>
                      </div>
                    </div>
                    <span className="ca-role-tag">{s.role === 'THERAPIST' ? 'Therapist' : s.role === 'RECEPTIONIST' ? 'Receptionist' : 'Staff'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="ca-form-actions-bar" style={{ marginTop: '16px' }}>
              <button type="button" className="ca-btn-cancel" onClick={() => setSubView('details')}>
                Cancel
              </button>
              <button
                type="button"
                className="ca-btn-save"
                disabled={!selectedNewAdminId}
                onClick={handleSubmitAssignAdmin}
                style={{ opacity: selectedNewAdminId ? 1 : 0.6 }}
              >
                Assign Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER VIEW 5: BRANCH DETAILS VIEW (6 TABS)
  // ==========================================
  if (subView === 'details' && selectedBranch) {
    return (
      <div className="ca-branches-container">
        <button className="ca-back-link" onClick={() => setSubView('list')}>
          &larr; Back to Branches
        </button>

        {/* Branch Profile Header */}
        <div className="ca-details-header-card">
          <div className="ca-details-head-left">
            <img
              src={selectedBranch.coverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'}
              alt="Thumbnail"
              className="ca-details-thumb"
            />
            <div>
              <div className="ca-details-title-row">
                <h1 className="ca-details-name">{selectedBranch.name}</h1>
                <span className={selectedBranch.status === 'Active' ? 'ca-badge-status-active' : 'ca-badge-status-inactive'}>
                  <span className="ca-status-dot" style={{ background: selectedBranch.status === 'Active' ? '#059669' : '#DC2626' }}></span>
                  {selectedBranch.status || 'Active'}
                </span>
              </div>
              <div className="ca-details-code">{selectedBranch.code || 'VAR-001'}</div>
            </div>
          </div>

          <div className="ca-details-actions">
            <button className="ca-btn-cancel" style={{ padding: '8px 16px' }} onClick={() => handleOpenEdit(selectedBranch)}>
              Edit
            </button>
            <div className="ca-action-menu-wrap">
              <button
                className="ca-btn-cancel"
                style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === 'details-more' ? null : 'details-more');
                }}
              >
                More ⌄
              </button>
              {activeMenuId === 'details-more' && (
                <div className="ca-action-dropdown">
                  <button className="ca-dropdown-item" onClick={() => handleOpenAssignAdmin(selectedBranch)}>
                    👤 Assign Branch Admin
                  </button>
                  <button
                    className="ca-dropdown-item text-danger"
                    onClick={() => handleOpenDeactivate(selectedBranch)}
                  >
                    {selectedBranch.status === 'Active' ? '⏸️ Deactivate Branch' : '▶️ Activate Branch'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 6 Tabs Navigation */}
        <div className="ca-tabs-bar">
          {['Overview', 'Staff', 'Appointments', 'Services', 'Payments', 'Settings'].map((tab) => (
            <button
              key={tab}
              className={`ca-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'Overview' && (
          <div className="ca-info-grid-2">
            {/* Left Column: Branch Info + Hours + Holidays */}
            <div>
              <div className="ca-form-card">
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>
                  Branch Information
                </h3>
                <div className="ca-info-list">
                  <div className="ca-info-item">
                    <span className="ca-info-icon">🏢</span>
                    <span className="ca-info-label">Branch Name</span>
                    <span className="ca-info-val">{selectedBranch.name}</span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">🏷️</span>
                    <span className="ca-info-label">Branch Code</span>
                    <span className="ca-info-val">{selectedBranch.code || 'VAR-001'}</span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">✉️</span>
                    <span className="ca-info-label">Email</span>
                    <span className="ca-info-val" style={{ color: '#0284c7' }}>{selectedBranch.email || 'varanasi@carestack.com'}</span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">📞</span>
                    <span className="ca-info-label">Phone</span>
                    <span className="ca-info-val">{selectedBranch.phone || '+91 87654 32109'}</span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">📍</span>
                    <span className="ca-info-label">Address</span>
                    <span className="ca-info-val">{selectedBranch.address || '123, Civil Lines, Varanasi, Uttar Pradesh - 221001'}</span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">🌐</span>
                    <span className="ca-info-label">Website</span>
                    <a
                      href={selectedBranch.website || 'https://carestack.com'}
                      target="_blank"
                      rel="noreferrer"
                      className="ca-info-val"
                      style={{ color: '#0284c7', textDecoration: 'none' }}
                    >
                      {selectedBranch.website || 'https://carestack.com'}
                    </a>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">🟢</span>
                    <span className="ca-info-label">Status</span>
                    <span className="ca-badge-status-active">
                      <span className="ca-status-dot" style={{ background: '#059669' }}></span>
                      {selectedBranch.status || 'Active'}
                    </span>
                  </div>

                  <div className="ca-info-item">
                    <span className="ca-info-icon">📄</span>
                    <span className="ca-info-label">Description</span>
                    <span className="ca-info-val" style={{ color: '#64748b' }}>
                      {selectedBranch.description || 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mini Cards for Operating Hours & Holidays */}
              <div className="ca-mini-cards-row">
                <div className="ca-sub-card">
                  <div>
                    <div className="ca-sub-card-head">
                      <span>🕒</span> Operating Hours
                    </div>
                    <div className="ca-sub-card-body">
                      <div><strong>Mon - Fri:</strong> 09:00 AM - 06:00 PM</div>
                      <div><strong>Sat:</strong> 09:00 AM - 02:00 PM</div>
                      <div><strong>Sun:</strong> Closed</div>
                    </div>
                  </div>
                  <button className="ca-sub-card-link" onClick={() => setActiveTab('Settings')}>
                    View / Edit &rarr;
                  </button>
                </div>

                <div className="ca-sub-card">
                  <div>
                    <div className="ca-sub-card-head">
                      <span>📅</span> Holidays
                    </div>
                    <div className="ca-sub-card-body">
                      <div><strong>7</strong> holidays this year</div>
                      <div style={{ color: '#0f172a', fontWeight: '600', marginTop: '4px' }}>Next Holiday</div>
                      <div style={{ color: '#64748b' }}>Oct 2, 2026 &bull; Gandhi Jayanti</div>
                    </div>
                  </div>
                  <button className="ca-sub-card-link" onClick={() => setActiveTab('Settings')}>
                    View / Edit &rarr;
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Branch Images */}
            <div className="ca-form-card">
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>
                Branch Images
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ position: 'relative', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', background: '#f8fafc', textAlign: 'center' }}>
                  <img
                    src={selectedBranch.logo || '/sidebar_logo.png'}
                    alt="Logo"
                    style={{ maxHeight: '80px', maxWidth: '100%', objectFit: 'contain' }}
                  />
                  <button
                    style={{ position: 'absolute', top: '8px', right: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '4px', cursor: 'pointer' }}
                    onClick={() => handleOpenEdit(selectedBranch)}
                  >
                    ✏️
                  </button>
                </div>

                <div style={{ position: 'relative', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                  <img
                    src={selectedBranch.coverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'}
                    alt="Cover"
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                  <button
                    style={{ position: 'absolute', top: '8px', right: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '4px', cursor: 'pointer' }}
                    onClick={() => handleOpenEdit(selectedBranch)}
                  >
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Staff */}
        {activeTab === 'Staff' && (
          <div className="ca-form-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Branch Staff Members ({branchStaff.length})
              </h3>
              <button className="ca-btn-cancel" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => handleOpenAssignAdmin(selectedBranch)}>
                Assign Branch Admin
              </button>
            </div>
            <table className="ca-branches-table">
              <thead>
                <tr>
                  <th>Staff Name</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {branchStaff.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                      No staff assigned to this branch yet.
                    </td>
                  </tr>
                ) : (
                  branchStaff.map((s) => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: '600', color: '#0f172a' }}>{s.name}</td>
                      <td>
                        <span className="ca-role-tag">
                          {s.role === 'THERAPIST' ? 'Therapist' : s.role === 'RECEPTIONIST' ? 'Receptionist' : 'Branch Admin'}
                        </span>
                      </td>
                      <td style={{ color: '#64748b' }}>{s.email}</td>
                      <td style={{ color: '#64748b' }}>{s.phone || '+91 98765 43210'}</td>
                      <td>
                        <span className="ca-badge-status-active">
                          <span className="ca-status-dot" style={{ background: '#059669' }}></span>
                          Active
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Appointments */}
        {activeTab === 'Appointments' && (
          <div className="ca-form-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0' }}>
              Branch Appointments ({branchAppointments.length})
            </h3>
            <table className="ca-branches-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Patient</th>
                  <th>Therapist</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {branchAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                      No appointments recorded for this branch.
                    </td>
                  </tr>
                ) : (
                  branchAppointments.map((a) => (
                    <tr key={a._id}>
                      <td style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()} {a.startTime}</td>
                      <td>{a.patient?.name || 'Aarav Patel'}</td>
                      <td>{a.therapist?.name || 'Dr. Ananya Iyer'}</td>
                      <td>
                        <span className="ca-badge-status-active">{a.status || 'Scheduled'}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Services */}
        {activeTab === 'Services' && (
          <div className="ca-form-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0' }}>
              Branch Service Offerings
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
              {[
                { name: 'Physiotherapy', price: '₹ 1,500', duration: '60 mins', cat: 'Therapy' },
                { name: 'Occupational Therapy', price: '₹ 1,800', duration: '45 mins', cat: 'Therapy' },
                { name: 'Speech Therapy', price: '₹ 1,200', duration: '45 mins', cat: 'Speech' },
                { name: 'Initial Consultation', price: '₹ 800', duration: '30 mins', cat: 'Consult' },
                { name: 'Follow-up Session', price: '₹ 600', duration: '30 mins', cat: 'Follow-up' }
              ].map((serv, idx) => (
                <div key={idx} className="ca-sub-card">
                  <div style={{ fontWeight: '700', color: '#0f172a' }}>{serv.name}</div>
                  <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>{serv.cat} &bull; {serv.duration}</div>
                  <div style={{ fontWeight: '800', color: '#0d9488', fontSize: '1.1rem', marginTop: '8px' }}>{serv.price}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Payments */}
        {activeTab === 'Payments' && (
          <div className="ca-form-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0' }}>
              Branch Payments & Ledger
            </h3>
            <table className="ca-branches-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Aarav Patel', amt: '₹ 1,500', method: 'Online', status: 'Completed' },
                  { name: 'Sneha Nair', amt: '₹ 2,200', method: 'Cash', status: 'Completed' },
                  { name: 'Vikram Kapoor', amt: '₹ 800', method: 'UPI', status: 'Completed' }
                ].map((p, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>{p.name}</td>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>{p.amt}</td>
                    <td>{p.method}</td>
                    <td><span className="ca-badge-status-active">{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Settings */}
        {activeTab === 'Settings' && (
          <div className="ca-form-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0' }}>
              Branch Configuration & Policies
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="ca-sub-card">
                <div className="ca-sub-card-head">🕒 Operating Hours</div>
                <div className="ca-sub-card-body">
                  <div>Mon-Fri: 09:00 AM - 06:00 PM</div>
                  <div>Sat: 09:00 AM - 02:00 PM</div>
                  <div>Sun: Closed</div>
                </div>
              </div>
              <div className="ca-sub-card">
                <div className="ca-sub-card-head">⚙️ Appointment Policies</div>
                <div className="ca-sub-card-body">
                  <div>Default Duration: 60 mins</div>
                  <div>Cancellation Window: 24 hrs</div>
                  <div>Booking Horizon: 30 days</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Deactivate Modal Overlay in Details View */}
        {showDeactivateModal && branchToDeactivate && (
          <div className="ca-modal-overlay">
            <div className="ca-modal-card">
              <button className="ca-modal-close-btn" onClick={() => setShowDeactivateModal(false)}>✕</button>
              <div className="ca-modal-head">
                <div className="ca-modal-warn-icon">⚠️</div>
                <h3 className="ca-modal-title">
                  {branchToDeactivate.status === 'Active' ? 'Deactivate Branch' : 'Activate Branch'}
                </h3>
              </div>
              <p className="ca-modal-desc">
                Are you sure you want to {branchToDeactivate.status === 'Active' ? 'deactivate' : 'activate'} <strong>"{branchToDeactivate.name}"</strong>?
              </p>
              <p className="ca-modal-subtext">
                {branchToDeactivate.status === 'Active'
                  ? 'This branch will no longer be available for new appointments. Existing data will be kept safe.'
                  : 'This branch will resume operations and accept new appointments.'}
              </p>
              {branchToDeactivate.status === 'Active' && (
                <div className="ca-form-group">
                  <label className="ca-form-label">Reason (Optional)</label>
                  <textarea
                    className="ca-form-textarea"
                    rows="2"
                    placeholder="Enter reason..."
                    value={deactivationReason}
                    onChange={(e) => setDeactivationReason(e.target.value)}
                  ></textarea>
                </div>
              )}
              <div className="ca-modal-actions">
                <button className="ca-btn-cancel" onClick={() => setShowDeactivateModal(false)}>Cancel</button>
                <button
                  className={branchToDeactivate.status === 'Active' ? 'ca-btn-danger' : 'ca-btn-save'}
                  onClick={handleConfirmDeactivate}
                >
                  {branchToDeactivate.status === 'Active' ? 'Deactivate' : 'Activate'}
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
