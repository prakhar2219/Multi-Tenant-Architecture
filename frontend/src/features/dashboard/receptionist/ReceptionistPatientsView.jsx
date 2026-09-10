import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';

export default function ReceptionistPatientsView() {
  const {
    currentView, setCurrentView,
    patients, setPatients,
    appointments = [],
    staff = [],
    branches = [],
    user,
    apiFetch,
    showToast,
    selectedPatient, setSelectedPatient,
    handleCreatePatient,
    handleViewPatientDetails,
    setNewApptPatient,

    // Add Patient Form State
    newPatientName, setNewPatientName,
    newPatientEmail, setNewPatientEmail,
    newPatientPassword, setNewPatientPassword,
    newPatientPhone, setNewPatientPhone,
    newPatientBranch, setNewPatientBranch,
    newPatientTherapist, setNewPatientTherapist,
    newPatientInjuryNotes, setNewPatientInjuryNotes,
    newPatientDob, setNewPatientDob,
    newPatientGender, setNewPatientGender,
    newPatientAddress, setNewPatientAddress,
    newPatientCity, setNewPatientCity,
    newPatientStateVal, setNewPatientStateVal,
    newPatientPinCode, setNewPatientPinCode,
    newPatientCountry, setNewPatientCountry,
    newPatientEmergencyName, setNewPatientEmergencyName,
    newPatientEmergencyPhone, setNewPatientEmergencyPhone,
    newPatientEmergencyRelationship, setNewPatientEmergencyRelationship,
    newPatientStatus, setNewPatientStatus
  } = useAppContext();

  // Local component states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState('Overview');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Document upload state
  const [drawerDocFile, setDrawerDocFile] = useState(null);
  const [drawerDocTitle, setDrawerDocTitle] = useState('');
  const [isUploadingDrawerDoc, setIsUploadingDrawerDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  // Treatment plan edit state
  const [isEditingDrawerPlan, setIsEditingDrawerPlan] = useState(false);
  const [editPlanCondition, setEditPlanCondition] = useState('');
  const [editPlanFrequency, setEditPlanFrequency] = useState('');
  const [editPlanDuration, setEditPlanDuration] = useState('');
  const [editPlanPlannedSessions, setEditPlanPlannedSessions] = useState(12);
  const [editPlanGoals, setEditPlanGoals] = useState('');
  const [editPlanApproach, setEditPlanApproach] = useState('');
  const [editPlanStatus, setEditPlanStatus] = useState('Active');

  // Past visits and notes state
  const [patientPastVisits, setPatientPastVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);

  // Filter patients based on search and status
  const filteredPatients = (patients || []).filter(p => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      (p.name || '').toLowerCase().includes(query) ||
      (p.patientId || '').toLowerCase().includes(query) ||
      (p.email || '').toLowerCase().includes(query) ||
      (p.phone || '').includes(query);
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const displaySelectedPatient = selectedPatient || filteredPatients[0] || null;

  // Fetch patient past visits when selected patient changes
  useEffect(() => {
    if (!displaySelectedPatient?._id) {
      setPatientPastVisits([]);
      return;
    }

    const fetchVisits = async () => {
      setLoadingVisits(true);
      try {
        const res = await apiFetch(`/clinical-sessions/patient/${displaySelectedPatient._id}`);
        if (res?.data && Array.isArray(res.data)) {
          setPatientPastVisits(res.data);
        } else {
          setPatientPastVisits([]);
        }
      } catch (err) {
        // Fallback to filtering completed appointments if endpoint not populated
        const pAppts = (appointments || []).filter(a => {
          const aId = a.patient?._id || a.patient?.id || a.patient;
          return aId && aId.toString() === displaySelectedPatient._id.toString();
        });
        const completed = pAppts.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
        setPatientPastVisits(completed.map(a => ({
          date: a.date,
          therapist: a.therapist,
          treatmentProvided: a.notes || a.service?.name || 'Physiotherapy Consultation',
          clinicalAssessment: a.notes || 'Routine follow-up assessment.'
        })));
      } finally {
        setLoadingVisits(false);
      }
    };

    fetchVisits();
  }, [displaySelectedPatient?._id]);

  // Compute patient appointment metrics
  let patientAppointments = [];
  let completedAppts = [];
  let upcomingAppts = [];
  let firstVisitDate = 'N/A';
  let lastVisitDate = 'N/A';
  let nextVisitDate = 'N/A';
  let totalSessions = 0;
  let recentSessionsList = [];

  if (displaySelectedPatient) {
    const patientIdStr = displaySelectedPatient._id ? displaySelectedPatient._id.toString() : '';
    patientAppointments = (appointments || []).filter(a => {
      const aPatientId = a.patient?._id || a.patient?.id || a.patient;
      return aPatientId && aPatientId.toString() === patientIdStr;
    });

    completedAppts = patientAppointments.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
    upcomingAppts = patientAppointments.filter(a => 
      ['Scheduled', 'Confirmed', 'Checked In'].includes(a.status) && 
      new Date(a.date) >= new Date().setHours(0,0,0,0)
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

    const sortedCompletedForList = [...completedAppts].sort((a, b) => new Date(b.date) - new Date(a.date));
    recentSessionsList = sortedCompletedForList.map((a, idx) => ({
      date: new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      title: `Session #${completedAppts.length - idx}`,
      description: a.notes || a.treatmentPlan?.diagnosis || 'Physiotherapy consultation notes recorded.',
      status: a.status
    }));
  }

  // Age calculation helper
  const getAge = (dobString) => {
    if (!dobString) return '34';
    const birth = new Date(dobString);
    if (isNaN(birth.getTime())) return '34';
    const diff = Date.now() - birth.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  // Compute statistics counts
  const now = new Date();
  const totalPatientsCount = (patients || []).length;
  const activePatientsCount = (patients || []).filter(p => p.status === 'Active' || p.status === 'ACTIVE').length;
  const newPatientsThisMonthCount = (patients || []).filter(p => {
    if (!p.createdAt) return false;
    const d = new Date(p.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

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
      const targetPatient = (patients || []).find(p => p._id === patientId) || {};
      const currentDocs = targetPatient.medicalDocuments || [];
      const newDocs = [...currentDocs, { 
        title: drawerDocTitle.trim(), 
        url: finalUrl,
        uploadedAt: new Date().toISOString(),
        uploadedBy: 'Receptionist'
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
      const fileInput = document.getElementById('drawer-doc-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      showToast?.(err.message);
    } finally {
      setIsUploadingDrawerDoc(false);
    }
  };

  // Treatment plan helpers
  const startEditingDrawerPlan = () => {
    const activePatient = selectedPatient || patients[0];
    if (!activePatient) return;
    const tp = activePatient.treatmentPlan || {};
    setEditPlanCondition(tp.condition || '');
    setEditPlanFrequency(tp.frequency || 'Twice a week');
    setEditPlanDuration(tp.duration || '6 weeks');
    setEditPlanPlannedSessions(tp.plannedSessions || 12);
    setEditPlanGoals(tp.goals || '');
    setEditPlanApproach(tp.approach || '');
    setEditPlanStatus(tp.status || 'Active');
    setIsEditingDrawerPlan(true);
  };

  const saveEditedDrawerPlan = async () => {
    const activePatient = selectedPatient || patients[0];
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
      showToast?.(err.message);
    }
  };

  // Document preview handler
  const handleViewDocument = (doc) => {
    if (!doc.url) return;
    setPreviewDoc(doc);
  };

  // ==========================================
  // VIEW: ADD PATIENT FULL PAGE FORM
  // ==========================================
  if (currentView === 'add-patient') {
    return (
      <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '25px', color: '#0F172A' }}>
        {/* Top Navigation & Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span 
              onClick={() => setCurrentView('patients')} 
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: '#0D9488', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px' }}
            >
              ← Back to Patients
            </span>
            <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#0F172A' }}>Add Patient</h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#64748B' }}>
              Enter patient details to register a new clinic patient record.
            </p>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* SECTION 1: Personal Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.4rem' }}>👥</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Personal Information</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>
                  First Name <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientName.split(' ')[0] || ''} 
                  onChange={(e) => {
                    const parts = newPatientName.split(' ');
                    const lastName = parts.slice(1).join(' ');
                    setNewPatientName(e.target.value + (lastName ? ' ' + lastName : ''));
                  }} 
                  placeholder="Enter first name" 
                  required 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>
                  Last Name <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientName.split(' ').slice(1).join(' ') || ''} 
                  onChange={(e) => {
                    const firstName = newPatientName.split(' ')[0] || '';
                    setNewPatientName(firstName + ' ' + e.target.value);
                  }} 
                  placeholder="Enter last name" 
                  required 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>
                  Date of Birth <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={newPatientDob} 
                  onChange={(e) => setNewPatientDob(e.target.value)} 
                  required 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>
                  Gender <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select 
                  className="form-select" 
                  value={newPatientGender} 
                  onChange={(e) => setNewPatientGender(e.target.value)}
                  required
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>
                  Phone Number <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <select className="form-select" style={{ width: '90px', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1' }} defaultValue="+91">
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                  </select>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newPatientPhone} 
                    onChange={(e) => setNewPatientPhone(e.target.value)} 
                    placeholder="98765 43210" 
                    required 
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={newPatientEmail} 
                  onChange={(e) => setNewPatientEmail(e.target.value)} 
                  placeholder="Enter email address (optional)" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Contact Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.4rem' }}>📍</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Contact Information</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Address</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientAddress} 
                  onChange={(e) => setNewPatientAddress(e.target.value)} 
                  placeholder="Enter street address" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>City</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientCity} 
                  onChange={(e) => setNewPatientCity(e.target.value)} 
                  placeholder="Enter city" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>State / Province</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientStateVal} 
                  onChange={(e) => setNewPatientStateVal(e.target.value)} 
                  placeholder="Enter state" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>ZIP / Postal Code</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientPinCode} 
                  onChange={(e) => setNewPatientPinCode(e.target.value)} 
                  placeholder="Postal Code" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Country</label>
                <select 
                  className="form-select" 
                  value={newPatientCountry} 
                  onChange={(e) => setNewPatientCountry(e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Primary Diagnostics / Injury Notes</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientInjuryNotes} 
                  onChange={(e) => setNewPatientInjuryNotes(e.target.value)} 
                  placeholder="Spinal stiffness, lower back pain, knee rehab..." 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Emergency Contact (Optional)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientEmergencyName} 
                  onChange={(e) => setNewPatientEmergencyName(e.target.value)} 
                  placeholder="Contact full name" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Emergency Phone</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientEmergencyPhone} 
                  onChange={(e) => setNewPatientEmergencyPhone(e.target.value)} 
                  placeholder="+91 98765 00000" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Relationship</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPatientEmergencyRelationship} 
                  onChange={(e) => setNewPatientEmergencyRelationship(e.target.value)} 
                  placeholder="e.g. Spouse, Parent" 
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: Account / Clinic Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.4rem' }}>📋</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>Account / Clinic Assignment</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Patient ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={`P-${Math.floor(1000 + Math.random() * 9000)}`} 
                  disabled 
                  style={{ background: '#F8FAFC', border: '1px dashed #CBD5E1', padding: '10px 14px', borderRadius: '8px', color: '#64748B' }}
                />
                <span style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px', display: 'inline-block' }}>Auto-generated unique code</span>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Assign Doctor / Therapist</label>
                <select 
                  className="form-select" 
                  value={newPatientTherapist} 
                  onChange={(e) => setNewPatientTherapist(e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                >
                  <option value="">-- Select Assigned Therapist --</option>
                  {staff.filter(s => s.role === 'THERAPIST' || s.role === 'Therapist').map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.domain || 'Physiotherapist'})</option>
                  ))}
                </select>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px', display: 'inline-block' }}>Can be re-assigned later</span>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.84rem', color: '#475569' }}>Patient Status</label>
                <select 
                  className="form-select" 
                  value={newPatientStatus} 
                  onChange={(e) => setNewPatientStatus(e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem', background: '#FFFFFF' }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', background: 'rgba(13, 148, 136, 0.05)', border: '1px solid rgba(13, 148, 136, 0.2)', borderRadius: '10px', color: '#0F766E', fontSize: '0.85rem', fontWeight: '500' }}>
            <span>ℹ️</span> Medical history, clinical conditions, and session records will be managed throughout treatment appointments.
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '6px' }}>
            <button 
              type="button"
              onClick={() => setCurrentView('patients')} 
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                fontWeight: '700',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#64748B',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button 
              type="submit"
              style={{
                padding: '12px 28px',
                borderRadius: '8px',
                background: '#0D9488',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: '700',
                border: 'none',
                color: '#FFFFFF',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
              }}
            >
              <span>💾</span> Create Patient Record
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // VIEW: PATIENT DIRECTORY & SPLIT DRAWER
  // ==========================================
  return (
    <div style={{ width: '100%', color: '#0F172A' }}>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: displaySelectedPatient ? '3fr 2fr' : '1fr', 
        gap: '30px', 
        alignItems: 'flex-start', 
        width: '100%' 
      }}>
        {/* Left Column: Patients List, Stats & Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
          
          {/* Header & Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#0F172A' }}>Patients</h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#64748B' }}>View and manage clinic patient records.</p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              {/* Search Bar */}
              <div style={{ position: 'relative', width: '270px' }}>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patients..." 
                  style={{ 
                    width: '100%',
                    padding: '10px 14px 10px 38px', 
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    background: '#FFFFFF',
                    fontSize: '0.86rem',
                    outline: 'none',
                    color: '#0F172A'
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.9rem' }}>🔍</span>
              </div>

              {/* Filter Dropdown */}
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ 
                  width: '120px', 
                  borderRadius: '8px', 
                  padding: '10px 12px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  fontSize: '0.86rem',
                  outline: 'none',
                  color: '#0F172A'
                }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              {/* Add Patient Button */}
              <button 
                onClick={() => setCurrentView('add-patient')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '10px 18px', 
                  fontWeight: '700', 
                  borderRadius: '8px', 
                  background: '#0D9488',
                  color: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
                }}
              >
                <span>➕</span> Add Patient
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#10B981', fontSize: '1.4rem' }}>
                👥
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>Total Patients</span>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '800', color: '#0F172A' }}>{totalPatientsCount}</h3>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Registered in clinic</span>
              </div>
            </div>

            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#3B82F6', fontSize: '1.4rem' }}>
                👤
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>Active Patients</span>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '800', color: '#0F172A' }}>{activePatientsCount}</h3>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Currently in treatment</span>
              </div>
            </div>

            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#8B5CF6', fontSize: '1.4rem' }}>
                📋
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>New This Month</span>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '800', color: '#0F172A' }}>{newPatientsThisMonthCount}</h3>
                <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: '700' }}>Joined this month</span>
              </div>
            </div>
          </div>

          {/* Patients Table Card */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div className="table-container" style={{ overflowX: 'auto' }}>
              <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Patient</th>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Age / Gender</th>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Condition</th>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Last Visit</th>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map(p => {
                    const pIdStr = p._id ? p._id.toString() : '';
                    const pAppts = (appointments || []).filter(a => {
                      const aPatientId = a.patient?._id || a.patient?.id || a.patient;
                      return aPatientId && aPatientId.toString() === pIdStr;
                    });
                    const pCompleted = pAppts.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
                    const sortedCompleted = [...pCompleted].sort((a, b) => new Date(b.date) - new Date(a.date));
                    const lastVisitStr = sortedCompleted.length > 0 
                      ? new Date(sortedCompleted[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'N/A';

                    const isSelected = displaySelectedPatient?._id === p._id;

                    return (
                      <tr 
                        key={p._id} 
                        onClick={() => setSelectedPatient(p)}
                        style={{ 
                          cursor: 'pointer', 
                          borderBottom: '1px solid #F1F5F9', 
                          background: isSelected ? 'rgba(13, 148, 136, 0.06)' : 'transparent',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '800', color: '#0D9488', overflow: 'hidden' }}>
                            {p.profileImage ? (
                              <img src={p.profileImage} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              p.name ? p.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'P'
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.9rem' }}>{p.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>{p.patientId || 'P-0001'}</div>
                          </div>
                        </td>
                        <td style={{ padding: '16px', fontSize: '0.85rem', color: '#334155' }}>
                          {getAge(p.dob)} / {p.gender || 'N/A'}
                        </td>
                        <td style={{ padding: '16px', fontWeight: '600', fontSize: '0.85rem', color: '#334155' }}>
                          {p.injuryNotes || p.treatmentPlan?.condition || 'General Care'}
                        </td>
                        <td style={{ padding: '16px', fontSize: '0.85rem', color: '#64748B' }}>
                          {lastVisitStr}
                        </td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ 
                            background: p.status === 'Active' || p.status === 'ACTIVE' ? 'rgba(16,185,129,0.1)' : 'rgba(156,163,175,0.1)',
                            color: p.status === 'Active' || p.status === 'ACTIVE' ? '#10B981' : '#64748B',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: '700'
                          }}>
                            {p.status || 'Active'}
                          </span>
                        </td>
                        <td style={{ padding: '16px', color: '#94A3B8' }}>
                          <span style={{ fontSize: '1.2rem', cursor: 'pointer' }}>⋮</span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPatients.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.9rem' }}>
                        No patient records found. Click "+ Add Patient" to register a patient.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
              <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
                Showing 1 to {filteredPatients.length} of {filteredPatients.length} patients
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ padding: '6px 12px', fontSize: '0.85rem', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', color: '#64748B', cursor: 'pointer' }}>&lt;</button>
                <button style={{ padding: '6px 12px', fontSize: '0.85rem', background: '#0D9488', border: 'none', borderRadius: '6px', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>1</button>
                <button style={{ padding: '6px 12px', fontSize: '0.85rem', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', color: '#64748B', cursor: 'pointer' }}>&gt;</button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Selected Patient Drawer */}
        {displaySelectedPatient && (
          <div style={{ 
            background: '#FFFFFF', 
            border: '1px solid #E2E8F0', 
            borderRadius: '16px', 
            padding: '24px', 
            position: 'sticky', 
            top: '20px', 
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            maxHeight: 'calc(100vh - 40px)',
            overflowY: 'auto'
          }}>
            {/* Close Drawer Button */}
            <button 
              onClick={() => setSelectedPatient(null)} 
              style={{ position: 'absolute', right: '18px', top: '18px', background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '1.2rem', padding: '4px' }}
              title="Close drawer"
            >
              ✕
            </button>

            {/* Profile Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '800', color: '#0D9488', fontSize: '1.3rem', overflow: 'hidden' }}>
                {displaySelectedPatient.profileImage ? (
                  <img src={displaySelectedPatient.profileImage} alt={displaySelectedPatient.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  displaySelectedPatient.name ? displaySelectedPatient.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'P'
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>{displaySelectedPatient.name}</h3>
                  <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: '700' }}>
                    {displaySelectedPatient.status || 'Active'}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '2px' }}>
                  {getAge(displaySelectedPatient.dob)} yrs, {displaySelectedPatient.gender || 'Female'} • {displaySelectedPatient.patientId || 'P-0001'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  📞 {displaySelectedPatient.phone || 'N/A'} &nbsp;•&nbsp; ✉️ {displaySelectedPatient.email}
                </div>
              </div>
            </div>

            {/* Quick Metric Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '22px' }}>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 6px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block' }}>First Visit</span>
                <div style={{ fontWeight: '800', fontSize: '0.82rem', marginTop: '4px', color: '#0F172A' }}>{firstVisitDate}</div>
              </div>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 6px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block' }}>Last Visit</span>
                <div style={{ fontWeight: '800', fontSize: '0.82rem', marginTop: '4px', color: '#0F172A' }}>{lastVisitDate}</div>
              </div>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 6px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block' }}>Total Sessions</span>
                <div style={{ fontWeight: '800', fontSize: '0.82rem', marginTop: '4px', color: '#0F172A' }}>{totalSessions}</div>
              </div>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 6px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block' }}>Next Visit</span>
                <div style={{ fontWeight: '800', fontSize: '0.82rem', marginTop: '4px', color: '#0D9488' }}>{nextVisitDate}</div>
              </div>
            </div>

            {/* Tabs Bar inside Drawer */}
            <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', gap: '14px', marginBottom: '20px', overflowX: 'auto' }}>
              {['Overview', 'Appointments', 'Treatments', 'Documents', 'Notes'].map(tab => (
                <span 
                  key={tab}
                  onClick={() => setDrawerTab(tab)}
                  style={{ 
                    cursor: 'pointer', 
                    paddingBottom: '8px', 
                    fontWeight: '700', 
                    fontSize: '0.85rem',
                    color: drawerTab === tab ? '#0D9488' : '#64748B',
                    borderBottom: drawerTab === tab ? '2px solid #0D9488' : '2px solid transparent',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {tab}
                </span>
              ))}
            </div>

            {/* Tab Content Area */}
            {drawerTab === 'Overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Current Condition Card */}
                <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', background: '#F8FAFC' }}>
                  <h4 style={{ margin: 0, fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Current Condition</h4>
                  <div style={{ fontSize: '0.98rem', fontWeight: '800', marginTop: '6px', color: '#0F172A' }}>
                    {displaySelectedPatient.treatmentPlan?.condition || displaySelectedPatient.injuryNotes || 'General Consultation'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '4px' }}>
                    Onboarded on {new Date(displaySelectedPatient.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>

                {/* Treatment Plan Card */}
                {displaySelectedPatient.treatmentPlan && displaySelectedPatient.treatmentPlan.status !== 'None' && displaySelectedPatient.treatmentPlan.condition && (
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', background: '#FFFFFF' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Treatment Plan</h4>
                      <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: '700' }}>
                        {displaySelectedPatient.treatmentPlan?.status || 'Active'}
                      </span>
                    </div>
                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#0F172A' }}>
                      {displaySelectedPatient.treatmentPlan?.condition}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '4px' }}>
                      Frequency: {displaySelectedPatient.treatmentPlan?.frequency || 'Twice a week'} • Duration: {displaySelectedPatient.treatmentPlan?.duration || '6 weeks'}
                    </div>
                    
                    {/* Progress bar */}
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', marginBottom: '4px', color: '#475569' }}>
                        <span>Plan Progress</span>
                        <span>{totalSessions} / {displaySelectedPatient.treatmentPlan?.plannedSessions || 12} sessions ({displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0}%)</span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.min(100, displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0)}%`, 
                          height: '100%', 
                          background: '#0D9488', 
                          borderRadius: '3px' 
                        }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Sessions list */}
                <div>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Recent Sessions</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {recentSessionsList.map((rs, rIdx) => (
                      <div key={rIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                        <div>
                          <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#0F172A' }}>{rs.date} ({rs.title})</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>{rs.description}</div>
                        </div>
                        <span style={{ color: '#10B981', fontSize: '0.75rem', fontWeight: '700' }}>Completed</span>
                      </div>
                    ))}
                    {recentSessionsList.length === 0 && (
                      <div style={{ padding: '16px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                        No completed sessions found for this patient.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'Appointments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Upcoming Appointments */}
                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                    Upcoming Appointments
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {(() => {
                      if (upcomingAppts.length === 0) {
                        return (
                          <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                            No upcoming appointments scheduled.
                          </div>
                        );
                      }
                      
                      return upcomingAppts.map((a, idx) => (
                        <div key={idx} style={{ padding: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#0F172A' }}>
                              {new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>
                              ⏰ {a.startTime} - {a.endTime} &nbsp;•&nbsp; ⚕️ {a.therapist?.name || 'Therapist'}
                            </div>
                          </div>
                          <span style={{ background: 'rgba(13, 148, 136, 0.1)', color: '#0D9488', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>
                            {a.status}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Visit History */}
                <div>
                  <h4 style={{ margin: '10px 0 8px 0', fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                    Visit History (Past Sessions)
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {loadingVisits ? (
                      <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#94A3B8', padding: '12px' }}>Loading visit history...</div>
                    ) : patientPastVisits.length === 0 ? (
                      <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                        No past visits recorded.
                      </div>
                    ) : (
                      patientPastVisits.map((v, idx) => (
                        <div key={idx} style={{ padding: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#0F172A' }}>
                              {new Date(v.date || v.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>
                              ⚕️ {v.therapist?.name || 'Assigned Therapist'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '2px', fontStyle: 'italic' }}>
                              {v.treatmentPlanId?.diagnosis || v.treatmentProvided || 'Physiotherapy Consultation'}
                            </div>
                          </div>
                          <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '3px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700' }}>
                            ✓ Completed
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'Treatments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {(!displaySelectedPatient.treatmentPlan || displaySelectedPatient.treatmentPlan.status === 'None' || !displaySelectedPatient.treatmentPlan.condition) && !isEditingDrawerPlan ? (
                  <div style={{ border: '1px dashed #E2E8F0', borderRadius: '12px', padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', background: '#F8FAFC' }}>
                    <span style={{ fontSize: '2rem' }}>📋</span>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>No Active Treatment Plan</h4>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B', maxWidth: '260px', lineHeight: '1.4' }}>
                      This patient does not currently have an active rehabilitation program.
                    </p>
                    <button 
                      onClick={() => {
                        setEditPlanCondition('General Care Recovery');
                        setEditPlanFrequency('2-3x / week');
                        setEditPlanDuration('12 weeks');
                        setEditPlanPlannedSessions(12);
                        setEditPlanStatus('Active');
                        setEditPlanGoals('Restore normal mobility and reduce muscle stiffness.');
                        setEditPlanApproach('Manual Therapy, Core Strengthening, Stretching');
                        setIsEditingDrawerPlan(true);
                      }}
                      style={{ background: '#0D9488', border: 'none', padding: '8px 18px', borderRadius: '8px', fontWeight: '700', fontSize: '0.82rem', color: '#FFFFFF', cursor: 'pointer' }}
                    >
                      ➕ Create Treatment Plan
                    </button>
                  </div>
                ) : isEditingDrawerPlan ? (
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.8rem', color: '#0D9488', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                      Edit Treatment Plan
                    </h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Condition / Diagnosis</label>
                      <input 
                        type="text" 
                        value={editPlanCondition} 
                        onChange={(e) => setEditPlanCondition(e.target.value)} 
                        style={{ padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Frequency</label>
                        <input 
                          type="text" 
                          value={editPlanFrequency} 
                          onChange={(e) => setEditPlanFrequency(e.target.value)} 
                          style={{ padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Duration</label>
                        <input 
                          type="text" 
                          value={editPlanDuration} 
                          onChange={(e) => setEditPlanDuration(e.target.value)} 
                          style={{ padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Planned Sessions</label>
                        <input 
                          type="number" 
                          value={editPlanPlannedSessions} 
                          onChange={(e) => setEditPlanPlannedSessions(Number(e.target.value))} 
                          style={{ padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Status</label>
                        <select 
                          value={editPlanStatus} 
                          onChange={(e) => setEditPlanStatus(e.target.value)} 
                          style={{ padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF' }}
                        >
                          <option value="Active">Active</option>
                          <option value="Completed">Completed</option>
                          <option value="None">Discharged</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700' }}>Goals</label>
                      <textarea 
                        value={editPlanGoals} 
                        onChange={(e) => setEditPlanGoals(e.target.value)} 
                        style={{ minHeight: '50px', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none', resize: 'vertical' }} 
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                      <button onClick={() => setIsEditingDrawerPlan(false)} style={{ flex: 1, padding: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>
                        Cancel
                      </button>
                      <button onClick={saveEditedDrawerPlan} style={{ flex: 1, padding: '8px', background: '#0D9488', border: 'none', borderRadius: '6px', color: '#FFFFFF', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}>
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', background: '#FFFFFF' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                        Active Plan
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span onClick={startEditingDrawerPlan} style={{ color: '#0D9488', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '800' }}>
                          ✏️ Edit Plan
                        </span>
                        <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '3px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: '700' }}>
                          {displaySelectedPatient.treatmentPlan?.status || 'Active'}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontWeight: '800', fontSize: '1.05rem', color: '#0F172A' }}>
                      {displaySelectedPatient.treatmentPlan?.condition || 'General Care Recovery'}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', fontSize: '0.8rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
                      <div><span style={{ color: '#64748B' }}>Duration:</span> <strong style={{ color: '#0F172A' }}>{displaySelectedPatient.treatmentPlan?.duration || '12 weeks'}</strong></div>
                      <div><span style={{ color: '#64748B' }}>Frequency:</span> <strong style={{ color: '#0F172A' }}>{displaySelectedPatient.treatmentPlan?.frequency || '2-3x / week'}</strong></div>
                      <div><span style={{ color: '#64748B' }}>Planned:</span> <strong style={{ color: '#0F172A' }}>{displaySelectedPatient.treatmentPlan?.plannedSessions || 12} Sessions</strong></div>
                      <div><span style={{ color: '#64748B' }}>Completed:</span> <strong style={{ color: '#0D9488' }}>{totalSessions} Sessions</strong></div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', marginBottom: '4px', color: '#475569' }}>
                        <span>Treatment Progress</span>
                        <span>{totalSessions} / {displaySelectedPatient.treatmentPlan?.plannedSessions || 12} ({displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0}%)</span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.min(100, displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0)}%`, 
                          height: '100%', 
                          background: '#0D9488', 
                          borderRadius: '3px' 
                        }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'Documents' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Upload Document Form */}
                <div style={{ border: '1px dashed #CBD5E1', borderRadius: '12px', padding: '16px', background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <span style={{ fontSize: '0.78rem', color: '#0F172A', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Upload New Document
                  </span>
                  <input 
                    type="text"
                    placeholder="Document Title (e.g. ID Proof, Medical Report)"
                    value={drawerDocTitle}
                    onChange={(e) => setDrawerDocTitle(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#0F172A',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input 
                      type="file"
                      id="drawer-doc-file-input"
                      onChange={(e) => setDrawerDocFile(e.target.files[0])}
                      style={{ fontSize: '0.8rem', color: '#64748B', flex: 1 }}
                    />
                    <button
                      type="button"
                      disabled={isUploadingDrawerDoc}
                      onClick={() => handleUploadDrawerDocument(displaySelectedPatient._id)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '6px',
                        background: '#0D9488',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        color: '#FFFFFF',
                        border: 'none',
                        cursor: isUploadingDrawerDoc ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {isUploadingDrawerDoc ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </div>

                {/* Documents List */}
                <div>
                  <h4 style={{ margin: '8px 0', fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                    Patient Medical Documents
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {(() => {
                      const docs = displaySelectedPatient.medicalDocuments || [];
                      if (docs.length === 0) {
                        return (
                          <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                            No documents uploaded for this patient.
                          </div>
                        );
                      }

                      return docs.map((doc, idx) => (
                        <div key={idx} style={{ padding: '10px 12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#0F172A' }}>{doc.title}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>
                              📅 {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'N/A'} • By {doc.uploadedBy || 'Clinic'}
                            </div>
                          </div>
                          <span 
                            onClick={() => handleViewDocument(doc)} 
                            style={{ color: '#0D9488', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                          >
                            View ↗
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'Notes' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                  Clinical Session Notes
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                  {loadingVisits ? (
                    <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#94A3B8', padding: '10px' }}>Loading notes...</div>
                  ) : patientPastVisits.length === 0 ? (
                    <div style={{ padding: '14px', border: '1px dashed #E2E8F0', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center' }}>
                      No clinical notes recorded for this patient.
                    </div>
                  ) : (
                    patientPastVisits.map((v, idx) => (
                      <div key={idx} style={{ padding: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '4px' }}>
                          <span style={{ fontWeight: '700', fontSize: '0.82rem', color: '#0F172A' }}>
                            {new Date(v.date || v.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                            By {v.therapist?.name || 'Doctor'}
                          </span>
                        </div>
                        {v.clinicalAssessment && (
                          <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                            <strong style={{ color: '#64748B' }}>Findings:</strong> {v.clinicalAssessment}
                          </div>
                        )}
                        {v.treatmentProvided && (
                          <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                            <strong style={{ color: '#64748B' }}>Treatment:</strong> {v.treatmentProvided}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Footer Actions: Book Appointment */}
            <div style={{ marginTop: '24px', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
              <button 
                onClick={() => {
                  if (typeof setNewApptPatient === 'function') {
                    setNewApptPatient(displaySelectedPatient._id);
                  }
                  setCurrentView('schedule');
                  showToast?.(`Selected ${displaySelectedPatient.name} for appointment booking.`);
                }}
                style={{ 
                  width: '100%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px', 
                  padding: '12px 18px', 
                  fontWeight: '700', 
                  background: '#0D9488', 
                  fontSize: '0.9rem',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
                }}
              >
                <span>📅</span> Book Appointment for Patient
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1100,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            width: '700px',
            maxWidth: '95vw',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>{previewDoc.title}</h3>
              <button 
                onClick={() => setPreviewDoc(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div style={{ flex: 1, padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F8FAFC', overflowY: 'auto' }}>
              {previewDoc.url?.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.url} title={previewDoc.title} style={{ width: '100%', height: '500px', border: 'none' }} />
              ) : (
                <img src={previewDoc.url} alt={previewDoc.title} style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain', borderRadius: '8px' }} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
