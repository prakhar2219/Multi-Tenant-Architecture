import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import '../receptionist/ReceptionistPages.css';

export default function BranchAdminPatientsView({ initialView = 'list' }) {
  const {
    patients,
    setPatients,
    appointments = [],
    staff = [],
    branches = [],
    user,
    apiFetch,
    showToast,
    selectedPatient,
    setSelectedPatient,
    handleCreatePatient,
    setNewApptPatient,
    setCurrentView
  } = useAppContext();

  // Internal view: 'list' or 'add-patient'
  const [subView, setSubView] = useState(initialView === 'add-patient' ? 'add-patient' : 'list');

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState('Overview');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals state
  const [isEditPatientOpen, setIsEditPatientOpen] = useState(false);
  const [editPatientData, setEditPatientData] = useState({});
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookTherapistId, setBookTherapistId] = useState('');
  const [bookDate, setBookDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookTime, setBookTime] = useState('10:00 AM');
  const [bookService, setBookService] = useState('Physiotherapy Consultation');
  const [bookDuration, setBookDuration] = useState('45');
  const [bookNotes, setBookNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  // Document upload state
  const [drawerDocFile, setDrawerDocFile] = useState(null);
  const [drawerDocTitle, setDrawerDocTitle] = useState('');
  const [isUploadingDrawerDoc, setIsUploadingDrawerDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  // Treatment plan edit state
  const [isEditingDrawerPlan, setIsEditingDrawerPlan] = useState(false);
  const [editPlanCondition, setEditPlanCondition] = useState('');
  const [editPlanFrequency, setEditPlanFrequency] = useState('Twice a week');
  const [editPlanDuration, setEditPlanDuration] = useState('6 weeks');
  const [editPlanPlannedSessions, setEditPlanPlannedSessions] = useState(12);
  const [editPlanGoals, setEditPlanGoals] = useState('');
  const [editPlanApproach, setEditPlanApproach] = useState('');
  const [editPlanStatus, setEditPlanStatus] = useState('Active');

  // Past visits state
  const [patientPastVisits, setPatientPastVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);

  // Add Patient Form State
  const [newPtName, setNewPtName] = useState('');
  const [newPtEmail, setNewPtEmail] = useState('');
  const [newPtPhone, setNewPtPhone] = useState('');
  const [newPtPassword, setNewPtPassword] = useState('Welcome123');
  const [newPtDob, setNewPtDob] = useState('1990-01-01');
  const [newPtGender, setNewPtGender] = useState('Male');
  const [newPtAddress, setNewPtAddress] = useState('');
  const [newPtCity, setNewPtCity] = useState('');
  const [newPtState, setNewPtState] = useState('');
  const [newPtPinCode, setNewPtPinCode] = useState('');
  const [newPtEmergencyName, setNewPtEmergencyName] = useState('');
  const [newPtEmergencyPhone, setNewPtEmergencyPhone] = useState('');
  const [newPtEmergencyRel, setNewPtEmergencyRel] = useState('');
  const [newPtTherapist, setNewPtTherapist] = useState('');
  const [newPtInjuryNotes, setNewPtInjuryNotes] = useState('');
  const [newPtMedicalHistory, setNewPtMedicalHistory] = useState('');
  const [isSubmittingPatient, setIsSubmittingPatient] = useState(false);

  // Sync initialView prop
  useEffect(() => {
    if (initialView === 'add-patient') {
      setSubView('add-patient');
    } else {
      setSubView('list');
    }
  }, [initialView]);

  // Branch Therapists for dropdowns
  const branchTherapists = staff.filter(s => s.role === 'THERAPIST');

  // Branch patients (strictly scoped to branch if specified)
  const currentBranchId = user?.branch?._id || user?.branch?.id || user?.branch;
  const currentBranchName = user?.branch?.name || (branches && branches[0]?.name) || 'Varanasi Branch';

  const branchPatients = (patients || []).filter(p => {
    if (!currentBranchId) return true;
    const pBranchId = p.primaryBranch?._id || p.primaryBranch?.id || p.primaryBranch;
    return !pBranchId || pBranchId.toString() === currentBranchId.toString();
  });

  // Filter patients based on search and status
  const filteredPatients = branchPatients.filter(p => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      (p.name || '').toLowerCase().includes(query) ||
      (p.patientId || '').toLowerCase().includes(query) ||
      (p.email || '').toLowerCase().includes(query) ||
      (p.phone || '').includes(query);
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Selected patient for drawer
  const activePatient = selectedPatient || filteredPatients[0] || null;

  // Fetch patient past visits when active patient changes
  useEffect(() => {
    if (!activePatient?._id) {
      setPatientPastVisits([]);
      return;
    }

    const fetchVisits = async () => {
      setLoadingVisits(true);
      try {
        const res = await apiFetch(`/clinical-sessions/patient/${activePatient._id}`);
        if (res?.data && Array.isArray(res.data)) {
          setPatientPastVisits(res.data);
        } else {
          setPatientPastVisits([]);
        }
      } catch (err) {
        // Fallback to filtering completed appointments
        const pAppts = (appointments || []).filter(a => {
          const aId = a.patient?._id || a.patient?.id || a.patient;
          return aId && aId.toString() === activePatient._id.toString();
        });
        const completed = pAppts.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
        setPatientPastVisits(completed.map(a => ({
          date: a.date,
          therapist: a.therapist,
          treatmentProvided: a.notes || a.service || 'Physiotherapy Consultation',
          clinicalAssessment: a.notes || 'Routine follow-up assessment.'
        })));
      } finally {
        setLoadingVisits(false);
      }
    };

    fetchVisits();
  }, [activePatient?._id]);

  // Compute patient appointment metrics
  let patientAppointments = [];
  let completedAppts = [];
  let upcomingAppts = [];
  let firstVisitDate = 'N/A';
  let lastVisitDate = 'N/A';
  let nextVisitDate = 'N/A';
  let totalSessions = 0;

  if (activePatient) {
    const patientIdStr = activePatient._id ? activePatient._id.toString() : '';
    patientAppointments = (appointments || []).filter(a => {
      const aPatientId = a.patient?._id || a.patient?.id || a.patient;
      return aPatientId && aPatientId.toString() === patientIdStr;
    });

    completedAppts = patientAppointments.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
    upcomingAppts = patientAppointments.filter(a =>
      ['Scheduled', 'Confirmed', 'Checked In'].includes(a.status) &&
      new Date(a.date) >= new Date().setHours(0, 0, 0, 0)
    );

    const sortedAppts = [...patientAppointments].sort((a, b) => new Date(a.date) - new Date(b.date));
    if (sortedAppts.length > 0) {
      firstVisitDate = new Date(sortedAppts[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    if (completedAppts.length > 0) {
      const sortedCompleted = [...completedAppts].sort((a, b) => new Date(b.date) - new Date(a.date));
      lastVisitDate = new Date(sortedCompleted[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    totalSessions = completedAppts.length;

    if (upcomingAppts.length > 0) {
      const sortedUpcoming = [...upcomingAppts].sort((a, b) => new Date(a.date) - new Date(b.date));
      nextVisitDate = new Date(sortedUpcoming[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  }

  // Age calculation helper
  const getAge = (dobString) => {
    if (!dobString) return '32';
    const birth = new Date(dobString);
    if (isNaN(birth.getTime())) return '32';
    const diff = Date.now() - birth.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  // Compute statistics counts
  const now = new Date();
  const totalPatientsCount = branchPatients.length;
  const activePatientsCount = branchPatients.filter(p => p.status === 'Active' || p.status === 'ACTIVE' || !p.status).length;
  const newPatientsThisMonthCount = branchPatients.filter(p => {
    if (!p.createdAt) return false;
    const d = new Date(p.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  // Pagination logic
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Document upload handler
  const handleUploadDrawerDocument = async (patientId) => {
    if (!drawerDocFile) {
      showToast?.('Please select a file to upload first.');
      return;
    }
    if (!drawerDocTitle.trim()) {
      showToast?.('Please enter a document title.');
      return;
    }

    setIsUploadingDrawerDoc(true);
    try {
      const formData = new FormData();
      formData.append('document', drawerDocFile);

      const uploadRes = await apiFetch('/patients/upload-document', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes || !uploadRes.url) {
        throw new Error('Upload failed: Did not return file URL');
      }

      const finalUrl = uploadRes.url;
      const targetPatient = branchPatients.find(p => p._id === patientId) || {};
      const currentDocs = targetPatient.medicalDocuments || [];
      const newDocs = [...currentDocs, {
        title: drawerDocTitle.trim(),
        url: finalUrl,
        uploadedAt: new Date().toISOString(),
        uploadedBy: 'Branch Admin'
      }];

      const res = await apiFetch(`/patients/${patientId}`, {
        method: 'PUT',
        body: JSON.stringify({ medicalDocuments: newDocs })
      });

      if (typeof setPatients === 'function') {
        setPatients(prev => prev.map(p => p._id === patientId ? res.data : p));
      }

      if (selectedPatient && selectedPatient._id === patientId) {
        setSelectedPatient(res.data);
      }

      showToast?.('Document uploaded and linked to patient file successfully!');
      setDrawerDocTitle('');
      setDrawerDocFile(null);
      const fileInput = document.getElementById('ba-drawer-doc-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      showToast?.(err.message || 'Upload error');
    } finally {
      setIsUploadingDrawerDoc(false);
    }
  };

  // Treatment plan helpers
  const startEditingDrawerPlan = () => {
    if (!activePatient) return;
    const tp = activePatient.treatmentPlan || {};
    setEditPlanCondition(tp.condition || activePatient.injuryNotes || '');
    setEditPlanFrequency(tp.frequency || 'Twice a week');
    setEditPlanDuration(tp.duration || '6 weeks');
    setEditPlanPlannedSessions(tp.plannedSessions || 12);
    setEditPlanGoals(tp.goals || 'Pain reduction, mobility improvement');
    setEditPlanApproach(tp.approach || 'Manual Therapy, Strengthening');
    setEditPlanStatus(tp.status || 'Active');
    setIsEditingDrawerPlan(true);
  };

  const saveEditedDrawerPlan = async () => {
    if (!activePatient) return;

    try {
      const payload = {
        treatmentPlan: {
          condition: editPlanCondition.trim(),
          frequency: editPlanFrequency.trim(),
          duration: editPlanDuration.trim(),
          plannedSessions: Number(editPlanPlannedSessions) || 12,
          goals: editPlanGoals.trim(),
          approach: editPlanApproach.trim(),
          status: editPlanStatus,
          startDate: activePatient.treatmentPlan?.startDate || new Date().toISOString()
        }
      };

      const res = await apiFetch(`/patients/${activePatient._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (typeof setPatients === 'function') {
        setPatients(prev => prev.map(p => p._id === activePatient._id ? res.data : p));
      }

      if (selectedPatient && selectedPatient._id === activePatient._id) {
        setSelectedPatient(res.data);
      }

      showToast?.('Treatment Plan updated successfully!');
      setIsEditingDrawerPlan(false);
    } catch (err) {
      showToast?.(err.message || 'Failed to update plan');
    }
  };

  // Status Change handler (Active, Inactive, Discharged)
  const handleStatusChange = async (patientId, newStatus) => {
    try {
      const res = await apiFetch(`/patients/${patientId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (res && res.data) {
        setPatients(prev => prev.map(p => p._id === patientId ? res.data : p));
        if (selectedPatient && selectedPatient._id === patientId) {
          setSelectedPatient(res.data);
        }
        showToast?.(`Patient status updated to ${newStatus}`);
      }
    } catch (err) {
      showToast?.(err.message || 'Failed to update status');
    }
  };

  // Edit Patient Modal Helpers
  const openEditModal = (p) => {
    setEditPatientData({
      _id: p._id,
      name: p.name || '',
      email: p.email || '',
      phone: p.phone || '',
      assignedTherapist: p.assignedTherapist?._id || p.assignedTherapist || '',
      injuryNotes: p.injuryNotes || '',
      status: p.status || 'Active',
      gender: p.gender || 'Male',
      dob: p.dob ? new Date(p.dob).toISOString().split('T')[0] : ''
    });
    setIsEditPatientOpen(true);
  };

  const handleSaveEditPatient = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: editPatientData.name,
        email: editPatientData.email,
        phone: editPatientData.phone,
        assignedTherapist: editPatientData.assignedTherapist || null,
        injuryNotes: editPatientData.injuryNotes,
        status: editPatientData.status,
        gender: editPatientData.gender,
        dob: editPatientData.dob
      };

      const res = await apiFetch(`/patients/${editPatientData._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (res && res.data) {
        setPatients(prev => prev.map(p => p._id === editPatientData._id ? res.data : p));
        if (selectedPatient && selectedPatient._id === editPatientData._id) {
          setSelectedPatient(res.data);
        }
        showToast?.('Patient profile updated successfully!');
        setIsEditPatientOpen(false);
      }
    } catch (err) {
      showToast?.(err.message || 'Failed to update patient');
    }
  };

  // Book Appointment Modal Helpers
  const openBookAppointmentModal = (p) => {
    setSelectedPatient(p);
    setBookTherapistId(p.assignedTherapist?._id || p.assignedTherapist || (branchTherapists[0]?._id || ''));
    setBookDate(new Date().toISOString().split('T')[0]);
    setBookTime('10:00 AM');
    setBookService('Physiotherapy Consultation');
    setBookDuration('45');
    setBookNotes('');
    setIsBookModalOpen(true);
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    if (!activePatient) return;

    try {
      setIsBooking(true);
      const payload = {
        patient: activePatient._id,
        therapist: bookTherapistId,
        branch: currentBranchId,
        date: bookDate,
        startTime: bookTime,
        duration: parseInt(bookDuration, 10),
        service: bookService,
        notes: bookNotes || 'Scheduled by Branch Admin',
        status: 'Scheduled',
        paymentStatus: 'Unpaid'
      };

      const res = await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res && res.data) {
        showToast?.(`Appointment scheduled successfully for ${activePatient.name}!`);
        setIsBookModalOpen(false);
        // Trigger appointment reload
        if (typeof setCurrentView === 'function') {
          // If in hub, updates appointments
        }
      }
    } catch (err) {
      showToast?.(err.message || 'Failed to schedule appointment');
    } finally {
      setIsBooking(false);
    }
  };

  // Register New Patient Form Handler
  const handleRegisterPatientSubmit = async (e) => {
    e.preventDefault();
    if (!newPtName.trim()) {
      showToast?.('Patient name is required.');
      return;
    }
    if (!newPtEmail.trim()) {
      showToast?.('Patient email is required.');
      return;
    }

    try {
      setIsSubmittingPatient(true);
      const payload = {
        name: newPtName.trim(),
        email: newPtEmail.trim().toLowerCase(),
        password: newPtPassword || 'Welcome123',
        phone: newPtPhone.trim(),
        dob: newPtDob,
        gender: newPtGender,
        primaryBranch: currentBranchId,
        assignedTherapist: newPtTherapist || undefined,
        address: newPtAddress.trim(),
        city: newPtCity.trim(),
        stateVal: newPtState.trim(),
        pinCode: newPtPinCode.trim(),
        emergencyContact: {
          name: newPtEmergencyName.trim(),
          phone: newPtEmergencyPhone.trim(),
          relationship: newPtEmergencyRel.trim()
        },
        injuryNotes: newPtInjuryNotes.trim(),
        medicalHistory: newPtMedicalHistory.trim(),
        status: 'Active'
      };

      const res = await apiFetch('/patients', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res && res.data) {
        setPatients(prev => [res.data, ...prev]);
        setSelectedPatient(res.data);
        showToast?.(`Patient ${res.data.name} onboarded successfully!`);

        // Reset form
        setNewPtName('');
        setNewPtEmail('');
        setNewPtPhone('');
        setNewPtAddress('');
        setNewPtInjuryNotes('');
        setSubView('list');
      }
    } catch (err) {
      showToast?.(err.message || 'Failed to onboard patient');
    } finally {
      setIsSubmittingPatient(false);
    }
  };

  // ==========================================
  // VIEW: REGISTER / ADD PATIENT FULL FORM
  // ==========================================
  if (subView === 'add-patient') {
    return (
      <div style={{ width: '100%', maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.2s ease-in' }}>
        {/* Top Header */}
        <div>
          <button
            type="button"
            id="back-to-patients-list-btn"
            onClick={() => setSubView('list')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0D9488',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '10px'
            }}
          >
            ← Back to Patient Directory
          </button>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800', color: '#0F172A' }}>
            Onboard & Register Patient
          </h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#64748B' }}>
            Register a new patient record scoped to <strong>{currentBranchName}</strong>.
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleRegisterPatientSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Section 1: Personal Details */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '28px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.3rem' }}>👤</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Personal Information</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Full Name <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="ba-new-patient-name"
                  value={newPtName}
                  onChange={e => setNewPtName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Email Address <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="email"
                  id="ba-new-patient-email"
                  value={newPtEmail}
                  onChange={e => setNewPtEmail(e.target.value)}
                  placeholder="e.g. ramesh@example.com"
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Phone Number <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="ba-new-patient-phone"
                  value={newPtPhone}
                  onChange={e => setNewPtPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Initial Account Password
                </label>
                <input
                  type="password"
                  value={newPtPassword}
                  onChange={e => setNewPtPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={newPtDob}
                  onChange={e => setNewPtDob(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Gender
                </label>
                <select
                  value={newPtGender}
                  onChange={e => setNewPtGender(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none', background: '#FFFFFF' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Clinical & Branch Assignment */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '28px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.3rem' }}>🏥</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Clinical & Branch Assignment</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Primary Branch Location
                </label>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: '#F1F5F9',
                  border: '1px solid #E2E8F0',
                  color: '#0F766E',
                  fontWeight: '700',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>📍</span>
                  <span>{currentBranchName} (Auto-Assigned)</span>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Assigned Therapist
                </label>
                <select
                  id="ba-new-patient-therapist"
                  value={newPtTherapist}
                  onChange={e => setNewPtTherapist(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none', background: '#FFFFFF' }}
                >
                  <option value="">-- Choose Therapist --</option>
                  {branchTherapists.map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.specialization || 'Physiotherapist'})</option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Chief Complaint / Injury Admission Notes
                </label>
                <textarea
                  rows={3}
                  id="ba-new-patient-notes"
                  value={newPtInjuryNotes}
                  onChange={e => setNewPtInjuryNotes(e.target.value)}
                  placeholder="Reason for visit, symptoms, prior injuries, specific rehabilitation goals..."
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Contact & Emergency */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '28px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.3rem' }}>📍</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Address & Emergency Contact</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '18px' }}>
              <div style={{ gridColumn: 'span 3' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Street Address
                </label>
                <input
                  type="text"
                  value={newPtAddress}
                  onChange={e => setNewPtAddress(e.target.value)}
                  placeholder="e.g. 124 Ganga Ghat Road, Lanka"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={newPtEmergencyName}
                  onChange={e => setNewPtEmergencyName(e.target.value)}
                  placeholder="e.g. Sunita Chandra"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Emergency Contact Phone
                </label>
                <input
                  type="text"
                  value={newPtEmergencyPhone}
                  onChange={e => setNewPtEmergencyPhone(e.target.value)}
                  placeholder="e.g. +91 94152 11223"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Relationship
                </label>
                <input
                  type="text"
                  value={newPtEmergencyRel}
                  onChange={e => setNewPtEmergencyRel(e.target.value)}
                  placeholder="e.g. Spouse / Parent"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '14px' }}>
            <button
              type="button"
              onClick={() => setSubView('list')}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: '600',
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-register-patient-btn"
              disabled={isSubmittingPatient}
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                border: 'none',
                background: isSubmittingPatient ? '#94A3B8' : '#0D9488',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: isSubmittingPatient ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)'
              }}
            >
              {isSubmittingPatient ? 'Registering...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // VIEW: MAIN PATIENT DIRECTORY & DRAWER
  // ==========================================
  return (
    <div style={{ animation: 'fadeIn 0.2s ease-in', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0F172A', margin: '0 0 6px 0' }}>
            Patients Directory
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#64748B', margin: 0 }}>
            Manage registered patients, clinical history, and treatment plans for <strong>{currentBranchName}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            id="ba-add-patient-top-btn"
            onClick={() => setSubView('add-patient')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: '#0D9488',
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)'
            }}
          >
            <span>+</span>
            <span>Add Patient</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            🧑‍🦽
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>{totalPatientsCount}</div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>Total Patients</div>
            <div style={{ fontSize: '0.74rem', color: '#94A3B8' }}>In {currentBranchName}</div>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            ✓
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>{activePatientsCount}</div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>Active Patients</div>
            <div style={{ fontSize: '0.74rem', color: '#059669', fontWeight: '500' }}>In treatment</div>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#F5F3FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            ✨
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', lineHeight: 1.1 }}>{newPatientsThisMonthCount}</div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>New This Month</div>
            <div style={{ fontSize: '0.74rem', color: '#7C3AED', fontWeight: '500' }}>Recent registrations</div>
          </div>
        </div>
      </div>

      {/* Main Split Content: Table on Left + Clinical Drawer on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: activePatient ? '1fr 440px' : '1fr', gap: '20px', alignItems: 'start' }}>
        {/* Patient Table Container */}
        <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          {/* Filter Bar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: '260px', flex: 1, maxWidth: '380px' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.9rem' }}>
                🔍
              </span>
              <input
                type="text"
                id="ba-patient-search-input"
                placeholder="Search by name, ID, phone, email..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.86rem', outline: 'none', background: '#F8FAFC' }}
              />
            </div>

            {/* Status Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <select
                id="ba-patient-status-filter"
                value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', color: '#334155', background: '#FFFFFF', outline: 'none' }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Discharged">Discharged</option>
              </select>

              {(searchQuery || statusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setStatusFilter('All'); setCurrentPage(1); }}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#F1F5F9', color: '#475569', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <th style={{ padding: '14px 18px' }}>Patient</th>
                  <th style={{ padding: '14px 18px' }}>Contact</th>
                  <th style={{ padding: '14px 18px' }}>Assigned Therapist</th>
                  <th style={{ padding: '14px 18px' }}>Status</th>
                  <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPatients.length > 0 ? (
                  paginatedPatients.map(p => {
                    const initials = (p.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                    const isSelected = activePatient && activePatient._id === p._id;

                    return (
                      <tr
                        key={p._id}
                        onClick={() => setSelectedPatient(p)}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          background: isSelected ? '#F0FDFA' : '#FFFFFF',
                          cursor: 'pointer',
                          transition: 'background 0.15s'
                        }}
                      >
                        {/* Patient info */}
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              background: isSelected ? '#0D9488' : '#E6F4F2',
                              color: isSelected ? '#FFFFFF' : '#0D9488',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.85rem',
                              fontWeight: '700'
                            }}>
                              {initials}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0F172A' }}>{p.name}</div>
                              <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                                {p.patientId ? `${p.patientId} • ` : ''}{getAge(p.dob)} yrs, {p.gender || 'Male'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td style={{ padding: '14px 18px', fontSize: '0.85rem', color: '#334155' }}>
                          <div>{p.phone || 'No phone'}</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{p.email}</div>
                        </td>

                        {/* Assigned Therapist */}
                        <td style={{ padding: '14px 18px', fontSize: '0.85rem', color: '#0F172A', fontWeight: '500' }}>
                          {p.assignedTherapist?.name || (branchTherapists[0]?.name || 'Unassigned')}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 18px' }}>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '0.74rem',
                            fontWeight: '700',
                            background: p.status === 'Active' || !p.status ? '#DCFCE7' : p.status === 'Discharged' ? '#E0F2FE' : '#F1F5F9',
                            color: p.status === 'Active' || !p.status ? '#166534' : p.status === 'Discharged' ? '#0369A1' : '#475569'
                          }}>
                            {p.status || 'Active'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPatient(p);
                            }}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '6px',
                              border: '1px solid #0D9488',
                              background: isSelected ? '#0D9488' : '#FFFFFF',
                              color: isSelected ? '#FFFFFF' : '#0D9488',
                              fontSize: '0.78rem',
                              fontWeight: '700',
                              cursor: 'pointer'
                            }}
                          >
                            Details →
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                      No patients found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem', color: '#64748B' }}>
            <div>
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredPatients.length)} to {Math.min(currentPage * itemsPerPage, filteredPatients.length)} of {filteredPatients.length} patients
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: currentPage === 1 ? '#94A3B8' : '#334155', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <span style={{ padding: '5px 10px', fontWeight: '700', color: '#0F766E' }}>{currentPage} / {totalPages}</span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: currentPage >= totalPages ? '#94A3B8' : '#334155', cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Clinical Drawer (Right Side) */}
        {activePatient && (
          <div style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '22px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            position: 'sticky',
            top: '20px'
          }}>
            {/* Header with Avatar & Details */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: '#E6F4F2',
                  color: '#0D9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  fontWeight: '800',
                  border: '2px solid #99F6E4'
                }}>
                  {(activePatient.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>{activePatient.name}</h2>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      background: activePatient.status === 'Active' || !activePatient.status ? '#DCFCE7' : '#F1F5F9',
                      color: activePatient.status === 'Active' || !activePatient.status ? '#166534' : '#475569'
                    }}>
                      {activePatient.status || 'Active'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>
                    {activePatient.patientId || 'PT-1002'} • {getAge(activePatient.dob)} yrs, {activePatient.gender || 'Male'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                style={{ background: 'transparent', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
                title="Close Drawer"
              >
                ✕
              </button>
            </div>

            {/* Quick Actions Bar */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                id="drawer-book-appt-btn"
                onClick={() => openBookAppointmentModal(activePatient)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#0D9488',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <span>📅</span>
                <span>Book Appt</span>
              </button>

              <button
                type="button"
                id="drawer-edit-patient-btn"
                onClick={() => openEditModal(activePatient)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✏️ Edit
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(activePatient._id, activePatient.status === 'Discharged' ? 'Active' : 'Discharged')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: activePatient.status === 'Discharged' ? '#0D9488' : '#D97706',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {activePatient.status === 'Discharged' ? 'Activate' : 'Discharge'}
              </button>
            </div>

            {/* Tabs Navigation */}
            <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', gap: '4px' }}>
              {['Overview', 'Treatment Plan', 'Visits', 'Documents', 'Appointments'].map(tab => {
                const isActive = drawerTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    id={`drawer-tab-${tab.toLowerCase().replace(' ', '-')}`}
                    onClick={() => setDrawerTab(tab)}
                    style={{
                      padding: '8px 10px',
                      border: 'none',
                      borderBottom: isActive ? '2px solid #0D9488' : '2px solid transparent',
                      background: 'transparent',
                      color: isActive ? '#0D9488' : '#64748B',
                      fontSize: '0.82rem',
                      fontWeight: isActive ? '700' : '600',
                      cursor: 'pointer'
                    }}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT */}
            {drawerTab === 'Overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.84rem' }}>
                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Contact Information
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#334155' }}>
                    <div><strong>Phone:</strong> {activePatient.phone || 'N/A'}</div>
                    <div><strong>Email:</strong> {activePatient.email}</div>
                    <div><strong>Branch:</strong> {currentBranchName}</div>
                    <div><strong>Address:</strong> {activePatient.address || 'Varanasi, UP'}</div>
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Clinical Assignment
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#334155' }}>
                    <div><strong>Doctor:</strong> {activePatient.assignedTherapist?.name || (branchTherapists[0]?.name || 'Dr. Priya Mehta')}</div>
                    <div><strong>Admission Notes:</strong> {activePatient.injuryNotes || 'Knee pain & rehabilitation consultation.'}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>First Visit</div>
                    <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '2px' }}>{firstVisitDate}</div>
                  </div>
                  <div style={{ background: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Total Sessions</div>
                    <div style={{ fontWeight: '700', color: '#0F766E', marginTop: '2px' }}>{totalSessions} completed</div>
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'Treatment Plan' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontSize: '0.86rem', color: '#0F172A', fontWeight: '800' }}>Active Rehabilitation Plan</h4>
                  <button
                    type="button"
                    id="edit-treatment-plan-btn"
                    onClick={startEditingDrawerPlan}
                    style={{ background: 'transparent', border: 'none', color: '#0D9488', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                  >
                    ✏️ Edit Plan
                  </button>
                </div>

                <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem' }}>
                  <div><strong>Condition:</strong> {activePatient.treatmentPlan?.condition || activePatient.injuryNotes || 'Cervical Spondylosis'}</div>
                  <div><strong>Frequency:</strong> {activePatient.treatmentPlan?.frequency || 'Twice a week'}</div>
                  <div><strong>Duration:</strong> {activePatient.treatmentPlan?.duration || '6 weeks'}</div>
                  <div><strong>Planned Sessions:</strong> {activePatient.treatmentPlan?.plannedSessions || 12} sessions</div>
                  <div><strong>Goals:</strong> {activePatient.treatmentPlan?.goals || 'Pain relief & full range of cervical motion'}</div>

                  {/* Progress bar */}
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                      <span>Completion</span>
                      <span>{totalSessions} / {activePatient.treatmentPlan?.plannedSessions || 12}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round((totalSessions / (activePatient.treatmentPlan?.plannedSessions || 12)) * 100))}%`, height: '100%', background: '#0D9488' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'Visits' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                {loadingVisits ? (
                  <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem', padding: '12px' }}>Loading visits...</div>
                ) : patientPastVisits.length === 0 ? (
                  <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.82rem', textAlign: 'center' }}>
                    No past clinical visits recorded.
                  </div>
                ) : (
                  patientPastVisits.map((v, idx) => (
                    <div key={idx} style={{ padding: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: '#0F172A' }}>
                        <span>{new Date(v.date || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <span style={{ fontSize: '0.74rem', color: '#64748B' }}>{v.therapist?.name || 'Dr. Priya Mehta'}</span>
                      </div>
                      <div style={{ color: '#334155' }}><strong>Rx:</strong> {v.treatmentProvided || 'Manual mobilization'}</div>
                    </div>
                  ))
                )}
              </div>
            )}

            {drawerTab === 'Documents' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Upload Form */}
                <div style={{ border: '1px dashed #CBD5E1', borderRadius: '10px', padding: '14px', background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase' }}>Upload Medical File</span>
                  <input
                    type="text"
                    placeholder="Document Title (e.g. MRI Scan, X-Ray)"
                    value={drawerDocTitle}
                    onChange={e => setDrawerDocTitle(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.84rem' }}
                  />
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="file"
                      id="ba-drawer-doc-file-input"
                      onChange={e => setDrawerDocFile(e.target.files[0])}
                      style={{ fontSize: '0.75rem', color: '#64748B', flex: 1 }}
                    />
                    <button
                      type="button"
                      disabled={isUploadingDrawerDoc}
                      onClick={() => handleUploadDrawerDocument(activePatient._id)}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', fontSize: '0.78rem', border: 'none', cursor: 'pointer' }}
                    >
                      {isUploadingDrawerDoc ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </div>

                {/* Docs List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                  {(activePatient.medicalDocuments || []).length === 0 ? (
                    <div style={{ padding: '12px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                      No documents uploaded yet.
                    </div>
                  ) : (
                    activePatient.medicalDocuments.map((doc, idx) => (
                      <div key={idx} style={{ padding: '8px 12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                        <div>
                          <div style={{ fontWeight: '700', color: '#0F172A' }}>{doc.title}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>By {doc.uploadedBy || 'Branch Admin'}</div>
                        </div>
                        <span onClick={() => setPreviewDoc(doc)} style={{ color: '#0D9488', fontWeight: '700', cursor: 'pointer' }}>View ↗</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {drawerTab === 'Appointments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                {patientAppointments.length === 0 ? (
                  <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.82rem', textAlign: 'center' }}>
                    No appointments booked yet.
                  </div>
                ) : (
                  patientAppointments.map(a => (
                    <div key={a._id} style={{ padding: '10px 12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '700', color: '#0F172A' }}>
                          {new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at {a.startTime || '10:00 AM'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {a.therapist?.name || 'Therapist'} • {a.service || 'Physiotherapy'}
                        </div>
                      </div>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '0.72rem',
                        fontWeight: '700',
                        background: a.status === 'Completed' ? '#DCFCE7' : a.status === 'Scheduled' ? '#EFF6FF' : '#FEF3C7',
                        color: a.status === 'Completed' ? '#166534' : a.status === 'Scheduled' ? '#1D4ED8' : '#92400E'
                      }}>
                        {a.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* MODAL: EDIT PATIENT */}
      {/* ========================================== */}
      {isEditPatientOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '520px', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>Edit Patient Profile</h3>
              <button onClick={() => setIsEditPatientOpen(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveEditPatient} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Full Name</label>
                <input
                  type="text"
                  value={editPatientData.name}
                  onChange={e => setEditPatientData({ ...editPatientData, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Email Address</label>
                  <input
                    type="email"
                    value={editPatientData.email}
                    onChange={e => setEditPatientData({ ...editPatientData, email: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Phone Number</label>
                  <input
                    type="text"
                    value={editPatientData.phone}
                    onChange={e => setEditPatientData({ ...editPatientData, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Assigned Therapist</label>
                  <select
                    value={editPatientData.assignedTherapist}
                    onChange={e => setEditPatientData({ ...editPatientData, assignedTherapist: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                  >
                    <option value="">-- Choose Therapist --</option>
                    {branchTherapists.map(t => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Patient Status</label>
                  <select
                    value={editPatientData.status}
                    onChange={e => setEditPatientData({ ...editPatientData, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Discharged">Discharged</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Injury / Admission Notes</label>
                <textarea
                  rows={2}
                  value={editPatientData.injuryNotes}
                  onChange={e => setEditPatientData({ ...editPatientData, injuryNotes: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsEditPatientOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="save-edit-patient-btn"
                  style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL: BOOK APPOINTMENT FOR PATIENT */}
      {/* ========================================== */}
      {isBookModalOpen && activePatient && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>Schedule Consultation</h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>For patient: <strong>{activePatient.name}</strong></p>
              </div>
              <button onClick={() => setIsBookModalOpen(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleCreateAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Practitioner</label>
                <select
                  id="book-appt-therapist"
                  value={bookTherapistId}
                  onChange={e => setBookTherapistId(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                  required
                >
                  <option value="">-- Choose Therapist --</option>
                  {branchTherapists.map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.specialization || 'Physiotherapist'})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Date</label>
                  <input
                    type="date"
                    id="book-appt-date"
                    value={bookDate}
                    onChange={e => setBookDate(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Time Slot</label>
                  <select
                    id="book-appt-time"
                    value={bookTime}
                    onChange={e => setBookTime(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                  >
                    {['09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Service</label>
                  <input
                    type="text"
                    value={bookService}
                    onChange={e => setBookService(e.target.value)}
                    placeholder="Physiotherapy"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Duration (Mins)</label>
                  <select
                    value={bookDuration}
                    onChange={e => setBookDuration(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                  >
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Notes / Instructions</label>
                <textarea
                  rows={2}
                  value={bookNotes}
                  onChange={e => setBookNotes(e.target.value)}
                  placeholder="Additional notes for therapist..."
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="confirm-book-appt-btn"
                  disabled={isBooking}
                  style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  {isBooking ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL: EDIT TREATMENT PLAN */}
      {/* ========================================== */}
      {isEditingDrawerPlan && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>Edit Treatment Plan</h3>
              <button onClick={() => setIsEditingDrawerPlan(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Primary Condition / Diagnosis</label>
                <input
                  type="text"
                  value={editPlanCondition}
                  onChange={e => setEditPlanCondition(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Frequency</label>
                  <input
                    type="text"
                    value={editPlanFrequency}
                    onChange={e => setEditPlanFrequency(e.target.value)}
                    placeholder="Twice a week"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Planned Sessions</label>
                  <input
                    type="number"
                    value={editPlanPlannedSessions}
                    onChange={e => setEditPlanPlannedSessions(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>Clinical Goals</label>
                <textarea
                  rows={2}
                  value={editPlanGoals}
                  onChange={e => setEditPlanGoals(e.target.value)}
                  placeholder="e.g. Pain relief, restoration of gait..."
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.86rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsEditingDrawerPlan(false)}
                  style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="confirm-edit-plan-btn"
                  onClick={saveEditedDrawerPlan}
                  style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#0D9488', color: '#FFFFFF', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Save Treatment Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL: DOCUMENT PREVIEW */}
      {/* ========================================== */}
      {previewDoc && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', width: '680px', maxWidth: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>{previewDoc.title}</h3>
              <button onClick={() => setPreviewDoc(null)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ flex: 1, padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F8FAFC', overflowY: 'auto' }}>
              {previewDoc.url?.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.url} title={previewDoc.title} style={{ width: '100%', height: '480px', border: 'none' }} />
              ) : (
                <img src={previewDoc.url} alt={previewDoc.title} style={{ maxWidth: '100%', maxHeight: '480px', objectFit: 'contain', borderRadius: '8px' }} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
