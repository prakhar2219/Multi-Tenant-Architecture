import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../../context/AppContext';
import '../receptionist/ReceptionistPages.css';

export default function BranchAdminServicesView() {
  const {
    user,
    branches = [],
    apiFetch,
    showToast
  } = useAppContext();

  // Sub-view: 'list' | 'add' | 'details' | 'manage-therapists' | 'manage-pricing'
  const [subView, setSubView] = useState('list');

  // Services list & KPIs
  const [services, setServices] = useState([]);
  const [kpis, setKpis] = useState({
    totalServices: 0,
    activeServices: 0,
    inactiveServices: 0,
    comingSoonServices: 0
  });
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected Service for Details / Management
  const [selectedService, setSelectedService] = useState(null);
  const [serviceDetails, setServiceDetails] = useState(null);
  const [detailsTab, setDetailsTab] = useState('Overview');
  const [serviceTherapistsData, setServiceTherapistsData] = useState({ assigned: [], available: [] });

  // Add Service Form State (4 Steps)
  const [addStep, setAddStep] = useState(1);
  const [addForm, setAddForm] = useState({
    name: '',
    category: 'Physiotherapy',
    description: '',
    image: '',
    basePrice: 1000,
    duration: 60,
    defaultTherapistFee: 1000,
    tax: '5% GST',
    onlineBooking: true,
    status: 'Active',
    assignedTherapistIds: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Service Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({});

  // Assign Therapist Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedTherapistIdsToAssign, setSelectedTherapistIdsToAssign] = useState([]);

  // Manage Pricing Matrix State (Local copy for batch update)
  const [pricingMatrix, setPricingMatrix] = useState([]);

  // Fetch Services List from API
  const fetchServices = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await apiFetch(`/services?${params.toString()}`);
      if (res?.success) {
        setServices(res.data || []);
        if (res.kpis) setKpis(res.kpis);
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [categoryFilter, statusFilter, searchQuery]);

  // Fetch Full Service Details
  const fetchServiceDetails = async (serviceId) => {
    try {
      const res = await apiFetch(`/services/${serviceId}`);
      if (res?.success) {
        setServiceDetails(res);
        setSelectedService(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load service details');
    }
  };

  // Fetch Assigned and Available Therapists for a Service
  const fetchServiceTherapists = async (serviceId) => {
    try {
      const res = await apiFetch(`/services/${serviceId}/therapists`);
      if (res?.success) {
        setServiceTherapistsData(res.data);
        // Initialize pricing matrix
        setPricingMatrix((res.data.assigned || []).map(item => ({
          therapistId: item.therapist?._id,
          name: item.therapist?.name,
          specialization: item.therapist?.specialization,
          customFee: item.customFee,
          useDefaultFee: item.useDefaultFee
        })));
      }
    } catch (err) {
      showToast(err.message || 'Failed to load therapists for service');
    }
  };

  // Action: Open Service Details
  const handleOpenDetails = async (service) => {
    setSelectedService(service);
    setDetailsTab('Overview');
    setSubView('details');
    await fetchServiceDetails(service._id);
  };

  // Action: Open Manage Therapists Subpage
  const handleOpenManageTherapists = async (service) => {
    setSelectedService(service);
    setSubView('manage-therapists');
    await fetchServiceTherapists(service._id);
  };

  // Action: Open Manage Pricing Subpage
  const handleOpenManagePricing = async (service) => {
    setSelectedService(service);
    setSubView('manage-pricing');
    await fetchServiceTherapists(service._id);
  };

  // Action: Open Edit Modal
  const handleOpenEditModal = (service) => {
    setEditForm({
      _id: service._id,
      name: service.name,
      category: service.category,
      duration: service.duration,
      basePrice: service.basePrice,
      tax: service.tax || '5% GST',
      onlineBooking: service.onlineBooking,
      status: service.status,
      description: service.description || ''
    });
    setIsEditModalOpen(true);
  };

  // Action: Save Edit Service
  const handleSaveEditService = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/services/${editForm._id}`, {
        method: 'PUT',
        body: JSON.stringify(editForm)
      });
      if (res?.success) {
        showToast(`Service "${editForm.name}" updated successfully`);
        setIsEditModalOpen(false);
        fetchServices();
        if (selectedService?._id === editForm._id) {
          fetchServiceDetails(editForm._id);
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to update service');
    }
  };

  // Action: Toggle Status (Active / Inactive)
  const handleToggleStatus = async (service) => {
    const nextStatus = service.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await apiFetch(`/services/${service._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      if (res?.success) {
        showToast(`Service "${service.name}" marked as ${nextStatus}`);
        fetchServices();
        if (selectedService?._id === service._id) {
          setSelectedService(prev => ({ ...prev, status: nextStatus }));
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status');
    }
  };

  // Action: Delete / Deactivate Service
  const handleDeleteService = async (service) => {
    if (!window.confirm(`Are you sure you want to deactivate "${service.name}"?`)) return;
    try {
      await apiFetch(`/services/${service._id}`, { method: 'DELETE' });
      showToast(`Service "${service.name}" deactivated`);
      fetchServices();
      if (subView !== 'list') setSubView('list');
    } catch (err) {
      showToast(err.message || 'Failed to deactivate service');
    }
  };

  // Action: Submit Create Service Wizard
  const handleCreateServiceSubmit = async () => {
    if (!addForm.name.trim()) {
      showToast('Please provide a service name');
      setAddStep(1);
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await apiFetch('/services', {
        method: 'POST',
        body: JSON.stringify({
          ...addForm,
          branch: user?.branch
        })
      });
      if (res?.success) {
        showToast(`Service "${addForm.name}" created successfully!`);
        // Reset form
        setAddForm({
          name: '',
          category: 'Physiotherapy',
          description: '',
          image: '',
          basePrice: 1000,
          duration: 60,
          defaultTherapistFee: 1000,
          tax: '5% GST',
          onlineBooking: true,
          status: 'Active',
          assignedTherapistIds: []
        });
        setAddStep(1);
        setSubView('list');
        fetchServices();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create service');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Action: Assign Selected Therapists from Modal
  const handleConfirmAssignTherapists = async () => {
    if (selectedTherapistIdsToAssign.length === 0) {
      showToast('Please select at least one therapist to assign');
      return;
    }
    try {
      const res = await apiFetch(`/services/${selectedService._id}/therapists`, {
        method: 'POST',
        body: JSON.stringify({
          therapistIds: selectedTherapistIdsToAssign,
          customFee: selectedService.defaultTherapistFee || selectedService.basePrice,
          useDefaultFee: true
        })
      });
      if (res?.success) {
        showToast('Therapists assigned successfully');
        setIsAssignModalOpen(false);
        setSelectedTherapistIdsToAssign([]);
        fetchServiceTherapists(selectedService._id);
        fetchServiceDetails(selectedService._id);
      }
    } catch (err) {
      showToast(err.message || 'Failed to assign therapists');
    }
  };

  // Action: Remove Therapist Assignment
  const handleRemoveTherapist = async (therapistId, therapistName) => {
    if (!window.confirm(`Unassign ${therapistName || 'therapist'} from this service?`)) return;
    try {
      await apiFetch(`/services/${selectedService._id}/therapists/${therapistId}`, {
        method: 'DELETE'
      });
      showToast('Therapist removed from service');
      fetchServiceTherapists(selectedService._id);
      fetchServiceDetails(selectedService._id);
    } catch (err) {
      showToast(err.message || 'Failed to remove therapist');
    }
  };

  // Action: Save Batch Pricing Matrix
  const handleSavePricingMatrix = async () => {
    try {
      const res = await apiFetch(`/services/${selectedService._id}/pricing`, {
        method: 'PUT',
        body: JSON.stringify({
          pricing: pricingMatrix.map(p => ({
            therapistId: p.therapistId,
            customFee: Number(p.customFee),
            useDefaultFee: Boolean(p.useDefaultFee)
          }))
        })
      });
      if (res?.success) {
        showToast('All pricing updates saved successfully!');
        fetchServiceTherapists(selectedService._id);
        fetchServiceDetails(selectedService._id);
      }
    } catch (err) {
      showToast(err.message || 'Failed to save pricing changes');
    }
  };

  // Pagination calculation
  const totalPages = Math.ceil((services.length || 1) / itemsPerPage);
  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return services.slice(startIndex, startIndex + itemsPerPage);
  }, [services, currentPage]);

  const currentBranchName = (branches || []).find(b => String(b._id) === String(user?.branch))?.name || 'Varanasi Branch';

  // -------------------------------------------------------------
  // RENDER SCREEN 1: SERVICES LIST PAGE
  // -------------------------------------------------------------
  const renderServicesList = () => (
    <div>
      {/* Header with Title and Add Service Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
              Services
            </h1>
            <span style={{ background: '#CCFBF1', color: '#0F766E', fontSize: '0.75rem', fontWeight: '700', padding: '2px 8px', borderRadius: '6px' }}>
              {currentBranchName}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748B' }}>
            Manage the services offered at your branch. Add, edit, and set pricing, duration and availability.
          </p>
        </div>

        <button
          onClick={() => {
            setAddStep(1);
            setSubView('add');
          }}
          className="r-btn r-btn-primary"
          style={{ padding: '9px 18px', fontSize: '0.88rem', background: '#0D9488', borderColor: '#0D9488' }}
          id="btn-add-service"
        >
          + Add Service
        </button>
      </div>

      {/* 4 Stat KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {/* Total Services */}
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: '#2563EB' }}>
            👥
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
              {kpis.totalServices}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600' }}>
              Total Services
            </div>
          </div>
        </div>

        {/* Active */}
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: '#059669' }}>
            ✓
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                {kpis.activeServices}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#059669' }}>
                {kpis.totalServices ? Math.round((kpis.activeServices / kpis.totalServices) * 100) : 0}%
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600' }}>
              Active
            </div>
          </div>
        </div>

        {/* Inactive */}
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: '#DC2626' }}>
            ⏱️
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                {kpis.inactiveServices}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#DC2626' }}>
                {kpis.totalServices ? Math.round((kpis.inactiveServices / kpis.totalServices) * 100) : 0}%
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600' }}>
              Inactive
            </div>
          </div>
        </div>

        {/* Coming Soon */}
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: '#D97706' }}>
            🔔
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                {kpis.comingSoonServices}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#D97706' }}>
                {kpis.totalServices ? Math.round((kpis.comingSoonServices / kpis.totalServices) * 100) : 0}%
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600' }}>
              Coming Soon
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{
        background: '#FFFFFF',
        padding: '16px 20px',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>
            🔍
          </span>
          <input
            type="text"
            className="r-form-input"
            style={{ paddingLeft: '36px', width: '100%', fontSize: '0.86rem' }}
            placeholder="Search by service name or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="services-search-input"
          />
        </div>

        {/* Categories Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select
            className="r-form-input"
            style={{ width: 'auto', minWidth: '150px', fontSize: '0.84rem' }}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            id="services-category-filter"
          >
            <option value="All">All Categories</option>
            <option value="Physiotherapy">Physiotherapy</option>
            <option value="Consultation">Consultation</option>
            <option value="Occupational Therapy">Occupational Therapy</option>
            <option value="Speech Therapy">Speech Therapy</option>
            <option value="Rehabilitation">Rehabilitation</option>
          </select>

          {/* Status Filter */}
          <select
            className="r-form-input"
            style={{ width: 'auto', minWidth: '130px', fontSize: '0.84rem' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            id="services-status-filter"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Coming Soon">Coming Soon</option>
          </select>

          <button
            className="r-btn r-btn-outline"
            style={{ padding: '8px 12px', fontSize: '0.84rem' }}
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setStatusFilter('All');
            }}
          >
            🔄 Reset
          </button>
        </div>
      </div>

      {/* Services Table */}
      <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontWeight: '700' }}>
              <th style={{ padding: '12px 14px', width: '36px' }}>
                <input type="checkbox" style={{ cursor: 'pointer' }} />
              </th>
              <th style={{ padding: '12px 14px', width: '36px' }}>#</th>
              <th style={{ padding: '12px 16px' }}>Service Name</th>
              <th style={{ padding: '12px 16px' }}>Category</th>
              <th style={{ padding: '12px 16px' }}>Duration</th>
              <th style={{ padding: '12px 16px' }}>Base Price</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                  Loading services...
                </td>
              </tr>
            ) : paginatedServices.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                  No services found matching your filters.
                </td>
              </tr>
            ) : (
              paginatedServices.map((service, idx) => {
                const globalIndex = (currentPage - 1) * itemsPerPage + idx + 1;
                return (
                  <tr
                    key={service._id}
                    style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.15s ease' }}
                    className="r-table-row-hover"
                  >
                    <td style={{ padding: '14px', width: '36px' }}>
                      <input type="checkbox" style={{ cursor: 'pointer' }} />
                    </td>
                    <td style={{ padding: '14px', color: '#64748B', fontWeight: '600' }}>
                      {globalIndex}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div
                        onClick={() => handleOpenDetails(service)}
                        style={{ fontWeight: '700', color: '#0F172A', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <span>{service.name}</span>
                        {service.onlineBooking && (
                          <span title="Available for Online Booking" style={{ fontSize: '0.75rem', color: '#0D9488' }}>
                            📱
                          </span>
                        )}
                      </div>
                      {service.description && (
                        <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px', maxWidth: '320px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {service.description}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#475569' }}>
                      {service.category}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#334155', fontWeight: '600' }}>
                      {service.duration} min
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0F172A' }}>
                      ₹{service.basePrice?.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          background:
                            service.status === 'Active' ? '#DCFCE7' :
                            service.status === 'Inactive' ? '#FEE2E2' : '#FEF3C7',
                          color:
                            service.status === 'Active' ? '#15803D' :
                            service.status === 'Inactive' ? '#B91C1C' : '#B45309'
                        }}
                      >
                        <span style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background:
                            service.status === 'Active' ? '#15803D' :
                            service.status === 'Inactive' ? '#B91C1C' : '#B45309'
                        }} />
                        {service.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => handleOpenDetails(service)}
                          className="r-btn r-btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                          title="View Details"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleOpenManageTherapists(service)}
                          className="r-btn r-btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                          title="Manage Therapists"
                        >
                          Therapists ({service.therapistCount || 0})
                        </button>
                        <button
                          onClick={() => handleOpenManagePricing(service)}
                          className="r-btn r-btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                          title="Manage Pricing"
                        >
                          Pricing
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(service)}
                          className="r-btn r-btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                          title="Edit Service"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleToggleStatus(service)}
                          className="r-btn r-btn-outline"
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.76rem',
                            color: service.status === 'Active' ? '#DC2626' : '#059669',
                            borderColor: service.status === 'Active' ? '#FCA5A5' : '#86EFAC'
                          }}
                          title={service.status === 'Active' ? 'Deactivate' : 'Activate'}
                        >
                          {service.status === 'Active' ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Table Footer with Pagination */}
        <div style={{
          padding: '14px 20px',
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.82rem',
          color: '#64748B'
        }}>
          <div>
            Showing {services.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, services.length)} of {services.length} services
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              className="r-btn r-btn-outline"
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                className={`r-btn ${currentPage === p ? 'r-btn-primary' : 'r-btn-outline'}`}
                style={{
                  padding: '4px 10px',
                  fontSize: '0.8rem',
                  background: currentPage === p ? '#0D9488' : 'transparent',
                  borderColor: currentPage === p ? '#0D9488' : '#CBD5E1'
                }}
                onClick={() => setCurrentPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              className="r-btn r-btn-outline"
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // RENDER SCREENS 2 & 3: ADD SERVICE MULTI-STEP WIZARD
  // -------------------------------------------------------------
  const renderAddServiceWizard = () => (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Top back button */}
      <button
        onClick={() => setSubView('list')}
        style={{
          background: 'none',
          border: 'none',
          color: '#0D9488',
          fontWeight: '700',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.88rem',
          marginBottom: '16px',
          padding: 0
        }}
      >
        ← Back to Services
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', margin: '0 0 4px 0' }}>
          Add Service
        </h1>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>
          Create a new treatment or service for your branch.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '30px' }}>
        {/* Left Vertical Stepper */}
        <div style={{
          background: '#FFFFFF',
          padding: '24px 20px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          height: 'fit-content'
        }}>
          {[
            { step: 1, label: 'Basic Information' },
            { step: 2, label: 'Pricing & Duration' },
            { step: 3, label: 'Additional Settings' },
            { step: 4, label: 'Review & Create' }
          ].map(item => {
            const isCompleted = addStep > item.step;
            const isCurrent = addStep === item.step;
            return (
              <div
                key={item.step}
                onClick={() => addStep > item.step && setAddStep(item.step)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 10px',
                  borderRadius: '8px',
                  cursor: isCompleted ? 'pointer' : 'default',
                  background: isCurrent ? '#F0FDFA' : 'transparent',
                  marginBottom: '6px'
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: isCompleted ? '#0D9488' : isCurrent ? '#0D9488' : '#E2E8F0',
                  color: isCompleted || isCurrent ? '#FFFFFF' : '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: '700'
                }}>
                  {isCompleted ? '✓' : item.step}
                </div>
                <div style={{
                  fontSize: '0.86rem',
                  fontWeight: isCurrent ? '700' : '600',
                  color: isCurrent ? '#0F766E' : isCompleted ? '#0F172A' : '#94A3B8'
                }}>
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Step Content Container */}
        <div style={{
          background: '#FFFFFF',
          padding: '30px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          {/* STEP 1: Basic Information */}
          {addStep === 1 && (
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', marginBottom: '20px' }}>
                Basic Information
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="r-form-group">
                  <label className="r-form-label">Service Name *</label>
                  <input
                    type="text"
                    className="r-form-input"
                    placeholder="e.g. Physiotherapy Session"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    required
                    id="add-service-name"
                  />
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Category *</label>
                  <select
                    className="r-form-input"
                    value={addForm.category}
                    onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                    id="add-service-category"
                  >
                    <option value="Physiotherapy">Physiotherapy</option>
                    <option value="Consultation">Consultation</option>
                    <option value="Occupational Therapy">Occupational Therapy</option>
                    <option value="Speech Therapy">Speech Therapy</option>
                    <option value="Rehabilitation">Rehabilitation</option>
                  </select>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Description</label>
                  <textarea
                    className="r-form-input"
                    rows="4"
                    placeholder="Enter a short clinical description of the service..."
                    value={addForm.description}
                    onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                    id="add-service-description"
                  />
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Service Image (Optional)</label>
                  <div style={{
                    border: '2px dashed #CBD5E1',
                    borderRadius: '10px',
                    padding: '24px',
                    textAlign: 'center',
                    background: '#F8FAFC'
                  }}>
                    <span style={{ fontSize: '2rem' }}>🖼️</span>
                    <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '6px', fontSize: '0.86rem' }}>
                      Upload Service Image
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>
                      JPG, PNG (Max 2MB)
                    </div>
                    <input
                      type="file"
                      style={{ display: 'none' }}
                      id="service-image-upload"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          showToast(`Selected file: ${e.target.files[0].name}`);
                        }
                      }}
                    />
                    <label
                      htmlFor="service-image-upload"
                      className="r-btn r-btn-outline"
                      style={{ marginTop: '12px', display: 'inline-block', cursor: 'pointer', padding: '6px 14px', fontSize: '0.8rem' }}
                    >
                      Browse File
                    </label>
                  </div>
                </div>
              </div>

              {/* Bottom Nav */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
                <button
                  type="button"
                  className="r-btn r-btn-outline"
                  onClick={() => setSubView('list')}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="r-btn r-btn-primary"
                  style={{ background: '#0D9488', borderColor: '#0D9488' }}
                  onClick={() => {
                    if (!addForm.name.trim()) {
                      showToast('Please enter a service name');
                      return;
                    }
                    setAddStep(2);
                  }}
                  id="add-step1-next"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Pricing & Duration */}
          {addStep === 2 && (
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', marginBottom: '20px' }}>
                Pricing & Duration
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="r-form-group">
                  <label className="r-form-label">Base Price *</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: '700', color: '#64748B' }}>
                      ₹
                    </span>
                    <input
                      type="number"
                      className="r-form-input"
                      style={{ paddingLeft: '28px' }}
                      value={addForm.basePrice}
                      onChange={(e) => setAddForm({ ...addForm, basePrice: Number(e.target.value) })}
                      required
                      id="add-service-price"
                    />
                  </div>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Duration *</label>
                  <select
                    className="r-form-input"
                    value={addForm.duration}
                    onChange={(e) => setAddForm({ ...addForm, duration: Number(e.target.value) })}
                    id="add-service-duration"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                    <option value="90">90 minutes</option>
                    <option value="120">120 minutes</option>
                  </select>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Default Therapist Fee (Optional)</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: '700', color: '#64748B' }}>
                      ₹
                    </span>
                    <input
                      type="number"
                      className="r-form-input"
                      style={{ paddingLeft: '28px' }}
                      value={addForm.defaultTherapistFee}
                      onChange={(e) => setAddForm({ ...addForm, defaultTherapistFee: Number(e.target.value) })}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    You can set therapist-specific fees later.
                  </span>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Tax (Optional)</label>
                  <select
                    className="r-form-input"
                    value={addForm.tax}
                    onChange={(e) => setAddForm({ ...addForm, tax: e.target.value })}
                  >
                    <option value="None">None</option>
                    <option value="5% GST">5% GST</option>
                    <option value="12% GST">12% GST</option>
                    <option value="18% GST">18% GST</option>
                  </select>
                </div>

                {/* Include in Online Booking Toggle */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  background: '#F8FAFC',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0'
                }}>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.88rem' }}>
                      Include in Online Booking
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Allow patients to book this service online from their portal or app.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={addForm.onlineBooking}
                    onChange={(e) => setAddForm({ ...addForm, onlineBooking: e.target.checked })}
                    style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#0D9488' }}
                  />
                </div>
              </div>

              {/* Bottom Nav */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
                <button
                  type="button"
                  className="r-btn r-btn-outline"
                  onClick={() => setAddStep(1)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="r-btn r-btn-primary"
                  style={{ background: '#0D9488', borderColor: '#0D9488' }}
                  onClick={() => setAddStep(3)}
                  id="add-step2-next"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Additional Settings */}
          {addStep === 3 && (
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', marginBottom: '20px' }}>
                Additional Settings
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="r-form-group">
                  <label className="r-form-label">Initial Service Status</label>
                  <select
                    className="r-form-input"
                    value={addForm.status}
                    onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                  >
                    <option value="Active">Active (Immediately Available)</option>
                    <option value="Inactive">Inactive (Hidden)</option>
                    <option value="Coming Soon">Coming Soon (Preview Only)</option>
                  </select>
                </div>

                <div style={{
                  padding: '16px',
                  background: '#F0FDFA',
                  border: '1px solid #CCFBF1',
                  borderRadius: '10px',
                  fontSize: '0.84rem',
                  color: '#0F766E'
                }}>
                  <div style={{ fontWeight: '700', marginBottom: '4px' }}>
                    💡 Note on Therapist Assignment
                  </div>
                  <div>
                    Once you create the service, you can assign therapists and configure practitioner-specific fee structures in the <strong>Manage Therapists</strong> and <strong>Manage Pricing</strong> tabs.
                  </div>
                </div>
              </div>

              {/* Bottom Nav */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
                <button
                  type="button"
                  className="r-btn r-btn-outline"
                  onClick={() => setAddStep(2)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="r-btn r-btn-primary"
                  style={{ background: '#0D9488', borderColor: '#0D9488' }}
                  onClick={() => setAddStep(4)}
                  id="add-step3-next"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Create */}
          {addStep === 4 && (
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', marginBottom: '20px' }}>
                Review & Create
              </h2>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                fontSize: '0.86rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Service Name:</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{addForm.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Category:</span>
                  <span style={{ fontWeight: '600', color: '#0F172A' }}>{addForm.category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Duration:</span>
                  <span style={{ fontWeight: '600', color: '#0F172A' }}>{addForm.duration} minutes</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Base Price:</span>
                  <span style={{ fontWeight: '700', color: '#0D9488' }}>₹{addForm.basePrice?.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Tax Rate:</span>
                  <span style={{ color: '#0F172A' }}>{addForm.tax}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Online Booking:</span>
                  <span style={{ fontWeight: '700', color: addForm.onlineBooking ? '#059669' : '#DC2626' }}>
                    {addForm.onlineBooking ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Status:</span>
                  <span style={{ fontWeight: '700', color: addForm.status === 'Active' ? '#059669' : '#D97706' }}>
                    {addForm.status}
                  </span>
                </div>
              </div>

              {/* Bottom Nav */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
                <button
                  type="button"
                  className="r-btn r-btn-outline"
                  onClick={() => setAddStep(3)}
                  disabled={isSubmitting}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="r-btn r-btn-primary"
                  style={{ background: '#0D9488', borderColor: '#0D9488' }}
                  onClick={handleCreateServiceSubmit}
                  disabled={isSubmitting}
                  id="btn-create-service-submit"
                >
                  {isSubmitting ? 'Creating...' : 'Create Service'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // RENDER SCREEN 4: SERVICE DETAILS PAGE
  // -------------------------------------------------------------
  const renderServiceDetails = () => {
    if (!selectedService) return null;

    const assignedCount = serviceDetails?.assignedTherapists?.length || 0;
    const apptsCount = serviceDetails?.appointments?.length || 0;

    return (
      <div>
        {/* Top Back Nav */}
        <button
          onClick={() => setSubView('list')}
          style={{
            background: 'none',
            border: 'none',
            color: '#0D9488',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.88rem',
            marginBottom: '16px',
            padding: 0
          }}
        >
          ← Back to Services
        </button>

        {/* Hero Banner Header */}
        <div style={{
          background: '#FFFFFF',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            {/* Thumbnail */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '2.4rem'
            }}>
              💆‍♂️
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
                  {selectedService.name}
                </h1>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  background: selectedService.status === 'Active' ? '#DCFCE7' : '#FEE2E2',
                  color: selectedService.status === 'Active' ? '#15803D' : '#B91C1C'
                }}>
                  ● {selectedService.status}
                </span>
              </div>

              <div style={{ fontSize: '0.84rem', color: '#64748B', marginBottom: '6px' }}>
                {selectedService.category}
              </div>

              <p style={{ margin: '0 0 10px 0', fontSize: '0.82rem', color: '#475569', maxWidth: '600px' }}>
                {selectedService.description || 'A one-on-one therapy session focused on pain relief, mobility restoration, and functional recovery.'}
              </p>

              {/* Pill Chips */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ background: '#F1F5F9', color: '#334155', fontSize: '0.78rem', fontWeight: '700', padding: '4px 10px', borderRadius: '6px' }}>
                  ⏱️ {selectedService.duration} minutes
                </span>
                <span style={{ background: '#CCFBF1', color: '#0F766E', fontSize: '0.78rem', fontWeight: '700', padding: '4px 10px', borderRadius: '6px' }}>
                  ₹{selectedService.basePrice?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => handleOpenEditModal(selectedService)}
              className="r-btn r-btn-outline"
              style={{ padding: '8px 16px', fontSize: '0.84rem' }}
              id="details-edit-service-btn"
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => handleToggleStatus(selectedService)}
              className="r-btn r-btn-outline"
              style={{
                padding: '8px 14px',
                fontSize: '0.84rem',
                color: selectedService.status === 'Active' ? '#DC2626' : '#059669'
              }}
            >
              {selectedService.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>

        {/* 5 Tabs Navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #E2E8F0',
          gap: '4px',
          marginBottom: '20px'
        }}>
          {[
            { key: 'Overview', label: 'Overview' },
            { key: 'Therapists', label: `Therapists (${assignedCount})` },
            { key: 'Appointments', label: `Appointments (${apptsCount})` },
            { key: 'Pricing', label: 'Pricing' },
            { key: 'Activity', label: 'Activity' }
          ].map(tab => {
            const isActive = detailsTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setDetailsTab(tab.key)}
                id={`tab-service-${tab.key.toLowerCase()}`}
                style={{
                  padding: '10px 18px',
                  border: 'none',
                  borderBottom: isActive ? '2px solid #0D9488' : '2px solid transparent',
                  background: 'transparent',
                  color: isActive ? '#0D9488' : '#64748B',
                  fontSize: '0.86rem',
                  fontWeight: isActive ? '700' : '600',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {detailsTab === 'Overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            {/* Left Card: Service Information */}
            <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', marginBottom: '18px' }}>
                Service Information
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Service Name:</span>
                  <span style={{ fontWeight: '700', color: '#0F172A' }}>{selectedService.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Category:</span>
                  <span style={{ color: '#0F172A', fontWeight: '600' }}>{selectedService.category}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Description:</span>
                  <span style={{ color: '#334155', lineHeight: 1.5 }}>{selectedService.description || 'N/A'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Duration:</span>
                  <span style={{ fontWeight: '600', color: '#0F172A' }}>{selectedService.duration} minutes</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Base Price:</span>
                  <span style={{ fontWeight: '700', color: '#0D9488' }}>₹{selectedService.basePrice?.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Tax:</span>
                  <span style={{ color: '#0F172A' }}>{selectedService.tax || '5% GST'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Status:</span>
                  <span style={{ fontWeight: '700', color: selectedService.status === 'Active' ? '#059669' : '#DC2626' }}>
                    {selectedService.status}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Online Booking:</span>
                  <span style={{ fontWeight: '700', color: selectedService.onlineBooking ? '#059669' : '#DC2626' }}>
                    {selectedService.onlineBooking ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px' }}>
                  <span style={{ color: '#64748B' }}>Created On:</span>
                  <span style={{ color: '#475569' }}>{new Date(selectedService.createdAt).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Last Updated:</span>
                  <span style={{ color: '#475569' }}>{new Date(selectedService.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Image & Quick Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Service Image Card */}
              <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A', marginBottom: '14px' }}>
                  Service Image
                </h4>
                <div style={{
                  height: '140px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #F0FDFA 0%, #CCFBF1 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem'
                }}>
                  💆‍♂️
                </div>
              </div>

              {/* Quick Actions Card */}
              <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A', marginBottom: '14px' }}>
                  Quick Actions
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    onClick={() => handleOpenEditModal(selectedService)}
                    className="r-btn r-btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '10px', padding: '10px 14px' }}
                  >
                    <span>✏️</span>
                    <span>Edit Service</span>
                  </button>

                  <button
                    onClick={() => handleOpenManageTherapists(selectedService)}
                    className="r-btn r-btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '10px', padding: '10px 14px' }}
                    id="qa-manage-therapists"
                  >
                    <span>👥</span>
                    <span>Manage Therapists</span>
                  </button>

                  <button
                    onClick={() => handleOpenManagePricing(selectedService)}
                    className="r-btn r-btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '10px', padding: '10px 14px' }}
                    id="qa-manage-pricing"
                  >
                    <span>💰</span>
                    <span>Manage Pricing</span>
                  </button>

                  <button
                    onClick={() => setDetailsTab('Appointments')}
                    className="r-btn r-btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '10px', padding: '10px 14px' }}
                  >
                    <span>📅</span>
                    <span>View Appointments</span>
                  </button>

                  <button
                    onClick={() => handleDeleteService(selectedService)}
                    className="r-btn r-btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '10px', padding: '10px 14px', color: '#DC2626', borderColor: '#FCA5A5' }}
                  >
                    <span>🚫</span>
                    <span>Deactivate Service</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THERAPISTS */}
        {detailsTab === 'Therapists' && (
          <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
                  Assigned Practitioners ({assignedCount})
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  Therapists authorized to conduct this treatment at your branch.
                </p>
              </div>
              <button
                onClick={() => handleOpenManageTherapists(selectedService)}
                className="r-btn r-btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.82rem', background: '#0D9488', borderColor: '#0D9488' }}
              >
                + Assign More
              </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                  <th style={{ padding: '10px 12px' }}>Therapist</th>
                  <th style={{ padding: '10px 12px' }}>Specialization</th>
                  <th style={{ padding: '10px 12px' }}>Fee (₹)</th>
                  <th style={{ padding: '10px 12px' }}>Pricing Rule</th>
                  <th style={{ padding: '10px 12px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {(serviceDetails?.assignedTherapists || []).length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>
                      No therapists assigned to this service yet.
                    </td>
                  </tr>
                ) : (
                  (serviceDetails?.assignedTherapists || []).map(ts => (
                    <tr key={ts._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#0F172A' }}>
                        {ts.therapist?.name}
                      </td>
                      <td style={{ padding: '12px', color: '#475569' }}>
                        {ts.therapist?.specialization || 'Physiotherapy'}
                      </td>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#0D9488' }}>
                        ₹{ts.customFee?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px', color: '#64748B' }}>
                        {ts.useDefaultFee ? 'Uses Base Price' : 'Custom Fee'}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700', background: '#DCFCE7', color: '#15803D' }}>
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

        {/* TAB 3: APPOINTMENTS */}
        {detailsTab === 'Appointments' && (
          <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', marginBottom: '16px' }}>
              Service Appointments ({apptsCount})
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                  <th style={{ padding: '10px 12px' }}>Date</th>
                  <th style={{ padding: '10px 12px' }}>Patient</th>
                  <th style={{ padding: '10px 12px' }}>Practitioner</th>
                  <th style={{ padding: '10px 12px' }}>Status</th>
                  <th style={{ padding: '10px 12px' }}>Fee</th>
                </tr>
              </thead>
              <tbody>
                {(serviceDetails?.appointments || []).length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>
                      No appointments booked for this service yet.
                    </td>
                  </tr>
                ) : (
                  (serviceDetails?.appointments || []).map(a => (
                    <tr key={a._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px', fontWeight: '600' }}>
                        {new Date(a.date).toLocaleDateString()} {a.startTime}
                      </td>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#0F172A' }}>
                        {a.patient?.name || 'Patient'}
                      </td>
                      <td style={{ padding: '12px', color: '#475569' }}>
                        {a.therapist?.name || 'Assigned Therapist'}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700', background: a.status === 'Checked In' ? '#DBEAFE' : '#DCFCE7', color: a.status === 'Checked In' ? '#1D4ED8' : '#15803D' }}>
                          {a.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#0F172A' }}>
                        ₹{a.appointmentFee || selectedService.basePrice}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: PRICING */}
        {detailsTab === 'Pricing' && (
          <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
                  Therapist Fee Structure
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  Base price is ₹{selectedService.basePrice}. Practitioners can charge custom overrides.
                </p>
              </div>
              <button
                onClick={() => handleOpenManagePricing(selectedService)}
                className="r-btn r-btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.82rem', background: '#0D9488', borderColor: '#0D9488' }}
              >
                Configure Pricing Matrix
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(serviceDetails?.assignedTherapists || []).map(ts => (
                <div
                  key={ts._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    fontSize: '0.86rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: '#475569' }}>
                      {ts.therapist?.name?.charAt(0) || 'T'}
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', color: '#0F172A' }}>{ts.therapist?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{ts.therapist?.specialization}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      {ts.useDefaultFee ? 'Base Price' : 'Custom Fee'}
                    </span>
                    <span style={{ fontWeight: '800', color: '#0D9488', fontSize: '1rem' }}>
                      ₹{ts.customFee?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ACTIVITY */}
        {detailsTab === 'Activity' && (
          <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', marginBottom: '18px' }}>
              Service Activity Log
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(selectedService.activityLog || []).length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#64748B', fontSize: '0.86rem' }}>
                  No activity recorded yet.
                </div>
              ) : (
                [...(selectedService.activityLog || [])].reverse().map((log, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px 14px',
                      background: '#F8FAFC',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      borderLeft: '3px solid #0D9488'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span style={{ fontWeight: '700', color: '#0F172A' }}>{log.action}</span>
                        <span style={{ color: '#94A3B8', fontSize: '0.75rem' }}>
                          {new Date(log.date).toLocaleString()}
                        </span>
                      </div>
                      <div style={{ color: '#475569' }}>{log.details}</div>
                      <div style={{ color: '#64748B', fontSize: '0.75rem', marginTop: '4px' }}>
                        By: {log.performedByName || 'Admin'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER SCREEN 5: MANAGE SERVICE THERAPISTS
  // -------------------------------------------------------------
  const renderManageTherapists = () => {
    if (!selectedService) return null;

    const assigned = serviceTherapistsData.assigned || [];
    const available = serviceTherapistsData.available || [];

    return (
      <div>
        {/* Top Back Nav */}
        <button
          onClick={() => setSubView(serviceDetails ? 'details' : 'list')}
          style={{
            background: 'none',
            border: 'none',
            color: '#0D9488',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.88rem',
            marginBottom: '16px',
            padding: 0
          }}
        >
          ← Back to Services
        </button>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F172A', margin: '0 0 2px 0' }}>
              Manage Therapists
            </h1>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
              Assign therapists who provide this service.
            </p>
          </div>

          <button
            onClick={() => {
              setSelectedTherapistIdsToAssign([]);
              setIsAssignModalOpen(true);
            }}
            className="r-btn r-btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.86rem', background: '#0D9488', borderColor: '#0D9488' }}
            id="btn-open-assign-therapist-modal"
          >
            + Assign Therapist
          </button>
        </div>

        {/* Mini Service Card Summary */}
        <div style={{
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: '10px',
          border: '1px solid #E2E8F0',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#F0FDFA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: '#0D9488' }}>
            💆‍♂️
          </div>
          <div>
            <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '1rem' }}>
              {selectedService.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
              {selectedService.duration} minutes | Base Price: ₹{selectedService.basePrice?.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Assigned Therapists Table */}
        <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.9rem' }}>
              Assigned Therapists ({assigned.length})
            </span>
            <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
              {available.length} more available in branch
            </span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '12px 14px', width: '36px' }}>#</th>
                <th style={{ padding: '12px 16px' }}>Therapist</th>
                <th style={{ padding: '12px 16px' }}>Specialization</th>
                <th style={{ padding: '12px 16px' }}>Fee (₹)</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {assigned.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>
                    No therapists assigned yet. Click "+ Assign Therapist" to add practitioners.
                  </td>
                </tr>
              ) : (
                assigned.map((item, idx) => (
                  <tr key={item._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px', color: '#64748B', fontWeight: '600' }}>
                      {idx + 1}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: '#334155' }}>
                          {item.therapist?.name?.charAt(0) || 'T'}
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', color: '#0F172A' }}>{item.therapist?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{item.therapist?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#475569' }}>
                      {item.therapist?.specialization || 'Orthopedic'}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: '700', color: '#0D9488' }}>
                      ₹{item.customFee?.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700', background: '#DCFCE7', color: '#15803D' }}>
                        ● Active
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleRemoveTherapist(item.therapist?._id, item.therapist?.name)}
                        className="r-btn r-btn-outline"
                        style={{ padding: '4px 8px', fontSize: '0.76rem', color: '#DC2626', borderColor: '#FCA5A5' }}
                        title="Remove Assignment"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER SCREEN 6: MANAGE SERVICE PRICING
  // -------------------------------------------------------------
  const renderManagePricing = () => {
    if (!selectedService) return null;

    return (
      <div>
        {/* Top Back Nav */}
        <button
          onClick={() => setSubView(serviceDetails ? 'details' : 'list')}
          style={{
            background: 'none',
            border: 'none',
            color: '#0D9488',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.88rem',
            marginBottom: '16px',
            padding: 0
          }}
        >
          ← Back to Services
        </button>

        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F172A', margin: '0 0 2px 0' }}>
            Manage Pricing
          </h1>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
            Set different fees for individual therapists for this service.
          </p>
        </div>

        {/* Mini Service Card Summary */}
        <div style={{
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: '10px',
          border: '1px solid #E2E8F0',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#F0FDFA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: '#0D9488' }}>
            💆‍♂️
          </div>
          <div>
            <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '1rem' }}>
              {selectedService.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
              {selectedService.duration} minutes | Base Price: <strong style={{ color: '#0D9488' }}>₹{selectedService.basePrice?.toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>

        {/* Pricing Table */}
        <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '12px 16px' }}>Therapist</th>
                <th style={{ padding: '12px 16px' }}>Specialization</th>
                <th style={{ padding: '12px 16px' }}>Custom Fee (₹)</th>
                <th style={{ padding: '12px 16px' }}>Use Default</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Effective Fee</th>
              </tr>
            </thead>
            <tbody>
              {pricingMatrix.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>
                    No therapists assigned. Please assign therapists first.
                  </td>
                </tr>
              ) : (
                pricingMatrix.map((item, index) => {
                  const effectiveFee = item.useDefaultFee ? selectedService.basePrice : item.customFee;
                  return (
                    <tr key={item.therapistId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: '#334155' }}>
                            {item.name?.charAt(0) || 'T'}
                          </div>
                          <div style={{ fontWeight: '700', color: '#0F172A' }}>
                            {item.name}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#475569' }}>
                        {item.specialization || 'Physiotherapy'}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ position: 'relative', maxWidth: '140px' }}>
                          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontWeight: '700', color: '#64748B' }}>
                            ₹
                          </span>
                          <input
                            type="number"
                            className="r-form-input"
                            style={{ paddingLeft: '24px', paddingRight: '8px', paddingBottom: '6px', paddingTop: '6px', fontSize: '0.84rem' }}
                            value={item.customFee}
                            disabled={item.useDefaultFee}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setPricingMatrix(prev => prev.map((p, i) => i === index ? { ...p, customFee: val } : p));
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={item.useDefaultFee}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setPricingMatrix(prev => prev.map((p, i) => i === index ? {
                                ...p,
                                useDefaultFee: checked,
                                customFee: checked ? selectedService.basePrice : p.customFee
                              } : p));
                            }}
                            style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0D9488' }}
                          />
                          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: item.useDefaultFee ? '#0D9488' : '#64748B' }}>
                            {item.useDefaultFee ? 'ON (Base Price)' : 'OFF (Custom)'}
                          </span>
                        </label>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: '800', color: '#0D9488', fontSize: '0.95rem' }}>
                        ₹{effectiveFee?.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Bottom Actions */}
          <div style={{
            padding: '16px 20px',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            background: '#F8FAFC'
          }}>
            <button
              onClick={() => setSubView(serviceDetails ? 'details' : 'list')}
              className="r-btn r-btn-outline"
            >
              Cancel
            </button>
            <button
              onClick={handleSavePricingMatrix}
              className="r-btn r-btn-primary"
              style={{ background: '#0D9488', borderColor: '#0D9488' }}
              id="btn-save-pricing-matrix"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', color: '#0F172A', paddingBottom: '60px' }}>
      {/* Sub-view Switcher */}
      {subView === 'list' && renderServicesList()}
      {subView === 'add' && renderAddServiceWizard()}
      {subView === 'details' && renderServiceDetails()}
      {subView === 'manage-therapists' && renderManageTherapists()}
      {subView === 'manage-pricing' && renderManagePricing()}

      {/* ASSIGN THERAPIST MODAL */}
      {isAssignModalOpen && (
        <div className="r-modal-backdrop" onClick={() => setIsAssignModalOpen(false)}>
          <div className="r-modal-dialog" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="r-modal-header">
              <h3 className="r-modal-title">Assign Branch Therapists</h3>
              <button
                className="r-modal-close-btn"
                id="btn-close-assign-modal"
                onClick={() => setIsAssignModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="r-modal-body">
              <p style={{ margin: '0 0 14px 0', fontSize: '0.84rem', color: '#64748B' }}>
                Select therapists from <strong>Varanasi Branch</strong> to assign to <strong>{selectedService?.name}</strong>.
              </p>

              {(serviceTherapistsData.available || []).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 20px', color: '#94A3B8', fontSize: '0.86rem' }}>
                  All branch therapists are currently assigned to this service.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
                  {(serviceTherapistsData.available || []).map((t) => {
                    const isChecked = selectedTherapistIdsToAssign.includes(t._id);
                    return (
                      <label
                        key={t._id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          border: isChecked ? '1.5px solid #0D9488' : '1px solid #E2E8F0',
                          background: isChecked ? '#F0FDFA' : '#FFFFFF',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleTherapistSelection(t._id)}
                          style={{ accentColor: '#0D9488', width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '700', fontSize: '0.86rem', color: '#0F172A' }}>
                            {t.name}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            {t.specialization || 'General'} • {t.email}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="r-modal-footer">
              <button
                className="r-btn r-btn-outline"
                id="btn-cancel-assign-modal"
                onClick={() => setIsAssignModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="r-btn r-btn-primary"
                style={{ background: '#0D9488', borderColor: '#0D9488' }}
                disabled={(serviceTherapistsData.available || []).length === 0}
                onClick={handleConfirmAssignTherapists}
                id="btn-confirm-assign-therapists"
              >
                Assign Selected ({selectedTherapistIdsToAssign.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT SERVICE MODAL */}
      {isEditModalOpen && (
        <div className="r-modal-backdrop">
          <div className="r-modal-dialog" style={{ maxWidth: '580px' }}>
            <div className="r-modal-header">
              <h3 className="r-modal-title">Edit Service Details</h3>
              <button className="r-modal-close-btn" onClick={() => setIsEditModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSaveEditService}>
              <div className="r-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="r-form-group">
                  <label className="r-form-label">Service Name *</label>
                  <input
                    type="text"
                    className="r-form-input"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="r-form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="r-form-group">
                    <label className="r-form-label">Category *</label>
                    <select
                      className="r-form-input"
                      value={editForm.category || 'Physiotherapy'}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    >
                      <option value="Physiotherapy">Physiotherapy</option>
                      <option value="Consultation">Consultation</option>
                      <option value="Occupational Therapy">Occupational Therapy</option>
                      <option value="Speech Therapy">Speech Therapy</option>
                      <option value="Rehabilitation">Rehabilitation</option>
                    </select>
                  </div>

                  <div className="r-form-group">
                    <label className="r-form-label">Status *</label>
                    <select
                      className="r-form-input"
                      value={editForm.status || 'Active'}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Coming Soon">Coming Soon</option>
                    </select>
                  </div>
                </div>

                <div className="r-form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="r-form-group">
                    <label className="r-form-label">Duration (minutes) *</label>
                    <input
                      type="number"
                      className="r-form-input"
                      value={editForm.duration || 60}
                      onChange={(e) => setEditForm({ ...editForm, duration: Number(e.target.value) })}
                      required
                    />
                  </div>

                  <div className="r-form-group">
                    <label className="r-form-label">Base Price (₹) *</label>
                    <input
                      type="number"
                      className="r-form-input"
                      value={editForm.basePrice || 1000}
                      onChange={(e) => setEditForm({ ...editForm, basePrice: Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div className="r-form-group">
                  <label className="r-form-label">Description</label>
                  <textarea
                    className="r-form-input"
                    rows="3"
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    checked={editForm.onlineBooking}
                    onChange={(e) => setEditForm({ ...editForm, onlineBooking: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0D9488' }}
                  />
                  <span style={{ fontSize: '0.84rem', fontWeight: '600', color: '#0F172A' }}>
                    Enable for Patient Online Booking
                  </span>
                </div>
              </div>

              <div className="r-modal-footer">
                <button type="button" className="r-btn r-btn-outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="r-btn r-btn-primary" style={{ background: '#0D9488', borderColor: '#0D9488' }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
